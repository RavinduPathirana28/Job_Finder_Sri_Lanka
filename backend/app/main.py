"""
SkillBridge Lanka AI — FastAPI Application Entrypoint (P0 Vertical Slice)

Owner: Member 2 (Backend & Orchestration).
"""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.routes import auth, missions, opportunities, passport, profiles, resources
from app.database.repository import Repository
from app.ingestion.local_provider import LocalDatasetProvider
from app.models.database import DATABASE_URL, SessionLocal, init_db
from app.models.schemas import ErrorDetail, ErrorResponse, HealthResponse, OperatingMode

load_dotenv(override=True)

logger = logging.getLogger("skillbridge.api")


async def _seed_local_opportunities() -> None:
    provider = LocalDatasetProvider()
    result = await provider.fetch()
    if not result.opportunities:
        return
    db = SessionLocal()
    try:
        repo = Repository(db)
        for opp in result.opportunities:
            repo.upsert_opportunity(opp)
        repo.seed_default_learning_resources()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    await _seed_local_opportunities()
    yield


app = FastAPI(
    title="SkillBridge Lanka AI API",
    version="0.2.0",
    description="Multi-agent Learn -> Practice -> Prove -> Earn platform for Sri Lanka.",
    lifespan=lifespan,
)

_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(opportunities.router)
app.include_router(missions.router)
app.include_router(passport.router)
app.include_router(resources.router)


_STATUS_CODE_MAP = {
    400: "BAD_REQUEST",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    405: "METHOD_NOT_ALLOWED",
    409: "CONFLICT",
    422: "VALIDATION_ERROR",
    429: "RATE_LIMITED",
    500: "INTERNAL_ERROR",
}


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    field_errors = []
    for err in exc.errors():
        field_errors.append({
            "field": ".".join(str(loc) for loc in err.get("loc", []) if loc != "body"),
            "issue": err.get("msg", "Invalid value"),
        })
    message = "Request validation failed."
    if field_errors:
        message = f"Validation failed: {field_errors[0]['issue']} on '{field_errors[0]['field']}'"
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={
            "detail": message,
            "error": {
                "code": "VALIDATION_ERROR",
                "message": message,
                "details": {"errors": field_errors},
            },
        },
    )


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
    code = _STATUS_CODE_MAP.get(exc.status_code, "HTTP_ERROR")
    msg = str(exc.detail) if exc.detail else "An error occurred."
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": msg,
            "error": {
                "code": code,
                "message": msg,
                "details": {},
            },
        },
    )


@app.exception_handler(Exception)
async def generic_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    # Log sanitized exception type without exposing internal stack traces or user payloads
    logger.error("Unhandled server exception: %s", type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An internal server error occurred. Please try again later.",
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An internal server error occurred. Please try again later.",
                "details": {},
            },
        },
    )


@app.get("/api/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    mode_raw = os.getenv("OPERATING_MODE", OperatingMode.OFFLINE_DEMO.value)
    try:
        mode = OperatingMode(mode_raw)
    except ValueError:
        mode = OperatingMode.OFFLINE_DEMO

    db_kind = "sqlite" if DATABASE_URL.startswith("sqlite") else "postgresql"
    crawler_enabled = os.getenv("ENABLE_CRAWLER", "false").lower() == "true"

    return HealthResponse(
        status="ok",
        operating_mode=mode,
        database=db_kind,
        crawler_enabled=crawler_enabled,
        version="0.2.0",
    )
