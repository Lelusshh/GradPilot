from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from models.schemas import SampleLetterSummary, XRayAnalysisResult
from security import xray_upload_limiter
from services.xray_service import xray_service

router = APIRouter(prefix="/api/xray", tags=["Award Letter X-Ray"])

MAX_UPLOAD_BYTES = 12 * 1024 * 1024  # 12 MB
CHUNK_SIZE = 64 * 1024
ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".pdf", ".txt"}


def _validate_file_signature(ext: str, data: bytes) -> bool:
    if not data:
        return False
    if ext == ".png":
        return data.startswith(b"\x89PNG\r\n\x1a\n")
    if ext in {".jpg", ".jpeg"}:
        return data.startswith(b"\xff\xd8\xff")
    if ext == ".webp":
        return data.startswith(b"RIFF") and data[8:12] == b"WEBP"
    if ext == ".pdf":
        return data.startswith(b"%PDF-")
    if ext == ".txt":
        return b"\x00" not in data[:1024]
    return False


@router.get("/samples", response_model=list[SampleLetterSummary])
def list_sample_letters() -> list[SampleLetterSummary]:
    """Returns built-in one-click sample financial aid award letters."""
    return xray_service.list_samples()


@router.post("/samples/{sample_id}", response_model=XRayAnalysisResult)
def analyze_sample_letter(sample_id: str) -> XRayAnalysisResult:
    """Dissects one of the built-in realistic sample award letters."""
    result = xray_service.analyze_sample(sample_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Sample letter not found")
    return result


@router.post(
    "/analyze",
    response_model=XRayAnalysisResult,
    dependencies=[Depends(xray_upload_limiter.check)],
)
async def analyze_uploaded_letter(
    file: UploadFile = File(...),
    raw_text_hint: str = Form(default="", max_length=4000),
) -> XRayAnalysisResult:
    """
    Analyzes an uploaded award letter (image, PDF, or text) via Gemini Vision API,
    falling back to deterministic parsing when GEMINI_API_KEY is not configured.
    """
    filename = Path(file.filename or "award_letter.png").name
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type. Allowed: PNG, JPG, WEBP, PDF, TXT.",
        )

    # Stream in chunks so oversized payloads are rejected before exhausting RAM
    chunks: list[bytes] = []
    total_size = 0
    while True:
        chunk = await file.read(CHUNK_SIZE)
        if not chunk:
            break
        total_size += len(chunk)
        if total_size > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="Uploaded file exceeds 12MB limit")
        chunks.append(chunk)

    file_bytes = b"".join(chunks)
    if not _validate_file_signature(ext, file_bytes):
        raise HTTPException(
            status_code=400,
            detail="File contents do not match the declared file extension.",
        )

    return await xray_service.analyze_upload(
        file_bytes=file_bytes,
        filename=filename,
        content_type=file.content_type or "application/octet-stream",
        raw_text_hint=raw_text_hint,
    )
