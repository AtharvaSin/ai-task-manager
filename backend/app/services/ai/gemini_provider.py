"""Google Gemini provider implementation."""

import json
import logging
from typing import Any, Dict, Optional

from app.config import get_settings
from app.services.ai.base import AIProvider, AIResponse, BaseAIService

logger = logging.getLogger(__name__)
settings = get_settings()


class GeminiService(BaseAIService):
    """Google Gemini service implementation."""

    provider = AIProvider.GEMINI
    default_model = "gemini-1.5-pro"

    # Pricing per 1M tokens (as of 2024)
    PRICING = {
        "gemini-1.5-pro": {"input": 1.25, "output": 5.00},
        "gemini-1.5-flash": {"input": 0.075, "output": 0.30},
        "gemini-1.0-pro": {"input": 0.50, "output": 1.50},
    }

    def __init__(self, model: Optional[str] = None):
        """Initialize Gemini client.

        Args:
            model: Optional model override (default: gemini-1.5-pro)
        """
        super().__init__()
        self.model = model or settings.gemini_model or self.default_model
        self.client = None

        if settings.google_ai_api_key:
            try:
                import google.generativeai as genai

                genai.configure(api_key=settings.google_ai_api_key)
                self.client = genai.GenerativeModel(self.model)
                self._genai = genai
            except ImportError:
                logger.warning(
                    "Google Generative AI package not installed. "
                    "Run: pip install google-generativeai"
                )
            except Exception as e:
                logger.error(f"Failed to initialize Gemini client: {e}")

    @property
    def is_configured(self) -> bool:
        """Check if Gemini is properly configured."""
        return self.client is not None

    async def complete(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.7,
    ) -> AIResponse:
        """Generate a text completion using Gemini.

        Args:
            prompt: The user prompt/message
            system: Optional system instruction
            max_tokens: Maximum tokens in response
            temperature: Creativity level (0.0-1.0)

        Returns:
            AIResponse with generated content
        """
        if not self.is_configured:
            return AIResponse(
                content="Gemini is not configured. Please set GOOGLE_AI_API_KEY.",
                tokens_input=0,
                tokens_output=0,
                model=self.model,
            )

        try:
            # Configure generation settings
            generation_config = {
                "max_output_tokens": max_tokens,
                "temperature": temperature,
            }

            # Create model with system instruction if provided
            if system:
                model = self._genai.GenerativeModel(
                    self.model,
                    system_instruction=system,
                    generation_config=generation_config,
                )
            else:
                model = self._genai.GenerativeModel(
                    self.model,
                    generation_config=generation_config,
                )

            # Generate response
            response = await model.generate_content_async(prompt)

            content = response.text if response.text else ""

            # Get token counts if available
            tokens_input = 0
            tokens_output = 0
            if hasattr(response, "usage_metadata"):
                tokens_input = getattr(response.usage_metadata, "prompt_token_count", 0)
                tokens_output = getattr(
                    response.usage_metadata, "candidates_token_count", 0
                )

            return AIResponse(
                content=content,
                tokens_input=tokens_input,
                tokens_output=tokens_output,
                model=self.model,
                raw_response=None,  # Gemini response isn't easily serializable
            )

        except Exception as e:
            logger.error(f"Gemini completion error: {e}")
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
        """Generate a JSON completion using Gemini.

        Args:
            prompt: The user prompt/message
            system: Optional system instruction
            max_tokens: Maximum tokens in response
            temperature: Creativity level

        Returns:
            Parsed JSON dictionary
        """
        if not self.is_configured:
            return {"error": "Gemini is not configured. Please set GOOGLE_AI_API_KEY."}

        try:
            # Add JSON instruction to system prompt
            system_msg = system or "You are a helpful assistant."
            if "json" not in system_msg.lower():
                system_msg += " Always respond with valid JSON only, no markdown or additional text."

            # Configure for JSON output
            generation_config = {
                "max_output_tokens": max_tokens,
                "temperature": temperature,
                "response_mime_type": "application/json",
            }

            model = self._genai.GenerativeModel(
                self.model,
                system_instruction=system_msg,
                generation_config=generation_config,
            )

            response = await model.generate_content_async(prompt)
            content = response.text if response.text else "{}"

            # Clean up response if needed
            content = content.strip()
            if content.startswith("```json"):
                content = content[7:]
            if content.startswith("```"):
                content = content[3:]
            if content.endswith("```"):
                content = content[:-3]
            content = content.strip()

            # Track usage if available
            if hasattr(response, "usage_metadata") and hasattr(
                self, "_current_feature_type"
            ):
                tokens_input = getattr(response.usage_metadata, "prompt_token_count", 0)
                tokens_output = getattr(
                    response.usage_metadata, "candidates_token_count", 0
                )
                self.track_usage(
                    feature_type=self._current_feature_type,
                    model=self.model,
                    tokens_input=tokens_input,
                    tokens_output=tokens_output,
                )

            return json.loads(content)

        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return {"error": "Failed to parse AI response as JSON"}
        except Exception as e:
            logger.error(f"Gemini JSON completion error: {e}")
            return {"error": str(e)}

    def _calculate_cost(
        self,
        model: str,
        tokens_input: int,
        tokens_output: int,
    ) -> float:
        """Calculate estimated cost based on Gemini pricing."""
        pricing = self.PRICING.get(model, self.PRICING["gemini-1.5-pro"])

        input_cost = (tokens_input / 1_000_000) * pricing["input"]
        output_cost = (tokens_output / 1_000_000) * pricing["output"]

        return round(input_cost + output_cost, 6)


# Singleton instance
gemini_service = GeminiService()
