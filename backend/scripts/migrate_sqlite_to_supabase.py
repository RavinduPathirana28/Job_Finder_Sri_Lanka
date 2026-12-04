#!/usr/bin/env python3
"""
SkillBridge Lanka AI — SQLite to Supabase PostgreSQL Migration Utility

Migrates existing local data (profiles, opportunities, missions, submissions,
evaluations, skill evidence, workflow events) from SQLite into Supabase PostgreSQL.

Usage:
  # Using DATABASE_URL from backend/.env (Supabase URL)
  python scripts/migrate_sqlite_to_supabase.py

  # Or passing explicit URLs:
  python scripts/migrate_sqlite_to_supabase.py --sqlite-url sqlite:///./skillbridge.db --supabase-url postgresql://postgres:password@db.supabase.co:5432/postgres
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

# Add backend directory to path so models can be imported
BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from dotenv import load_dotenv
load_dotenv(BACKEND_DIR / ".env")

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.models.database import (
    Base,
    EvaluationORM,
    LearningResourceORM,
    MissionORM,
    OpportunityORM,
    ProfileORM,
    SkillEvidenceORM,
    SubmissionORM,
    WorkflowEventORM,
)


MODELS_IN_ORDER = [
    (ProfileORM, "Learner Profiles"),
    (OpportunityORM, "Opportunities"),
    (LearningResourceORM, "Learning Resources"),
    (MissionORM, "Missions"),
    (SubmissionORM, "Mission Submissions"),
    (EvaluationORM, "Rubric Evaluations"),
    (SkillEvidenceORM, "Skill Passport Evidence"),
    (WorkflowEventORM, "Workflow Events"),
]


def clean_pg_url(url: str) -> str:
    """Normalize legacy postgres:// to postgresql://."""
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


def migrate(sqlite_url: str, supabase_url: str, dry_run: bool = False) -> None:
    print("=" * 70)
    print("SkillBridge Lanka AI — SQLite -> Supabase PostgreSQL Migration")
    print("=" * 70)
    print(f"Source (SQLite):   {sqlite_url}")
    print(f"Target (Supabase): {supabase_url[:30]}...{supabase_url[-15:] if len(supabase_url) > 45 else ''}")
    print(f"Mode:              {'DRY RUN (no changes written)' if dry_run else 'LIVE MIGRATION'}")
    print("-" * 70)

    # 1. Connect to SQLite
    src_engine = create_engine(sqlite_url, connect_args={"check_same_thread": False})
    SrcSession = sessionmaker(bind=src_engine)

    # 2. Connect to Supabase
    target_engine = create_engine(
        clean_pg_url(supabase_url),
        pool_pre_ping=True,
    )
    TargetSession = sessionmaker(bind=target_engine)

    # Test target connection
    try:
        with target_engine.connect() as conn:
            conn.exec_driver_sql("SELECT 1")
        print("✓ Connected to Supabase PostgreSQL successfully.")
    except Exception as e:
        print(f"❌ Failed to connect to Supabase: {e}")
        print("\nPlease check your Supabase connection string in backend/.env (DATABASE_URL).")
        sys.exit(1)

    # 3. Provision target schema if not exists
    if not dry_run:
        print("✓ Ensuring all tables exist on Supabase...")
        Base.metadata.create_all(bind=target_engine)

    # 4. Copy records table-by-table
    totals: dict[str, int] = {}
    with SrcSession() as src_db, TargetSession() as tgt_db:
        for model_cls, label in MODELS_IN_ORDER:
            table_name = model_cls.__tablename__
            try:
                records = src_db.scalars(select(model_cls)).all()
            except Exception as e:
                print(f"⚠️  Could not read from source table '{table_name}': {e}")
                totals[label] = 0
                continue

            count = len(records)
            totals[label] = count

            if count == 0:
                print(f"· {label:<25} ({table_name}): 0 records (skipped)")
                continue

            print(f"➜ Migrating {label:<20} ({table_name}): {count} records...")

            if not dry_run:
                for rec in records:
                    # Extract raw attributes to construct clean instance for target
                    data = {
                        c.name: getattr(rec, c.name)
                        for c in model_cls.__table__.columns
                    }
                    target_instance = model_cls(**data)
                    tgt_db.merge(target_instance)

                tgt_db.commit()

    print("-" * 70)
    print("Migration Summary:")
    for label, count in totals.items():
        print(f"  ✓ {label:<25}: {count} records synced")
    print("=" * 70)
    if dry_run:
        print("DRY RUN completed. Re-run without --dry-run to commit to Supabase.")
    else:
        print("🎉 Migration completed successfully! Supabase is ready to use.")
    print("=" * 70)


def main() -> None:
    parser = argparse.ArgumentParser(description="Migrate SkillBridge data from SQLite to Supabase")
    parser.add_argument(
        "--sqlite-url",
        default=os.getenv("SQLITE_DATABASE_URL", "sqlite:///./skillbridge.db"),
        help="Source SQLite database URL (default: sqlite:///./skillbridge.db)",
    )
    parser.add_argument(
        "--supabase-url",
        default=os.getenv("DATABASE_URL", ""),
        help="Target Supabase PostgreSQL URL (default: DATABASE_URL from .env)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Simulate the migration without writing to Supabase",
    )
    args = parser.parse_args()

    supabase_url = args.supabase_url.strip()
    if not supabase_url or supabase_url.startswith("sqlite"):
        print("❌ Error: A valid Supabase PostgreSQL DATABASE_URL is required.")
        print("\nPlease set DATABASE_URL in backend/.env or pass it via --supabase-url:")
        print("  python scripts/migrate_sqlite_to_supabase.py --supabase-url postgresql://postgres:password@...:5432/postgres")
        sys.exit(1)

    migrate(sqlite_url=args.sqlite_url, supabase_url=supabase_url, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
