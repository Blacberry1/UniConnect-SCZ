from sqlalchemy import (
    Integer,
    String,
    Unicode,
    Float,
    CheckConstraint,
    UniqueConstraint,
    Index
)

from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Student(Base):

    __tablename__ = "students"

    __table_args__ = (
        UniqueConstraint(
            "registration_code",
            name="uq_students_registration_code"
        ),
        Index("ix_students_national_id", "national_id"),
        CheckConstraint(
            "year_of_study >= 1",
            name="chk_students_year"
        ),
        CheckConstraint(
            "grade_average >= 0 AND grade_average <= 100",
            name="chk_students_average"
        ),
        CheckConstraint(
            "record_state IN ('CURRENT', 'NOT_CURRENT', 'DEGREE_AWARDED')",
            name="chk_students_state"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    registration_code: Mapped[str] = mapped_column(String(30))

    national_id: Mapped[str] = mapped_column(String(30))

    given_names: Mapped[str] = mapped_column(Unicode(100))

    family_names: Mapped[str] = mapped_column(Unicode(100))

    degree_name: Mapped[str] = mapped_column(Unicode(150))

    year_of_study: Mapped[int] = mapped_column(Integer)

    grade_average: Mapped[float] = mapped_column(Float)

    record_state: Mapped[str] = mapped_column(
        String(30),
        default="CURRENT"
    )
