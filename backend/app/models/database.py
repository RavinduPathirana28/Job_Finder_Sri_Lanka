"""
SkillBridge Lanka AI — SQLAlchemy 2.x Database Models

Supports:
  - SQLite by default (`sqlite:///./skillbridge.db`) for zero-setup offline demos
  - Supabase PostgreSQL via `DATABASE_URL` env var with zero code changes
"""

from __future__ import annotations

import os
import uuid
from datetime import datetime, timezone
from typing import Generator

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
    event,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, sessionmaker


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_uuid() -> str:
    return str(uuid.uuid4())


DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./skillbridge.db")

# Normalize legacy postgres:// URI scheme to postgresql:// for SQLAlchemy 2.x
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

_engine_kwargs: dict = {
    "pool_pre_ping": True,
}

if DATABASE_URL.startswith("sqlite"):
    _engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    # Production-grade connection pooling for Supabase / PostgreSQL
    _engine_kwargs["pool_size"] = int(os.getenv("DB_POOL_SIZE", "10"))
    _engine_kwargs["max_overflow"] = int(os.getenv("DB_MAX_OVERFLOW", "20"))
    _engine_kwargs["pool_recycle"] = int(os.getenv("DB_POOL_RECYCLE", "300"))

engine = create_engine(DATABASE_URL, **_engine_kwargs)

# Ensure SQLite enforces ON DELETE CASCADE foreign keys
if DATABASE_URL.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


class ProfileORM(Base):
    __tablename__ = "profiles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    username: Mapped[str | None] = mapped_column(String(50), unique=True, index=True, nullable=True)
    email: Mapped[str | None] = mapped_column(String(120), unique=True, index=True, nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    display_name: Mapped[str] = mapped_column(String(80), nullable=False)
    education_level: Mapped[str] = mapped_column(String(40), nullable=False)
    al_stream: Mapped[str | None] = mapped_column(String(60), nullable=True)
    age_group: Mapped[str | None] = mapped_column(String(20), nullable=True)
    district: Mapped[str] = mapped_column(String(40), nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(8), nullable=False, default="en")
    available_device: Mapped[str] = mapped_column(String(30), nullable=False, default="smartphone")
    internet_availability: Mapped[str] = mapped_column(String(30), nullable=False, default="mobile_data_limited")
    weekly_hours: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    existing_skills_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    career_interests_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    career_goal: Mapped[str] = mapped_column(String(300), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    missions: Mapped[list["MissionORM"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan", passive_deletes=True
    )
    submissions: Mapped[list["SubmissionORM"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan", passive_deletes=True
    )
    evaluations: Mapped[list["EvaluationORM"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan", passive_deletes=True
    )
    skill_evidence: Mapped[list["SkillEvidenceORM"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan", passive_deletes=True
    )
    workflow_events: Mapped[list["WorkflowEventORM"]] = relationship(
        back_populates="profile", cascade="all, delete-orphan", passive_deletes=True
    )


class OpportunityORM(Base):
    __tablename__ = "opportunities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    organization: Mapped[str | None] = mapped_column(String(150), nullable=True)
    category: Mapped[str] = mapped_column(String(60), nullable=False)
    district_or_remote: Mapped[str] = mapped_column(String(100), nullable=False)
    education_requirements_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    required_skills_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    eligibility_constraints_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    description: Mapped[str] = mapped_column(Text, nullable=False)
    source_url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    normalized_url_hash: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    source_type: Mapped[str] = mapped_column(String(40), nullable=False)
    source_status: Mapped[str] = mapped_column(String(40), nullable=False)
    retrieved_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    last_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class MissionORM(Base):
    __tablename__ = "missions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    workflow_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    opportunity_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("opportunities.id", ondelete="SET NULL"), nullable=True)
    parent_mission_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    language: Mapped[str] = mapped_column(String(8), nullable=False, default="en")
    difficulty: Mapped[str] = mapped_column(String(30), nullable=False)
    is_remedial: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    target_skills_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    learning_objectives_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    scenario_context: Mapped[str] = mapped_column(Text, nullable=False)
    instructions: Mapped[str] = mapped_column(Text, nullable=False)
    practice_material_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    expected_deliverables_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    rubric_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    resources_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    estimated_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=20)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="MISSION_READY")
    operating_mode: Mapped[str] = mapped_column(String(30), nullable=False, default="OFFLINE_DEMO")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    profile: Mapped["ProfileORM"] = relationship(back_populates="missions")


class SubmissionORM(Base):
    __tablename__ = "submissions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    mission_id: Mapped[str] = mapped_column(String(36), ForeignKey("missions.id", ondelete="CASCADE"), nullable=False, index=True)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    answers_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    written_response: Mapped[str] = mapped_column(Text, nullable=False)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    profile: Mapped["ProfileORM"] = relationship(back_populates="submissions")


class EvaluationORM(Base):
    __tablename__ = "evaluations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    submission_id: Mapped[str] = mapped_column(String(36), ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False, index=True)
    mission_id: Mapped[str] = mapped_column(String(36), ForeignKey("missions.id", ondelete="CASCADE"), nullable=False, index=True)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    overall_score: Mapped[int] = mapped_column(Integer, nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    recommendation: Mapped[str] = mapped_column(String(40), nullable=False)
    rubric_scores_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    demonstrated_skills_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    weak_skills_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    feedback_summary: Mapped[str] = mapped_column(Text, nullable=False)
    actionable_steps_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")
    operating_mode: Mapped[str] = mapped_column(String(30), nullable=False, default="OFFLINE_DEMO")
    evaluated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    profile: Mapped["ProfileORM"] = relationship(back_populates="evaluations")


class SkillEvidenceORM(Base):
    __tablename__ = "skill_evidence"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    mission_id: Mapped[str] = mapped_column(String(36), ForeignKey("missions.id", ondelete="CASCADE"), nullable=False)
    evaluation_id: Mapped[str] = mapped_column(String(36), ForeignKey("evaluations.id", ondelete="CASCADE"), nullable=False)
    skill_name: Mapped[str] = mapped_column(String(120), nullable=False)
    proficiency_level: Mapped[str] = mapped_column(String(30), nullable=False)
    evidence_summary: Mapped[str] = mapped_column(Text, nullable=False)
    portfolio_snippet: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    profile: Mapped["ProfileORM"] = relationship(back_populates="skill_evidence")


class WorkflowEventORM(Base):
    __tablename__ = "workflow_events"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    workflow_id: Mapped[str] = mapped_column(String(36), nullable=False, index=True)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    agent_name: Mapped[str] = mapped_column(String(80), nullable=False)
    state: Mapped[str] = mapped_column(String(30), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    operating_mode: Mapped[str] = mapped_column(String(30), nullable=False, default="OFFLINE_DEMO")
    metadata_json: Mapped[str] = mapped_column(Text, nullable=False, default="{}")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    profile: Mapped["ProfileORM"] = relationship(back_populates="workflow_events")


class LearningResourceORM(Base):
    __tablename__ = "learning_resources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    url: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    resource_type: Mapped[str] = mapped_column(String(30), nullable=False, default="guide")
    language: Mapped[str] = mapped_column(String(8), nullable=False, default="en")
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    skill_target: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    duration_or_pages: Mapped[str | None] = mapped_column(String(50), nullable=True)
    source_platform: Mapped[str | None] = mapped_column(String(60), nullable=True)
    difficulty: Mapped[str] = mapped_column(String(30), nullable=False, default="beginner")
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


class UserResourceProgressORM(Base):
    __tablename__ = "user_resource_progress"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=new_uuid)
    profile_id: Mapped[str] = mapped_column(String(36), ForeignKey("profiles.id", ondelete="CASCADE"), nullable=False, index=True)
    resource_id: Mapped[str] = mapped_column(String(36), ForeignKey("learning_resources.id", ondelete="CASCADE"), nullable=False, index=True)
    completed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)


def init_db() -> None:
    """Create all tables safely on startup and auto-migrate SQLite columns."""
    Base.metadata.create_all(bind=engine)
    if DATABASE_URL.startswith("sqlite"):
        try:
            with engine.connect() as conn:
                result = conn.exec_driver_sql("PRAGMA table_info(profiles)").fetchall()
                existing_cols = {row[1] for row in result}
                if "username" not in existing_cols:
                    conn.exec_driver_sql("ALTER TABLE profiles ADD COLUMN username VARCHAR(50)")
                    conn.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS ix_profiles_username ON profiles (username)")
                if "email" not in existing_cols:
                    conn.exec_driver_sql("ALTER TABLE profiles ADD COLUMN email VARCHAR(120)")
                    conn.exec_driver_sql("CREATE UNIQUE INDEX IF NOT EXISTS ix_profiles_email ON profiles (email)")
                if "password_hash" not in existing_cols:
                    conn.exec_driver_sql("ALTER TABLE profiles ADD COLUMN password_hash VARCHAR(255)")
                conn.commit()
        except Exception:
            pass


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
