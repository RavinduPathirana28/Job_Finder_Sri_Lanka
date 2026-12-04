"""
SkillBridge Lanka AI — Authentication Security Utilities
Provides cryptographically secure PBKDF2-SHA256 password hashing & verification.
"""

from __future__ import annotations

import hashlib
import secrets
from typing import Optional


def hash_password(password: str) -> str:
    """Hash password using PBKDF2 with SHA-256 and a 16-byte random salt (100,000 iterations)."""
    if not password:
        raise ValueError("Password cannot be empty.")
    salt = secrets.token_hex(16)
    kdf = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100_000,
    )
    return f"pbkdf2_sha256${salt}${kdf.hex()}"


def verify_password(password: str, hashed: Optional[str]) -> bool:
    """Verify plaintext password against stored PBKDF2 hash using timing-safe comparison."""
    if not password or not hashed or "$" not in hashed:
        return False
    try:
        parts = hashed.split("$", 2)
        if len(parts) != 3:
            return False
        scheme, salt, expected_hash = parts
        if scheme != "pbkdf2_sha256":
            return False
        kdf = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            100_000,
        )
        return secrets.compare_digest(kdf.hex(), expected_hash)
    except Exception:
        return False


def generate_session_token() -> str:
    """Generate a cryptographically secure random session token."""
    return f"sb_{secrets.token_urlsafe(32)}"
