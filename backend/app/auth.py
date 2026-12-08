"""Administrator authentication using signed JWT sessions."""

from datetime import datetime, timedelta, timezone
from hashlib import pbkdf2_hmac, sha256
import base64
import secrets
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlmodel import Session

from .config import (
    ADMIN_EMAIL,
    ENVIRONMENT,
    SECRET_KEY,
    TOKEN_TTL_HOURS,
)
from .db import get_session
from .models import AdminUser

bearer = HTTPBearer(auto_error=False)

SESSION_COOKIE = "luus_admin_session"
CSRF_COOKIE = "luus_admin_csrf"
PBKDF2_ITERATIONS = 600_000


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = pbkdf2_hmac("sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS)
    salt_b64 = base64.urlsafe_b64encode(salt).decode("ascii").rstrip("=")
    digest_b64 = base64.urlsafe_b64encode(digest).decode("ascii").rstrip("=")
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt_b64}${digest_b64}"


def verify_password(password: str, password_hash: str) -> bool:
    try:
        algorithm, iterations_text, salt_b64, digest_b64 = password_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        iterations = int(iterations_text)
        salt = base64.urlsafe_b64decode(salt_b64 + "=" * (-len(salt_b64) % 4))
        expected = base64.urlsafe_b64decode(digest_b64 + "=" * (-len(digest_b64) % 4))
        actual = pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
        return secrets.compare_digest(actual, expected)
    except (TypeError, ValueError):
        return False


def create_token(admin_id: UUID, csrf_token: str) -> str:
    payload = {
        "sub": "admin",
        "admin_id": str(admin_id),
        "csrf_hash": sha256(csrf_token.encode("utf-8")).hexdigest(),
        "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_TTL_HOURS),
        "iat": datetime.now(timezone.utc),
        "jti": secrets.token_urlsafe(24),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


def decode_token(token: str) -> dict[str, object]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    if payload.get("sub") != "admin":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not admin")
    return payload


def require_admin(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer),
    session: Session = Depends(get_session),
) -> AdminUser:
    cookie_token = request.cookies.get(SESSION_COOKIE)
    if cookie_token:
        payload = decode_token(cookie_token)
        if request.method.upper() not in {"GET", "HEAD", "OPTIONS"}:
            csrf_token = request.headers.get("X-CSRF-Token", "")
            expected_hash = payload.get("csrf_hash")
            if (
                not csrf_token
                or expected_hash != sha256(csrf_token.encode("utf-8")).hexdigest()
            ):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="CSRF validation failed",
                )
        admin_id = payload.get("admin_id")
    elif credentials is not None:
        payload = decode_token(credentials.credentials)
        admin_id = payload.get("admin_id")
    else:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing administrator session",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        parsed_id = UUID(str(admin_id))
    except (TypeError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid administrator session",
        ) from exc
    admin = session.get(AdminUser, parsed_id)
    if not admin or not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Administrator account is inactive",
        )
    return admin


def cookie_settings(max_age: int) -> dict[str, object]:
    production = ENVIRONMENT == "production"
    return {
        "httponly": True,
        "secure": production,
        "samesite": "none" if production else "lax",
        "max_age": max_age,
        "path": "/",
    }
