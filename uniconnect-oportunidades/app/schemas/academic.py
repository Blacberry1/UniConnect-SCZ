from typing import Literal
from pydantic import BaseModel, Field, AliasChoices


class AcademicRecord(BaseModel):
    university_id: str = Field(alias="universityId")
    enrolment: str
    full_name: str = Field(alias="fullname")
    program: str

    semester: int | None = None

    academic_year: int | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "AcademicYear",
            "academicYear",
            "academic_year"
        )
    )

    average: float = Field(ge=0, le=100)

    status: Literal[
        "ACTIVE",
        "INACTIVE",
        "GRADUATED"
    ]


class EligibilityRequest(BaseModel):
    opportunity_id: int = Field(gt=0)
    university_id: Literal["A", "B", "C"]
    enrolment: str = Field(min_length=1, max_length=80)
