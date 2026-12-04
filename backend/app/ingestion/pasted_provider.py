"""
Source B — PastedDescriptionProvider

Parses a user-pasted job or internship description into a normalized
OpportunityRecord with source_status = USER_PROVIDED.
Never treats pasted content as independently verified.
"""

from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from app.ingestion.base_provider import IngestionResult, OpportunityProvider
from app.models.schemas import (
    OpportunityRecord,
    SRI_LANKA_DISTRICTS,
    SourceStatus,
    SourceType,
)

KNOWN_SKILLS: List[str] = [
    "Python",
    "SQL",
    "Excel",
    "Power BI",
    "Tableau",
    "Data Cleaning",
    "Retail KPI Calculation",
    "Sales KPI Calculation",
    "Executive Reporting",
    "Dashboard Visualization",
    "JavaScript",
    "TypeScript",
    "React",
    "FastAPI",
    "Daily Cashbook Recording",
    "Expense Categorization",
    "Bookkeeping",
    "Inventory Recording",
    "Customer Communication",
    "Digital Marketing",
    "CSV Automation",
]


class PastedDescriptionProvider(OpportunityProvider):
    source_type = SourceType.USER_PASTED

    async def fetch(
        self,
        *,
        query: Optional[str] = None,
        raw_text: Optional[str] = None,
        url: Optional[str] = None,
    ) -> IngestionResult:
        text = (raw_text or "").strip()
        if not text:
            return IngestionResult(
                opportunities=[],
                warnings=["No pasted job description text provided."],
                message="Empty pasted description.",
            )

        title = self._extract_title(text)
        skills = self._extract_skills(text)
        district_or_remote = self._extract_location(text)
        category = self._extract_category(text)
        education_reqs = self._extract_education(text)
        eligibility = self._extract_eligibility(text)
        warnings = self._detect_missing_fields(text)

        record = OpportunityRecord(
            id=f"opp-pasted-{uuid.uuid4().hex[:10]}",
            title=title,
            organization="User-Provided Listing",
            category=category,
            district_or_remote=district_or_remote,
            education_requirements=education_reqs,
            required_skills=skills,
            eligibility_constraints=eligibility,
            description=text[:4500],
            source_url=None,
            source_type=SourceType.USER_PASTED,
            source_status=SourceStatus.USER_PROVIDED,
            retrieved_at=datetime.now(timezone.utc),
            last_verified_at=None,
            expires_at=None,
        )

        return IngestionResult(
            opportunities=[record],
            warnings=warnings,
            message="Parsed user-pasted opportunity description (USER_PROVIDED).",
        )

    @staticmethod
    def _extract_title(text: str) -> str:
        first_line = text.splitlines()[0].strip()
        # Split on sentence or parenthetical metadata if long
        candidate = re.split(r"[.\n(]", first_line)[0].strip()
        if 4 <= len(candidate) <= 90:
            return candidate
        return "User-Submitted Opportunity"

    @staticmethod
    def _extract_skills(text: str) -> List[str]:
        lower = text.lower()
        found: List[str] = []
        for skill in KNOWN_SKILLS:
            if skill.lower() in lower:
                found.append(skill)
        # Map common retail analytics phrases
        if ("kpi" in lower or "basket" in lower or "revenue growth" in lower) and "Retail KPI Calculation" not in found:
            found.append("Retail KPI Calculation")
        if ("clean" in lower or "csv" in lower or "pos" in lower) and "Data Cleaning" not in found:
            found.append("Data Cleaning")
        if ("summary" in lower or "present" in lower or "manager" in lower or "report" in lower) and "Executive Reporting" not in found:
            found.append("Executive Reporting")
        if ("bookkeep" in lower or "cashbook" in lower or "expense" in lower) and "Daily Cashbook Recording" not in found:
            found.append("Daily Cashbook Recording")
        if ("expense" in lower or "bill" in lower or "stock" in lower) and "Expense Categorization" not in found:
            found.append("Expense Categorization")
        return found or ["Problem Solving", "Digital Literacy"]

    @staticmethod
    def _extract_location(text: str) -> str:
        lower = text.lower()
        matched_districts = [d for d in SRI_LANKA_DISTRICTS if d.lower() in lower]
        work_mode = ""
        if "hybrid" in lower:
            work_mode = "Hybrid"
        elif "remote" in lower:
            work_mode = "Remote"

        if matched_districts and work_mode:
            return f"{matched_districts[0]} / {work_mode}"
        if matched_districts:
            return matched_districts[0]
        if work_mode:
            return f"{work_mode} (Sri Lanka)"
        return "Sri Lanka (Unspecified)"

    @staticmethod
    def _extract_category(text: str) -> str:
        lower = text.lower()
        if "intern" in lower:
            return "Internship"
        if "trainee" in lower:
            return "Traineeship"
        if "freelance" in lower:
            return "Freelance"
        return "Entry-Level / Role"

    @staticmethod
    def _extract_education(text: str) -> List[str]:
        lower = text.lower()
        reqs: List[str] = []
        if "undergraduate" in lower or "bsc" in lower or "degree" in lower:
            reqs.append("Undergraduate / Degree Student")
        if "a/l" in lower or "commerce" in lower:
            reqs.append("G.C.E. A/L")
        if "nvq" in lower:
            reqs.append("NVQ Qualification")
        if "o/l" in lower:
            reqs.append("G.C.E. O/L")
        return reqs or ["Not explicitly stated in pasted text"]

    @staticmethod
    def _extract_eligibility(text: str) -> List[str]:
        lower = text.lower()
        items: List[str] = []
        if "6 month" in lower or "6-month" in lower:
            items.append("6-month availability")
        if "undergraduate" in lower:
            items.append("Currently enrolled undergraduate")
        if "school leaver" in lower:
            items.append("School leaver eligible")
        return items or ["Check directly with employer for eligibility details"]

    @staticmethod
    def _detect_missing_fields(text: str) -> List[str]:
        lower = text.lower()
        missing: List[str] = []
        if not any(w in lower for w in ("deadline", "closing date", "apply before", "apply by")):
            missing.append("Application deadline was not stated in the pasted description.")
        if not any(w in lower for w in ("salary", "stipend", "allowance", "lkr", "rs.")):
            missing.append("Compensation / allowance was not specified in the pasted description.")
        return missing
