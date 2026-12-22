from fastapi import APIRouter, Depends

from app.schemas.academic import EligibilityRequest

from app.services.eligibility_service import (
    EligibilityService,
    get_eligibility_service
)


router = APIRouter(
    prefix="/api/eligibility",
    tags=["Eligibility"]
)


@router.post("/check")
def check(
    data: EligibilityRequest,
    service: EligibilityService = Depends(
        get_eligibility_service
    )
):
    return service.check(
        data.opportunity_id,
        data.university_id,
        data.enrolment
    )
