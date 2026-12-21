from enum import Enum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator


class RecordState(str, Enum):
    CURRENT = "CURRENT"
    NOT_CURRENT = "NOT_CURRENT"
    DEGREE_AWARDED = "DEGREE_AWARDED"


Code = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
Degree = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
StudyYear = Annotated[int, Field(ge=1)]
Average = Annotated[float, Field(ge=0, le=100, allow_inf_nan=False)]


class StudentCreate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    registration_code: Code
    national_id: Code
    given_names: Name
    family_names: Name
    degree_name: Degree
    year_of_study: StudyYear
    grade_average: Average
    record_state: RecordState = RecordState.CURRENT


class StudentUpdate(BaseModel):

    model_config = ConfigDict(extra="forbid")

    registration_code: Code | None = None
    national_id: Code | None = None
    given_names: Name | None = None
    family_names: Name | None = None
    degree_name: Degree | None = None
    year_of_study: StudyYear | None = None
    grade_average: Average | None = None
    record_state: RecordState | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("Debe actualizar al menos un campo")

        if any(
            getattr(self, field) is None
            for field in self.model_fields_set
        ):
            raise ValueError("No se permiten campos nulos")

        return self


class StudentRead(StudentCreate):

    model_config = ConfigDict(from_attributes=True)

    id: int
