"""
Source A — LocalDatasetProvider

Loads curated SAMPLE opportunities from backend/data/opportunities.json.
Mandatory offline fallback source.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import List, Optional

from app.ingestion.base_provider import IngestionResult, OpportunityProvider
from app.models.schemas import OpportunityRecord, SourceStatus, SourceType

DATA_PATH = Path(__file__).resolve().parents[2] / "data" / "opportunities.json"


class LocalDatasetProvider(OpportunityProvider):
    source_type = SourceType.LOCAL_DATASET

    def __init__(self, data_path: Optional[Path] = None) -> None:
        self.data_path = data_path or DATA_PATH

    async def fetch(
        self,
        *,
        query: Optional[str] = None,
        raw_text: Optional[str] = None,
        url: Optional[str] = None,
    ) -> IngestionResult:
        if not self.data_path.exists():
            return IngestionResult(
                opportunities=[],
                warnings=["Local opportunities dataset file not found."],
                message="No local sample opportunities available.",
            )

        raw_items = json.loads(self.data_path.read_text(encoding="utf-8"))
        records: List[OpportunityRecord] = []
        q = (query or "").strip().lower()

        for item in raw_items:
            item["source_type"] = SourceType.LOCAL_DATASET.value
            item["source_status"] = SourceStatus.SAMPLE.value
            record = OpportunityRecord.model_validate(item)
            if not q or self._matches(record, q):
                records.append(record)

        return IngestionResult(
            opportunities=records,
            message=f"Loaded {len(records)} curated SAMPLE opportunities from local dataset.",
        )

    @staticmethod
    def _matches(record: OpportunityRecord, q: str) -> bool:
        haystack = " ".join(
            [
                record.title,
                record.description,
                record.category,
                record.district_or_remote,
                " ".join(record.required_skills),
            ]
        ).lower()
        return any(tok in haystack for tok in q.split() if len(tok) > 2)
