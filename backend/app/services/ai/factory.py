"""AI Service Factory - Provider selection and management."""

import logging
from typing import Dict, List, Optional

from app.config import get_settings
from app.services.ai.base import AIProvider, BaseAIService

logger = logging.getLogger(__name__)
settings = get_settings()

# Cache for service instances
_service_cache: Dict[AIProvider, BaseAIService] = {}


def get_ai_service(provider: Optional[AIProvider] = None) -> BaseAIService:
    """Get an AI service instance for the specified provider.

    Uses a simple cache to avoid recreating service instances.

    Args:
        provider: The AI provider to use. If None, uses the default from settings.

    Returns:
        An instance of the appropriate AI service.

    Raises:
        ValueError: If the provider is not supported.
    """
    # Use default provider from settings if not specified
    if provider is None:
        provider_str = settings.default_ai_provider.lower()
        try:
            provider = AIProvider(provider_str)
        except ValueError:
            logger.warning(
                f"Invalid default provider '{provider_str}', falling back to OpenAI"
            )
            provider = AIProvider.OPENAI

    # Check cache first
    if provider in _service_cache:
        return _service_cache[provider]

    # Create new service instance
    service: BaseAIService

    if provider == AIProvider.OPENAI:
        from app.services.ai.openai_provider import OpenAIService

        service = OpenAIService()

    elif provider == AIProvider.GEMINI:
        from app.services.ai.gemini_provider import GeminiService

        service = GeminiService()

    elif provider == AIProvider.CLAUDE:
        from app.services.ai.claude_provider import ClaudeService

        service = ClaudeService()

    else:
        raise ValueError(f"Unsupported AI provider: {provider}")

    # Cache the service
    _service_cache[provider] = service

    return service


def get_available_providers() -> List[Dict[str, any]]:
    """Get list of available AI providers with their configuration status.

    Returns:
        List of provider info dictionaries with name and configured status.
    """
    providers = []

    for provider in AIProvider:
        try:
            service = get_ai_service(provider)
            providers.append(
                {
                    "name": provider.value,
                    "configured": service.is_configured,
                    "model": service.default_model,
                }
            )
        except Exception as e:
            logger.warning(f"Error checking provider {provider}: {e}")
            providers.append(
                {
                    "name": provider.value,
                    "configured": False,
                    "model": None,
                    "error": str(e),
                }
            )

    return providers


def get_default_provider() -> AIProvider:
    """Get the default AI provider from settings.

    Returns:
        The default AIProvider enum value.
    """
    provider_str = settings.default_ai_provider.lower()
    try:
        return AIProvider(provider_str)
    except ValueError:
        return AIProvider.OPENAI


def clear_service_cache() -> None:
    """Clear the service instance cache.

    Useful for testing or when configuration changes.
    """
    _service_cache.clear()


def get_configured_service() -> Optional[BaseAIService]:
    """Get the first configured AI service.

    Tries providers in order: default, then others.

    Returns:
        A configured AI service, or None if none are configured.
    """
    # Try default provider first
    default = get_default_provider()
    service = get_ai_service(default)
    if service.is_configured:
        return service

    # Try other providers
    for provider in AIProvider:
        if provider != default:
            service = get_ai_service(provider)
            if service.is_configured:
                logger.info(f"Using fallback provider: {provider.value}")
                return service

    logger.warning("No AI providers are configured")
    return None
