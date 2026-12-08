from time import monotonic

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
from sqlmodel import Session, select

from ..auth import (
    CSRF_COOKIE,
    SESSION_COOKIE,
    cookie_settings,
    create_token,
    verify_password,
    require_admin,
)
from ..config import ADMIN_EMAIL, TOKEN_TTL_HOURS
from ..db import get_session
from ..models import AdminUser

router = APIRouter(prefix="/api/auth", tags=["auth"])


class TokenRequest(BaseModel):
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


login_attempts: dict[str, list[float]] = {}


def is_login_limited(client_key: str) -> bool:
    now = monotonic()
    attempts = [timestamp for timestamp in login_attempts.get(client_key, []) if now - timestamp < 900]
    login_attempts[client_key] = attempts
    if len(attempts) >= 5:
        return True
    attempts.append(now)
    return False


@router.post("/token", response_model=TokenResponse)
def login(
    body: TokenRequest,
    request: Request,
    response: Response,
    session: Session = Depends(get_session),
):
    client_key = request.client.host if request.client else "unknown"
    if is_login_limited(client_key):
        raise HTTPException(
            status_code=429,
            detail="Too many login attempts. Try again later.",
        )

    admin = session.exec(
        select(AdminUser).where(AdminUser.email == ADMIN_EMAIL)
    ).first()
    if (
        not admin
        or not admin.is_active
        or not verify_password(body.password, admin.password_hash)
    ):
        raise HTTPException(status_code=401, detail="Incorrect password")

    import secrets

    csrf_token = secrets.token_urlsafe(32)
    access_token = create_token(admin.id, csrf_token)
    max_age = TOKEN_TTL_HOURS * 60 * 60
    settings = cookie_settings(max_age)

    response.set_cookie(SESSION_COOKIE, access_token, **settings)
    response.set_cookie(
        CSRF_COOKIE,
        csrf_token,
        httponly=False,
        secure=settings["secure"],
        samesite=settings["samesite"],
        max_age=max_age,
        path="/",
    )
    login_attempts.pop(client_key, None)
    return TokenResponse(access_token=access_token, token_type="bearer")


@router.post("/logout")
def logout(response: Response):
    for name in (SESSION_COOKIE, CSRF_COOKIE):
        response.delete_cookie(name, path="/")
    return {"status": "logged_out"}


@router.get("/session")
def session_status(admin: AdminUser = Depends(require_admin)):
    return {"authenticated": True, "email": admin.email}
