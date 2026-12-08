import os
from pathlib import Path
from urllib.parse import urlsplit

from dotenv import load_dotenv
from sqlalchemy.engine import make_url
from sqlalchemy.exc import ArgumentError

BASE_DIR = Path(__file__).resolve().parent.parent  # backend/
load_dotenv(BASE_DIR / ".env")

# PostgreSQL via psycopg 3 is required for all environments.
_database_url = os.getenv("DATABASE_URL", "").strip()
if not _database_url:
    raise RuntimeError("DATABASE_URL is required; configure a PostgreSQL connection in backend/.env")
if _database_url.startswith("postgres://"):
    _database_url = "postgresql+psycopg://" + _database_url.removeprefix("postgres://")
elif _database_url.startswith("postgresql://"):
    _database_url = "postgresql+psycopg://" + _database_url.removeprefix("postgresql://")
DATABASE_URL = _database_url
try:
    _database = make_url(DATABASE_URL)
except ArgumentError as exc:
    raise RuntimeError("DATABASE_URL is not a valid SQLAlchemy database URL") from exc
if _database.drivername != "postgresql+psycopg":
    raise RuntimeError("DATABASE_URL must use PostgreSQL with the psycopg driver")
if not _database.host or not _database.database or not _database.username:
    raise RuntimeError("DATABASE_URL must include a host, database name, and username")

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "")
SECRET_KEY = os.getenv("SECRET_KEY", "")
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@luusinteriors.local").strip().lower()
if not ADMIN_PASSWORD or ADMIN_PASSWORD.lower().startswith(("replace-", "change-this")):
    raise RuntimeError("Set a private ADMIN_PASSWORD in backend/.env")
if not SECRET_KEY or SECRET_KEY.lower().startswith(("replace-", "change-this")):
    raise RuntimeError("Set a private SECRET_KEY in backend/.env")
if "@" not in ADMIN_EMAIL or len(ADMIN_EMAIL) > 320:
    raise RuntimeError("ADMIN_EMAIL must be a valid administrator email")
TOKEN_TTL_HOURS = int(os.getenv("TOKEN_TTL_HOURS", "24"))
if not 1 <= TOKEN_TTL_HOURS <= 168:
    raise RuntimeError("TOKEN_TTL_HOURS must be between 1 and 168")

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").strip().lower()
if ENVIRONMENT not in {"development", "test", "production"}:
    raise RuntimeError("ENVIRONMENT must be development, test, or production")

LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").strip().upper()
if LOG_LEVEL not in {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"}:
    raise RuntimeError("LOG_LEVEL must be DEBUG, INFO, WARNING, ERROR, or CRITICAL")

DB_POOL_SIZE = int(os.getenv("DB_POOL_SIZE", "5"))
DB_MAX_OVERFLOW = int(os.getenv("DB_MAX_OVERFLOW", "5"))
if DB_POOL_SIZE < 1 or DB_MAX_OVERFLOW < 0:
    raise RuntimeError("DB_POOL_SIZE must be positive and DB_MAX_OVERFLOW cannot be negative")

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", BASE_DIR / "uploads"))
if not UPLOAD_DIR.is_absolute():
    UPLOAD_DIR = BASE_DIR / UPLOAD_DIR
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(15 * 1024 * 1024)))
if MAX_UPLOAD_BYTES < 1:
    raise RuntimeError("MAX_UPLOAD_BYTES must be positive")

R2_ACCOUNT_ID = os.getenv("R2_ACCOUNT_ID", "").strip()
R2_ACCESS_KEY_ID = os.getenv("R2_ACCESS_KEY_ID", "").strip()
R2_SECRET_ACCESS_KEY = os.getenv("R2_SECRET_ACCESS_KEY", "").strip()
R2_BUCKET_NAME = os.getenv("R2_BUCKET_NAME", "").strip()
R2_PUBLIC_BASE_URL = os.getenv("R2_PUBLIC_BASE_URL", "").strip().rstrip("/")

R2_CONFIGURED = bool(
    R2_ACCOUNT_ID
    and R2_ACCESS_KEY_ID
    and R2_SECRET_ACCESS_KEY
    and R2_BUCKET_NAME
)

# Vite may be opened through localhost, IPv4, or IPv6 loopback addresses.
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://[::1]:5173,"
    "http://localhost:5174,http://127.0.0.1:5174,http://[::1]:5174,"
    "http://localhost:5176,http://127.0.0.1:5176,http://[::1]:5176,"
    "http://localhost:4173,http://127.0.0.1:4173,http://[::1]:4173",
)
CORS_ORIGINS = [origin.strip().rstrip("/") for origin in CORS_ORIGINS.split(",") if origin.strip()]
if ENVIRONMENT == "production":
    if not CORS_ORIGINS:
        raise RuntimeError("Set at least one frontend origin in CORS_ORIGINS for production")
    if len(ADMIN_PASSWORD) < 12:
        raise RuntimeError("ADMIN_PASSWORD must be at least 12 characters in production")
    if len(SECRET_KEY) < 32:
        raise RuntimeError("SECRET_KEY must be at least 32 characters in production")
for origin in CORS_ORIGINS:
    parsed_origin = urlsplit(origin)
    if (
        parsed_origin.scheme not in {"http", "https"}
        or not parsed_origin.netloc
        or parsed_origin.path not in {"", "/"}
        or parsed_origin.query
        or parsed_origin.fragment
    ):
        raise RuntimeError(f"CORS_ORIGINS contains an invalid origin: {origin!r}")

# Optional Cloudflare Pages build hook — hit after admin changes to republish
# the static site with fresh content (scripts/sync-content.mjs runs at build).
BUILD_HOOK_URL = os.getenv("BUILD_HOOK_URL", "")
