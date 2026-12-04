"""
SkillBridge Lanka AI — Abstract Opportunity Source Provider Interface

Owner: Member 4 (Proof, Career & Data Ingestion).
All four sources (LocalDataset, PastedDescription, PublicURL, AllowedCrawler)
implement this interface so Agent 1 never depends on source internals.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import List, Optional

from app.models.schemas import OpportunityRecord, SourceType


@dataclass
class IngestionResult:
    opportunities: List[OpportunityRecord] = field(default_factory=list)
    fallback_required: bool = False
    warnings: List[str] = field(default_factory=list)
    message: str = ""


class OpportunityProvider(ABC):
    """Common contract for all opportunity data sources."""

    source_type: SourceType

    @abstractmethod
    async def fetch(
        self,
        *,
        query: Optional[str] = None,
        raw_text: Optional[str] = None,
        url: Optional[str] = None,
    ) -> IngestionResult:
        """Return normalized OpportunityRecord objects with explicit provenance."""
        raise NotImplementedError
