"""OpenAI provider implementation using GPT-4o."""

import json
import logging
from typing import Any, Dict, Optional

from app.config import get_settings
from app.services.ai.base import AIProvider, AIResponse, BaseAIService

logger = logging.getLogger(__name__)
settings = get_settings()


class OpenAIService(BaseAIService):
    """OpenAI service implementation using GPT-4o model."""

    provider = AIProvider.OPENAI
    default_model = "gpt-4o"

    # Pricing per 1M tokens (as of 2024)
    PRICING = {
        "gpt-4o": {"input": 2.50, "output": 10.00},
        "gpt-4o-mini": {"input": 0.15, "output": 0.60},
        "gpt-4-turbo": {"input": 10.00, "output": 30.00},
    }

    def __init__(self, model: Optional[str] = None):
        """Initialize OpenAI client.

        Args:
            model: Optional model override (default: gpt-4o)
        """
        super().__init__()
        self.model = model or settings.openai_model or self.default_model
        self.client = None

        if settings.openai_api_key:
            try:
                from openai import AsyncOpenAI

                self.client = AsyncOpenAI(api_key=settings.openai_api_key)
            except ImportError:
                logger.warning("OpenAI package not installed. Run: pip install openai")
            except Exception as e:
                logger.error(f"Failed to initialize OpenAI client: {e}")

    @property
    def is_configured(self) -> bool:
        """Check if OpenAI is properly configured."""
        return self.client is not None

    async def complete(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.7,
    ) -> AIResponse:
        """Generate a text completion using OpenAI.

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
                content="OpenAI is not configured. Please set OPENAI_API_KEY.",
                tokens_input=0,
                tokens_output=0,
                model=self.model,
            )

        messages = []
        if system:
            messages.append({"role": "system", "content": system})
        messages.append({"role": "user", "content": prompt})

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
            )

            content = response.choices[0].message.content or ""
            tokens_input = response.usage.prompt_tokens if response.usage else 0
            tokens_output = response.usage.completion_tokens if response.usage else 0

            return AIResponse(
                content=content,
                tokens_input=tokens_input,
                tokens_output=tokens_output,
                model=self.model,
                raw_response=response.model_dump() if hasattr(response, "model_dump") else None,
            )

        except Exception as e:
            logger.error(f"OpenAI completion error: {e}")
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
        """Generate a JSON completion using OpenAI.

        Uses JSON mode for reliable structured output.

        Args:
            prompt: The user prompt/message
            system: Optional system message
            max_tokens: Maximum tokens in response
            temperature: Creativity level

        Returns:
            Parsed JSON dictionary
        """
        if not self.is_configured:
            return {"error": "OpenAI is not configured. Please set OPENAI_API_KEY."}

        messages = []
        # Ensure system message mentions JSON
        system_msg = system or "You are a helpful assistant."
        if "json" not in system_msg.lower():
            system_msg += " Always respond with valid JSON."
        messages.append({"role": "system", "content": system_msg})
        messages.append({"role": "user", "content": prompt})

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=max_tokens,
                temperature=temperature,
                response_format={"type": "json_object"},
            )

            content = response.choices[0].message.content or "{}"
            tokens_input = response.usage.prompt_tokens if response.usage else 0
            tokens_output = response.usage.completion_tokens if response.usage else 0

            # Track usage
            self.track_usage(
                feature_type=self._current_feature_type,
                model=self.model,
                tokens_input=tokens_input,
                tokens_output=tokens_output,
            ) if hasattr(self, "_current_feature_type") else None

            return json.loads(content)

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return {"error": "Failed to parse AI response as JSON"}
        except Exception as e:
            logger.error(f"OpenAI JSON completion error: {e}")
            return {"error": str(e)}

    def _calculate_cost(
        self,
        model: str,
        tokens_input: int,
        tokens_output: int,
    ) -> float:
        """Calculate estimated cost based on OpenAI pricing."""
        pricing = self.PRICING.get(model, self.PRICING["gpt-4o"])

        input_cost = (tokens_input / 1_000_000) * pricing["input"]
        output_cost = (tokens_output / 1_000_000) * pricing["output"]

        return round(input_cost + output_cost, 6)


# Singleton instance
openai_service = OpenAIService()
