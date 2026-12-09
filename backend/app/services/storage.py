import uuid

import httpx

from app.core.config import settings

VEHICLE_BUCKET = "vehicle-images"
ALLOWED_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
MAX_BYTES = 3 * 1024 * 1024


class StorageError(Exception):
    pass


def is_configured() -> bool:
    return bool(settings.supabase_url and settings.supabase_service_role_key)


def upload_vehicle_image(content: bytes, content_type: str, owner_id: uuid.UUID) -> str:
    """Uploads to the public vehicle-images bucket and returns the public URL."""
    if not is_configured():
        raise StorageError("Image storage is not configured")
    ext = ALLOWED_TYPES[content_type]
    path = f"{owner_id}/{uuid.uuid4().hex}.{ext}"
    base = settings.supabase_url.rstrip("/")
    try:
        res = httpx.post(
            f"{base}/storage/v1/object/{VEHICLE_BUCKET}/{path}",
            content=content,
            headers={
                "Authorization": f"Bearer {settings.supabase_service_role_key}",
                "apikey": settings.supabase_service_role_key,
                "Content-Type": content_type,
                "Cache-Control": "max-age=31536000",
                "x-upsert": "false",
            },
            timeout=20,
        )
        res.raise_for_status()
    except httpx.HTTPError as exc:
        raise StorageError("Upload failed") from exc
    return f"{base}/storage/v1/object/public/{VEHICLE_BUCKET}/{path}"
