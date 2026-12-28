import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import UniversityOfferDB
from models.schemas import UniversityOffer, UniversityOfferBase
from security import write_endpoint_limiter
from services.persistence import db_offer_to_schema, schema_to_db_offer

router = APIRouter(prefix="/api/offers", tags=["University Offers"])

MAX_STORED_OFFERS = 50


@router.get("", response_model=list[UniversityOffer])
def list_offers(db: Session = Depends(get_db)) -> list[UniversityOffer]:
    rows = db.query(UniversityOfferDB).order_by(UniversityOfferDB.created_at.asc()).all()
    return [db_offer_to_schema(r) for r in rows]


@router.post(
    "",
    response_model=UniversityOffer,
    status_code=201,
    dependencies=[Depends(write_endpoint_limiter.check)],
)
def create_offer(payload: UniversityOfferBase, db: Session = Depends(get_db)) -> UniversityOffer:
    if db.query(UniversityOfferDB).count() >= MAX_STORED_OFFERS:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum of {MAX_STORED_OFFERS} stored offers reached. Delete old offers first.",
        )
    offer_id = f"offer-{uuid.uuid4().hex[:8]}"
    row = schema_to_db_offer(offer_id, payload)
    db.add(row)
    db.commit()
    db.refresh(row)
    return db_offer_to_schema(row)


@router.delete(
    "/{offer_id}",
    status_code=204,
    dependencies=[Depends(write_endpoint_limiter.check)],
)
def delete_offer(offer_id: str, db: Session = Depends(get_db)) -> None:
    row = db.get(UniversityOfferDB, offer_id)
    if row is None:
        raise HTTPException(status_code=404, detail="Offer not found")
    db.delete(row)
    db.commit()
