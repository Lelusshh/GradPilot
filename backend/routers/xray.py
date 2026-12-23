from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from models.schemas import SampleLetterSummary, XRayAnalysisResult
from services.xray_service import xray_service

router = APIRouter(prefix="/api/xray", tags=["Award Letter X-Ray"])


@router.get("/samples", response_model=list[SampleLetterSummary])
def list_sample_letters() -> list[SampleLetterSummary]:
    """Returns built-in one-click sample financial aid award letters."""
    return xray_service.list_samples()


@router.post("/samples/{sample_id}", response_model=XRayAnalysisResult)
def analyze_sample_letter(sample_id: str) -> XRayAnalysisResult:
    """Dissects one of the built-in realistic sample award letters."""
    result = xray_service.analyze_sample(sample_id)
    if result is None:
        raise HTTPException(status_code=404, detail=f"Sample letter '{sample_id}' not found")
    return result


@router.post("/analyze", response_model=XRayAnalysisResult)
async def analyze_uploaded_letter(
    file: UploadFile = File(...),
    raw_text_hint: str = Form(default=""),
) -> XRayAnalysisResult:
    """
    Analyzes an uploaded award letter (image, PDF, or text) via Gemini Vision API,
    falling back to deterministic parsing when GEMINI_API_KEY is not configured.
    """
    file_bytes = await file.read()
    if len(file_bytes) > 12 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Uploaded file exceeds 12MB limit")

    return await xray_service.analyze_upload(
        file_bytes=file_bytes,
        filename=file.filename or "award_letter.png",
        content_type=file.content_type or "application/octet-stream",
        raw_text_hint=raw_text_hint,
    )
