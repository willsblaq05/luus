from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from pydantic import BaseModel

from ..auth import require_admin
from ..config import (
    MAX_UPLOAD_BYTES,
    R2_CONFIGURED,
    UPLOAD_DIR,
)
from ..storage import (
    ALLOWED_MIME_TYPES,
    object_key,
    presign_upload,
    upload_bytes,
)

router = APIRouter(tags=["uploads"])

ALLOWED_TYPES = ALLOWED_MIME_TYPES


class PresignedUploadRequest(BaseModel):
    content_type: str
    size_bytes: int


@router.post(
    "/api/admin/uploads/presign",
    dependencies=[Depends(require_admin)],
)
def create_presigned_upload(body: PresignedUploadRequest):
    if body.size_bytes < 1 or body.size_bytes > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File size must be between 1 byte and "
            f"{MAX_UPLOAD_BYTES // (1024 * 1024)} MB",
        )
    if not R2_CONFIGURED:
        raise HTTPException(
            status_code=503,
            detail="Cloudflare R2 is not configured",
        )
    return presign_upload(body.content_type)


@router.post(
    "/api/admin/uploads",
    dependencies=[Depends(require_admin)],
)
async def upload_image(file: UploadFile):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported type {file.content_type!r} — use "
            + ", ".join(sorted(t.split('/')[1] for t in ALLOWED_TYPES)),
        )
    data = await file.read()
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"File too large ({len(data) // (1024 * 1024)} MB, "
            f"max {MAX_UPLOAD_BYTES // (1024 * 1024)} MB)",
        )
    if R2_CONFIGURED:
        key = object_key(file.content_type)
        url = upload_bytes(key, data, file.content_type)
        return {"url": url, "key": key}
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    name = f"{uuid.uuid4().hex}{ALLOWED_TYPES[file.content_type]}"
    (Path(UPLOAD_DIR) / name).write_bytes(data)
    return {"url": f"/uploads/{name}"}
