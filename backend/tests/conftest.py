"""Shared pytest setup for Member 4 tests."""

from __future__ import annotations

import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Same isolated settings as test_p0_vertical_slice.py, applied before any app import.
os.environ["DATABASE_URL"] = "sqlite:///./test_skillbridge_p0.db"
os.environ["OPERATING_MODE"] = "OFFLINE_DEMO"
os.environ["ENABLE_CRAWLER"] = "false"
os.environ.pop("GEMINI_API_KEY", None)  # tests must never call a real LLM


@pytest.fixture
def repo_factory(tmp_path):
    """Create isolated file-based SQLite repositories (one per call)."""
    from sqlalchemy import create_engine, event
    from sqlalchemy.orm import Session

    from app.database.repository import Repository
    from app.models.database import OpportunityORM

    opened = []

    def _make(name: str = "unit.db"):
        url = f"sqlite:///{(tmp_path / name).as_posix()}"
        engine = create_engine(url)

        @event.listens_for(engine, "connect")
        def _enable_fk(dbapi_conn, _record):
            dbapi_conn.execute("PRAGMA foreign_keys=ON")

        OpportunityORM.metadata.create_all(engine)
        session = Session(engine)
        opened.append((engine, session))
        return Repository(session), engine

    yield _make

    for engine, session in opened:
        session.close()
        engine.dispose()


@pytest.fixture
def profile_create():
    from app.models.schemas import (
        DeviceType,
        EducationLevel,
        InternetAvailability,
        Language,
        ProfileCreate,
    )

    return ProfileCreate(
        display_name="Test Learner",
        education_level=EducationLevel.SCHOOL_LEAVER,
        al_stream="Commerce",
        age_group="18-20",
        district="Galle",
        preferred_language=Language.EN,
        available_device=DeviceType.SMARTPHONE,
        internet_availability=InternetAvailability.MOBILE_DATA_LIMITED,
        weekly_hours=5,
        existing_skills=["Basic Arithmetic"],
        career_interests=["Bookkeeping"],
        career_goal="Learn bookkeeping basics",
    )


@pytest.fixture
def mission_factory():
    """Build a MissionRead with 3 objective questions and a 3-criterion rubric (40/30/30)."""
    from app.models.schemas import (
        Language,
        MissionDifficulty,
        MissionQuestion,
        MissionRead,
        OperatingMode,
        RubricCriterion,
        WorkflowStatus,
    )

    def _make(profile_id: str = "profile-test") -> MissionRead:
        return MissionRead(
            id=f"mission-{uuid.uuid4().hex[:8]}",
            profile_id=profile_id,
            workflow_id="wf-test",
            title="Sample Shop Cashbook Mission",
            language=Language.EN,
            difficulty=MissionDifficulty.BEGINNER,
            target_skills=["Daily Cashbook Recording", "Expense Categorization"],
            learning_objectives=["Total the daily income", "Classify expenses"],
            scenario_context="A small shop records its sales and expenses for one day.",
            instructions="Answer the three questions and explain your steps.",
            practice_material=[
                MissionQuestion(
                    id="q1_income",
                    prompt="Total income for the day (LKR)?",
                    question_type="numeric",
                    expected_answer="12000",
                ),
                MissionQuestion(
                    id="q2_type",
                    prompt="Is a sugar purchase for resale a stock purchase or an operating expense?",
                    question_type="multiple_choice",
                    options=["Stock Purchase", "Operating Expense"],
                    expected_answer="Stock Purchase",
                ),
                MissionQuestion(
                    id="q3_net",
                    prompt="Net cash for the day (LKR)?",
                    question_type="numeric",
                    expected_answer="5000",
                ),
            ],
            expected_deliverables=["Three answers", "Short explanation"],
            rubric=[
                RubricCriterion(criterion="Income total", max_score=40, description="Correct sum"),
                RubricCriterion(criterion="Expense type", max_score=30, description="Correct class"),
                RubricCriterion(criterion="Net cash and explanation", max_score=30, description="Correct net and reasoning"),
            ],
            estimated_minutes=20,
            status=WorkflowStatus.AWAITING_SUBMISSION,
            operating_mode=OperatingMode.OFFLINE_DEMO,
            created_at=datetime.now(timezone.utc),
        )

    return _make