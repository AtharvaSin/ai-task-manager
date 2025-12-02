"""Base class and interfaces for AI providers."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional


class AIProvider(str, Enum):
    """Supported AI providers."""

    OPENAI = "openai"
    GEMINI = "gemini"
    CLAUDE = "claude"


class AIFeatureType(str, Enum):
    """Types of AI features for usage tracking."""

    TASK_PARSING = "task_parsing"
    JOURNAL_SUMMARY = "journal_summary"
    JOURNAL_ANALYSIS = "journal_analysis"
    DAILY_PLAN = "daily_plan"
    WEEKLY_SUMMARY = "weekly_summary"
    MOOD_ANALYSIS = "mood_analysis"


@dataclass
class AIUsageRecord:
    """Record of AI API usage for tracking."""

    provider: AIProvider
    feature_type: AIFeatureType
    model: str
    tokens_input: int
    tokens_output: int
    cost_estimate: float
    timestamp: datetime = field(default_factory=datetime.utcnow)


@dataclass
class AIResponse:
    """Standardized response from AI providers."""

    content: str
    tokens_input: int = 0
    tokens_output: int = 0
    model: str = ""
    raw_response: Optional[Dict[str, Any]] = None


class BaseAIService(ABC):
    """Abstract base class for AI providers.

    All AI provider implementations must inherit from this class
    and implement the required abstract methods.
    """

    provider: AIProvider
    default_model: str

    def __init__(self):
        """Initialize the AI service."""
        self._usage_records: List[AIUsageRecord] = []

    @property
    @abstractmethod
    def is_configured(self) -> bool:
        """Check if the AI provider is properly configured with API keys."""
        pass

    @abstractmethod
    async def complete(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.7,
    ) -> AIResponse:
        """Generate a text completion.

        Args:
            prompt: The user prompt/message
            system: Optional system message for context
            max_tokens: Maximum tokens in response
            temperature: Creativity level (0.0-1.0)

        Returns:
            AIResponse with the generated content
        """
        pass

    @abstractmethod
    async def complete_json(
        self,
        prompt: str,
        system: Optional[str] = None,
        max_tokens: int = 1000,
        temperature: float = 0.3,
    ) -> Dict[str, Any]:
        """Generate a JSON completion.

        Args:
            prompt: The user prompt/message
            system: Optional system message for context
            max_tokens: Maximum tokens in response
            temperature: Creativity level (lower for JSON)

        Returns:
            Parsed JSON dictionary from the response
        """
        pass

    def track_usage(
        self,
        feature_type: AIFeatureType,
        model: str,
        tokens_input: int,
        tokens_output: int,
    ) -> AIUsageRecord:
        """Track API usage for monitoring and cost estimation.

        Args:
            feature_type: The type of AI feature used
            model: The model name used
            tokens_input: Number of input tokens
            tokens_output: Number of output tokens

        Returns:
            The created usage record
        """
        cost_estimate = self._calculate_cost(model, tokens_input, tokens_output)

        record = AIUsageRecord(
            provider=self.provider,
            feature_type=feature_type,
            model=model,
            tokens_input=tokens_input,
            tokens_output=tokens_output,
            cost_estimate=cost_estimate,
        )

        self._usage_records.append(record)
        return record

    def _calculate_cost(
        self,
        model: str,
        tokens_input: int,
        tokens_output: int,
    ) -> float:
        """Calculate estimated cost based on model and token usage.

        Override in subclasses for provider-specific pricing.
        """
        # Default pricing (per 1M tokens) - override in subclasses
        input_cost_per_million = 0.50
        output_cost_per_million = 1.50

        input_cost = (tokens_input / 1_000_000) * input_cost_per_million
        output_cost = (tokens_output / 1_000_000) * output_cost_per_million

        return round(input_cost + output_cost, 6)

    def get_usage_stats(self) -> Dict[str, Any]:
        """Get usage statistics for this session.

        Returns:
            Dictionary with usage statistics
        """
        if not self._usage_records:
            return {
                "provider": self.provider.value,
                "total_requests": 0,
                "total_tokens_input": 0,
                "total_tokens_output": 0,
                "total_cost_estimate": 0.0,
                "by_feature": {},
            }

        total_input = sum(r.tokens_input for r in self._usage_records)
        total_output = sum(r.tokens_output for r in self._usage_records)
        total_cost = sum(r.cost_estimate for r in self._usage_records)

        by_feature: Dict[str, Dict[str, Any]] = {}
        for record in self._usage_records:
            feature = record.feature_type.value
            if feature not in by_feature:
                by_feature[feature] = {
                    "requests": 0,
                    "tokens_input": 0,
                    "tokens_output": 0,
                    "cost_estimate": 0.0,
                }
            by_feature[feature]["requests"] += 1
            by_feature[feature]["tokens_input"] += record.tokens_input
            by_feature[feature]["tokens_output"] += record.tokens_output
            by_feature[feature]["cost_estimate"] += record.cost_estimate

        return {
            "provider": self.provider.value,
            "total_requests": len(self._usage_records),
            "total_tokens_input": total_input,
            "total_tokens_output": total_output,
            "total_cost_estimate": round(total_cost, 6),
            "by_feature": by_feature,
        }

    def clear_usage_stats(self) -> None:
        """Clear usage statistics for this session."""
        self._usage_records.clear()
