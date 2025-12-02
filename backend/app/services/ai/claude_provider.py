"""Anthropic Claude provider implementation."""

import json
import logging
from typing import Any, Dict, Optional

from app.config import get_settings
from app.services.ai.base import AIProvider, AIResponse, BaseAIService

logger = logging.getLogger(__name__)
settings = get_settings()


class ClaudeService(BaseAIService):
    """Anthropic Claude service implementation."""

    provider = AIProvider.CLAUDE
    default_model = "claude-3-sonnet-20240229"

    # Pricing per 1M tokens (as of 2024)
    PRICING = {
        "claude-3-opus-20240229": {"input": 15.00, "output": 75.00},
        "claude-3-sonnet-20240229": {"input": 3.00, "output": 15.00},
        "claude-3-haiku-20240307": {"input": 0.25, "output": 1.25},
        "claude-3-5-sonnet-20241022": {"input": 3.00, "output": 15.00},
    }

    def __init__(self, model: Optional[str] = None):
        """Initialize Claude client.

        Args:
            model: Optional model override (default: claude-3-sonnet)
        """
        super().__init__()
        self.model = model or settings.claude_model or self.default_model
        self.client = None

        if settings.anthropic_api_key:
            try:
                from anthropic import Anthropic

                self.client = Anthropic(api_key=settings.anthropic_api_key)
            except ImportError:
                logger.warning(
                    "Anthropic package not installed. Run: pip install anthropic"
                )
            except Exception as e:
                logger.error(f"Failed to initialize Claude client: {e}")

    @property
    def is_configured(self) -> bool:
        """Check if Claude is properly configured."""
        return self.client is not None

    async def complete(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.7,
    ) -> AIResponse:
        """Generate a text completion using Claude.

        Args:
            prompt: The user prompt/message
            system: Optional system message
            max_tokens: Maximum tokens in response
            temperature: Creativity level (0.0-1.0)

        Returns:
            AIResponse with generated content
        """
        if not self.is_configured:
            return AIResponse(
                content="Claude is not configured. Please set ANTHROPIC_API_KEY.",
                tokens_input=0,
                tokens_output=0,
                model=self.model,
            )

        try:
            kwargs = {
                "model": self.model,
                "max_tokens": max_tokens,
                "messages": [{"role": "user", "content": prompt}],
            }

            if system:
                kwargs["system"] = system

            # Note: Anthropic's sync client used here
            # For true async, would need anthropic.AsyncAnthropic
            response = self.client.messages.create(**kwargs)

            content = response.content[0].text if response.content else ""
            tokens_input = response.usage.input_tokens if response.usage else 0
            tokens_output = response.usage.output_tokens if response.usage else 0

            return AIResponse(
                content=content,
                tokens_input=tokens_input,
                tokens_output=tokens_output,
                model=self.model,
                raw_response=response.model_dump() if hasattr(response, "model_dump") else None,
            )

        except Exception as e:
            logger.error(f"Claude completion error: {e}")
            return AIResponse(
                content=f"Error: {str(e)}",
                tokens_input=0,
                tokens_output=0,
                model=self.model,
            )

    async def complete_json(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.3,
    ) -> Dict[str, Any]:
        """Generate a JSON completion using Claude.

        Args:
            prompt: The user prompt/message
            system: Optional system message
            max_tokens: Maximum tokens in response
            temperature: Creativity level

        Returns:
            Parsed JSON dictionary
        """
        if not self.is_configured:
            return {"error": "Claude is not configured. Please set ANTHROPIC_API_KEY."}

        try:
            # Add JSON instruction to system prompt
            system_msg = system or "You are a helpful assistant."
            if "json" not in system_msg.lower():
                system_msg += " Always respond with valid JSON only, no additional text."

            kwargs = {
                "model": self.model,
                "max_tokens": max_tokens,
                "system": system_msg,
                "messages": [{"role": "user", "content": prompt}],
            }

            response = self.client.messages.create(**kwargs)
            content = response.content[0].text if response.content else "{}"

            # Track usage
            tokens_input = response.usage.input_tokens if response.usage else 0
            tokens_output = response.usage.output_tokens if response.usage else 0

            if hasattr(self, "_current_feature_type"):
                self.track_usage(
                    feature_type=self._current_feature_type,
                    model=self.model,
                    tokens_input=tokens_input,
                    tokens_output=tokens_output,
                )

            # Clean up response if needed
            content = content.strip()
            if content.startswith("```json"):
                content = content[7:]
            if content.startswith("```"):
                content = content[3:]
            if content.endswith("```"):
                content = content[:-3]
            content = content.strip()

            return json.loads(content)

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return {"error": "Failed to parse AI response as JSON"}
        except Exception as e:
            logger.error(f"Claude JSON completion error: {e}")
            return {"error": str(e)}

    def _calculate_cost(
        self,
        model: str,
        tokens_input: int,
        tokens_output: int,
    ) -> float:
        """Calculate estimated cost based on Claude pricing."""
        pricing = self.PRICING.get(model, self.PRICING["claude-3-sonnet-20240229"])

        input_cost = (tokens_input / 1_000_000) * pricing["input"]
        output_cost = (tokens_output / 1_000_000) * pricing["output"]

        return round(input_cost + output_cost, 6)

    # Legacy methods for backward compatibility with existing code
    async def summarize_text(
        self,
        text: str,
        max_length: int = 200,
    ) -> Optional[str]:
        """Summarize the given text using Claude.

        Legacy method for backward compatibility.
        """
        if not self.is_configured:
            return None

        response = await self.complete(
            prompt=f"Please provide a concise summary of the following text in 2-3 sentences:\n\n{text}",
            max_tokens=max_length,
        )

        return response.content if response.content else None

    async def extract_tasks(
        self,
        text: str,
    ) -> list[dict]:
        """Extract actionable tasks from text using Claude.

        Legacy method for backward compatibility.
        """
        if not self.is_configured:
            return []

        result = await self.complete_json(
            prompt=f"""Extract actionable tasks from the following text.
Return them as a JSON object with a "tasks" array containing objects with 'title' and 'priority' (high/medium/low) keys.
If no tasks are found, return {{"tasks": []}}.

Text:
{text}""",
        )

        return result.get("tasks", [])

    async def analyze_sentiment(
        self,
        text: str,
    ) -> Optional[dict]:
        """Analyze sentiment of text using Claude.

        Legacy method for backward compatibility.
        """
        if not self.is_configured:
            return None

        result = await self.complete_json(
            prompt=f"""Analyze the sentiment of the following text.
Return a JSON object with 'sentiment' (positive/neutral/negative) and 'score' (0-1) keys.

Text:
{text}""",
        )

        if "error" in result:
            return None
        return result


# Singleton instance
claude_service = ClaudeService()
