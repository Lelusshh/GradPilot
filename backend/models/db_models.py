from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class StudentProfileDB(Base):
    __tablename__ = "student_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default="default-student")
    name: Mapped[str] = mapped_column(String(120), default="Maya Chen")
    high_school: Mapped[str] = mapped_column(String(160), default="Westview STEM Academy")
    graduation_year: Mapped[int] = mapped_column(Integer, default=2026)
    intended_major: Mapped[str] = mapped_column(String(100), default="Computer Science")
    gpa: Mapped[float] = mapped_column(Float, default=3.92)
    sai_efc: Mapped[float] = mapped_column(Float, default=11500.0)
    family_annual_contribution: Mapped[float] = mapped_column(Float, default=9000.0)
    external_scholarships_annual: Mapped[float] = mapped_column(Float, default=2500.0)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc)
    )


class UniversityOfferDB(Base):
    __tablename__ = "university_offers"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), nullable=False)
    short_name: Mapped[str] = mapped_column(String(64), nullable=False)
    location: Mapped[str] = mapped_column(String(120), default="United States")
    category: Mapped[str] = mapped_column(String(32), default="private_us")
    is_international: Mapped[bool] = mapped_column(Boolean, default=False)
    currency_code: Mapped[str] = mapped_column(String(8), default="USD")

    annual_tuition: Mapped[float] = mapped_column(Float, default=0.0)
    annual_fees: Mapped[float] = mapped_column(Float, default=0.0)
    annual_housing_dorm: Mapped[float] = mapped_column(Float, default=0.0)
    annual_housing_shared: Mapped[float] = mapped_column(Float, default=0.0)
    annual_housing_family: Mapped[float] = mapped_column(Float, default=0.0)
    annual_books_misc: Mapped[float] = mapped_column(Float, default=1400.0)

    merit_scholarship: Mapped[float] = mapped_column(Float, default=0.0)
    need_grant: Mapped[float] = mapped_column(Float, default=0.0)
    work_study_award: Mapped[float] = mapped_column(Float, default=0.0)

    subsidized_loan: Mapped[float] = mapped_column(Float, default=0.0)
    unsubsidized_loan: Mapped[float] = mapped_column(Float, default=0.0)
    parent_plus_loan: Mapped[float] = mapped_column(Float, default=0.0)
    default_loan_apr: Mapped[float] = mapped_column(Float, default=6.5)

    visa_fees_total: Mapped[float] = mapped_column(Float, default=0.0)
    intl_health_insurance_annual: Mapped[float] = mapped_column(Float, default=0.0)
    flights_annual: Mapped[float] = mapped_column(Float, default=0.0)
    tuition_inflation_pct: Mapped[float] = mapped_column(Float, default=4.5)
    currency_buffer_pct: Mapped[float] = mapped_column(Float, default=0.0)

    salary_premium_multiplier: Mapped[float] = mapped_column(Float, default=1.0)
    source: Mapped[str] = mapped_column(String(32), default="demo")
    notes: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
