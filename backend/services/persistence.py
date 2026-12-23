from sqlalchemy.orm import Session

from models.db_models import StudentProfileDB, UniversityOfferDB
from models.schemas import HiddenCostConfig, StudentProfile, UniversityOffer, UniversityOfferBase
from services.demo_data import DEMO_OFFERS, DEMO_STUDENT_PROFILE


def db_offer_to_schema(row: UniversityOfferDB) -> UniversityOffer:
    return UniversityOffer(
        id=row.id,
        name=row.name,
        short_name=row.short_name,
        location=row.location,
        category=row.category,  # type: ignore[arg-type]
        is_international=row.is_international,
        currency_code=row.currency_code,
        annual_tuition=row.annual_tuition,
        annual_fees=row.annual_fees,
        annual_housing_dorm=row.annual_housing_dorm,
        annual_housing_shared=row.annual_housing_shared,
        annual_housing_family=row.annual_housing_family,
        annual_books_misc=row.annual_books_misc,
        merit_scholarship=row.merit_scholarship,
        need_grant=row.need_grant,
        work_study_award=row.work_study_award,
        subsidized_loan=row.subsidized_loan,
        unsubsidized_loan=row.unsubsidized_loan,
        parent_plus_loan=row.parent_plus_loan,
        default_loan_apr=row.default_loan_apr,
        hidden_costs=HiddenCostConfig(
            visa_fees_total=row.visa_fees_total,
            intl_health_insurance_annual=row.intl_health_insurance_annual,
            flights_annual=row.flights_annual,
            tuition_inflation_pct=row.tuition_inflation_pct,
            currency_buffer_pct=row.currency_buffer_pct,
        ),
        salary_premium_multiplier=row.salary_premium_multiplier,
        source=row.source,
        notes=row.notes,
    )


def schema_to_db_offer(offer_id: str, payload: UniversityOfferBase) -> UniversityOfferDB:
    return UniversityOfferDB(
        id=offer_id,
        name=payload.name,
        short_name=payload.short_name,
        location=payload.location,
        category=payload.category,
        is_international=payload.is_international,
        currency_code=payload.currency_code,
        annual_tuition=payload.annual_tuition,
        annual_fees=payload.annual_fees,
        annual_housing_dorm=payload.annual_housing_dorm,
        annual_housing_shared=payload.annual_housing_shared,
        annual_housing_family=payload.annual_housing_family,
        annual_books_misc=payload.annual_books_misc,
        merit_scholarship=payload.merit_scholarship,
        need_grant=payload.need_grant,
        work_study_award=payload.work_study_award,
        subsidized_loan=payload.subsidized_loan,
        unsubsidized_loan=payload.unsubsidized_loan,
        parent_plus_loan=payload.parent_plus_loan,
        default_loan_apr=payload.default_loan_apr,
        visa_fees_total=payload.hidden_costs.visa_fees_total,
        intl_health_insurance_annual=payload.hidden_costs.intl_health_insurance_annual,
        flights_annual=payload.hidden_costs.flights_annual,
        tuition_inflation_pct=payload.hidden_costs.tuition_inflation_pct,
        currency_buffer_pct=payload.hidden_costs.currency_buffer_pct,
        salary_premium_multiplier=payload.salary_premium_multiplier,
        source=payload.source,
        notes=payload.notes,
    )


def seed_demo_data_if_empty(db: Session, force_reset: bool = False) -> tuple[StudentProfile, list[UniversityOffer]]:
    if force_reset:
        db.query(UniversityOfferDB).delete()
        db.query(StudentProfileDB).delete()
        db.commit()

    profile_row = db.get(StudentProfileDB, DEMO_STUDENT_PROFILE.id)
    if profile_row is None:
        profile_row = StudentProfileDB(**DEMO_STUDENT_PROFILE.model_dump())
        db.add(profile_row)

    existing_offers = db.query(UniversityOfferDB).all()
    if not existing_offers:
        for demo_offer in DEMO_OFFERS:
            db.add(schema_to_db_offer(demo_offer.id, demo_offer))
        db.commit()
        existing_offers = db.query(UniversityOfferDB).all()
    else:
        db.commit()

    profile = StudentProfile.model_validate(profile_row)
    offers = [db_offer_to_schema(o) for o in existing_offers]
    return profile, offers
