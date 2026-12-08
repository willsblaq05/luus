import uuid
from pathlib import Path

import boto3
from botocore.client import Config
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException

from .config import (
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_BUCKET_NAME,
    R2_CONFIGURED,
    R2_PUBLIC_BASE_URL,
    R2_SECRET_ACCESS_KEY,
)

ALLOWED_MIME_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "image/gif": ".gif",
}


def r2_client():
    if not R2_CONFIGURED:
        raise HTTPException(
            status_code=503,
            detail="Cloudflare R2 is not configured",
        )
    return boto3.client(
        "s3",
        endpoint_url=f"https://{R2_ACCOUNT_ID}.r2.cloudflarestorage.com",
        aws_access_key_id=R2_ACCESS_KEY_ID,
        aws_secret_access_key=R2_SECRET_ACCESS_KEY,
        region_name="auto",
        config=Config(signature_version="s3v4"),
    )


def object_key(content_type: str) -> str:
    if content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported type {content_type!r}",
        )
    return f"projects/{uuid.uuid4().hex}{ALLOWED_MIME_TYPES[content_type]}"


def public_url(key: str) -> str:
    if R2_PUBLIC_BASE_URL:
        return f"{R2_PUBLIC_BASE_URL}/{key}"
    return f"https://{R2_BUCKET_NAME}.{R2_ACCOUNT_ID}.r2.cloudflarestorage.com/{key}"


def presign_upload(content_type: str) -> dict[str, str]:
    client = r2_client()
    key = object_key(content_type)
    try:
        url = client.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": R2_BUCKET_NAME,
                "Key": key,
                "ContentType": content_type,
            },
            ExpiresIn=900,
            HttpMethod="PUT",
        )
    except (BotoCoreError, ClientError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not create R2 upload URL",
        ) from exc
    return {
        "url": url,
        "key": key,
        "public_url": public_url(key),
    }


def upload_bytes(key: str, data: bytes, content_type: str) -> str:
    client = r2_client()
    try:
        client.put_object(
            Bucket=R2_BUCKET_NAME,
            Key=key,
            Body=data,
            ContentType=content_type,
        )
    except (BotoCoreError, ClientError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not upload image to R2",
        ) from exc
    return public_url(key)


def delete_object(key: str) -> None:
    client = r2_client()
    try:
        client.delete_object(Bucket=R2_BUCKET_NAME, Key=key)
    except (BotoCoreError, ClientError) as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not delete image from R2",
        ) from exc
