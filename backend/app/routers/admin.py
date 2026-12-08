from fastapi import APIRouter, Depends
from pydantic import BaseModel

from ..auth import require_admin
from ..config import BUILD_HOOK_URL

router = APIRouter(tags=["admin"])


class PublishResult(BaseModel):
    triggered: bool
    detail: str


@router.post(
    "/api/admin/publish",
    response_model=PublishResult,
    dependencies=[Depends(require_admin)],
)
def publish():
    """Ping the static site's build hook so admin edits go live.

    The site rebuilds via scripts/sync-content.mjs, which pulls fresh
    content from this API. No hook configured → no-op (manual rebuild).
    """
    if not BUILD_HOOK_URL:
        return PublishResult(
            triggered=False,
            detail="BUILD_HOOK_URL not configured — rebuild the site manually",
        )
    import httpx

    try:
        resp = httpx.post(BUILD_HOOK_URL, timeout=10)
        resp.raise_for_status()
    except httpx.HTTPError as exc:
        return PublishResult(triggered=False, detail=f"Hook failed: {exc}")
    return PublishResult(triggered=True, detail="Site rebuild started")
