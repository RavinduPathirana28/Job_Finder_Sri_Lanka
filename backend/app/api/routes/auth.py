"""
SkillBridge Lanka AI — Authentication Routes (Login & Register)

Owner: Member 2 (Backend & Orchestration).
Supports:
  - Unique username & email registration
  - PBKDF2-SHA256 password encryption
  - Dual login via username OR email with password
"""

from __future__ import annotations

import re
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.auth_utils import generate_session_token, hash_password, verify_password
from app.database.repository import Repository
from app.models.database import get_db
from app.models.schemas import AuthResponse, LoginRequest, ProfileCreate, ProfileRead

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@router.get("/check-username")
def check_username(
    username: str = Query(..., min_length=2, max_length=50),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    """Check whether a username is available for registration."""
    repo = Repository(db)
    existing = repo.get_profile_orm_by_username(username)
    return {"available": existing is None}


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: ProfileCreate,
    db: Session = Depends(get_db),
) -> AuthResponse:
    """
    Register a new learner account with unique username, email, and encrypted password.
    """
    repo = Repository(db)

    # 1. Validate username
    if not payload.username or len(payload.username.strip()) < 3:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username must be at least 3 characters long.",
        )
    clean_username = payload.username.strip()
    if not re.match(r"^[a-zA-Z0-9_-]+$", clean_username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username can only contain letters, numbers, hyphens, and underscores.",
        )
    if repo.get_profile_orm_by_username(clean_username) is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Username '{clean_username}' is already taken. Please choose another.",
        )

    # 2. Validate email
    if not payload.email or not EMAIL_REGEX.match(payload.email.strip()):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A valid email address is required.",
        )
    clean_email = payload.email.strip().lower()
    if repo.get_profile_orm_by_email(clean_email) is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Email '{clean_email}' is already registered. Please log in instead.",
        )

    # 3. Validate and hash password
    if not payload.password or len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long.",
        )
    encrypted_pw = hash_password(payload.password)

    # 4. Create and persist profile
    profile = repo.create_profile(payload, password_hash=encrypted_pw)
    token = generate_session_token()

    return AuthResponse(
        profile=profile,
        token=token,
        message="Account registered successfully. Welcome to SkillBridge Lanka!",
    )


@router.post("/login", response_model=AuthResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> AuthResponse:
    """
    Authenticate a user using their email OR username + password.
    """
    repo = Repository(db)
    clean_identifier = payload.identifier.strip()
    if not clean_identifier:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide your username or email.",
        )

    orm = repo.get_profile_orm_by_identifier(clean_identifier)
    if not orm or not orm.password_hash or not verify_password(payload.password, orm.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password.",
        )

    token = generate_session_token()
    return AuthResponse(
        profile=repo._to_profile(orm),
        token=token,
        message=f"Welcome back, {orm.display_name}!",
    )
