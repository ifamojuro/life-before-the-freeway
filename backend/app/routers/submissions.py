"""Clip uploads: upload/record a clip → transcript + detected places (field capture submits via admin)."""
from __future__ import annotations

import re
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from ..config import UPLOAD_DIR
from ..db import get_db
from ..models import Upload
from ..schemas import DetectedPlace, UploadOut
from ..services.places import extract_places
from ..services.transcription import transcribe

router = APIRouter(prefix="/api/submissions", tags=["submissions"])

ALLOWED = {"video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/3gpp", "application/octet-stream"}
MAX_BYTES = 250 * 1024 * 1024


def _safe_name(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "-", name)[:80] or "clip"


@router.post("/upload", response_model=UploadOut, status_code=201)
async def upload_video(
    file: UploadFile = File(...),
    method: str = Form("uploaded"),
    duration_s: float | None = Form(None),
    db: Session = Depends(get_db),
):
    if file.content_type and file.content_type not in ALLOWED and not file.content_type.startswith("video/"):
        raise HTTPException(415, "Please upload a video file")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename or "clip.webm").suffix or ".webm"
    fname = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / fname
    size = 0
    with dest.open("wb") as out:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > MAX_BYTES:
                out.close()
                dest.unlink(missing_ok=True)
                raise HTTPException(413, "Video is larger than 250 MB")
            out.write(chunk)

    t = transcribe(dest)
    places = extract_places(db, t.text)
    up = Upload(
        filename=fname, original_name=_safe_name(file.filename or fname), video_url=f"/uploads/{fname}", size_bytes=size,
        duration_s=duration_s or t.duration_s, method=method if method in ("recorded", "uploaded") else "uploaded",
        transcript=t.text, segments=t.segments, flagged_terms=t.flagged_terms, detected_places=places,
    )
    db.add(up)
    db.commit()
    db.refresh(up)
    return UploadOut(
        upload_id=up.id, video_url=up.video_url, original_name=up.original_name, size_bytes=up.size_bytes,
        duration_s=up.duration_s, transcript=up.transcript, segments=up.segments, flagged_terms=up.flagged_terms,
        detected_places=[DetectedPlace(**p) for p in places],
    )


