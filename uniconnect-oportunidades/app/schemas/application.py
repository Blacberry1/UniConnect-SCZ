from pydantic import BaseModel

from app.schemas.academic import EligibilityRequest

from app.models.application import (
    ApplicationStatus,
    ApplicationAction
)


class ApplicationCreate(EligibilityRequest):
    pass


class ApplicationTransition(BaseModel):
    action: ApplicationAction


class ApplicationResponse(BaseModel):
    id: int
    opportunity_id: int
    opportunity_title: str
    company: str
    university_id: str
    enrolment: str
    student_name: str
    status: ApplicationStatus
    created_at: str
