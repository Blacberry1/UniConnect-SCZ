from typing import Annotated
from pydantic import BaseModel, Field, StringConstraints

from app.models.opportunity import (
    OpportunityKind,
    OpportunityStatus
)


RequiredText = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1)
]


class OpportunityInput(BaseModel):
    title: RequiredText = Field(max_length=150)
    company: RequiredText = Field(max_length=150)
    area: RequiredText = Field(max_length=100)
    description: RequiredText = Field(max_length=2000)
    kind: OpportunityKind
    min_average: float = Field(default=70, ge=0, le=100)
    min_semester: int = Field(default=0, ge=0, le=20)
    status: OpportunityStatus = OpportunityStatus.OPEN


class OpportunityResponse(OpportunityInput):
    id: int
    created_at: str
