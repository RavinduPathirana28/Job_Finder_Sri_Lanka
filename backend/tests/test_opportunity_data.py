"""Dataset quality, source-status handling and pasted job-description parsing."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path

from app.ingestion.pasted_provider import PastedDescriptionProvider
from app.models.schemas import OpportunityRecord, SourceStatus, SourceType

DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "opportunities.json"


def _load():
    raw = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    return [OpportunityRecord.model_validate(item) for item in raw]


def test_dataset_records_are_valid_and_clearly_sample():
    records = _load()
    assert len(records) >= 10
    ids = [r.id for r in records]
    assert len(ids) == len(set(ids)), "opportunity ids must be unique"
    for r in records:
        assert r.source_status == SourceStatus.SAMPLE
        assert r.source_type == SourceType.LOCAL_DATASET
        assert r.source_url is None
        assert r.last_verified_at is None
        assert r.required_skills
        assert "Sample" in r.title or "Sample" in (r.organization or "")


def test_dataset_covers_required_districts():
    districts = " | ".join(r.district_or_remote for r in _load())
    for name in ["Matara", "Kandy", "Galle", "Jaffna", "Kurunegala", "Anuradhapura", "Colombo"]:
        assert name in districts, f"missing sample opportunity for {name}"


def test_dataset_never_invents_deadlines():
    assert all(r.expires_at is None for r in _load())


def test_pasted_job_description_parsing_marks_user_provided():
    text = (
        "Junior Data Analyst Intern - Colombo\n"
        "We are looking for an IT undergraduate skilled in Python, SQL, and Data Cleaning "
        "for a 6-month hybrid internship in Colombo. Responsibilities include supermarket POS "
        "KPI reporting and executive summary slides."
    )
    result = asyncio.run(PastedDescriptionProvider().fetch(raw_text=text))
    assert result.opportunities, "pasted description should yield one record"
    record = result.opportunities[0]
    assert record.source_status == SourceStatus.USER_PROVIDED
    assert record.last_verified_at is None
    assert "Python" in record.required_skills
    assert "SQL" in record.required_skills