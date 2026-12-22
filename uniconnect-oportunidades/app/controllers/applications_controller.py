from fastapi import APIRouter, Depends

from app.models.application import ApplicationStatus

from app.schemas.application import (
    ApplicationCreate,
    ApplicationTransition,
    ApplicationResponse
)

from app.services.application_service import (
    ApplicationService,
    get_application_service
)


router = APIRouter(
    prefix="/api/applications",
    tags=["Applications"]
)


@router.get("", response_model=list[ApplicationResponse])
def find_all(
    status: ApplicationStatus | None = None,
    service: ApplicationService = Depends(
        get_application_service
    )
):
    return service.find_all(
        status.value if status else None
    )


@router.get(
    "/{application_id}",
    response_model=ApplicationResponse
)
def find_by_id(
    application_id: int,
    service: ApplicationService = Depends(
        get_application_service
    )
):
    return service.find_by_id(application_id)


@router.post(
    "",
    response_model=ApplicationResponse,
    status_code=201
)
def create(
    data: ApplicationCreate,
    service: ApplicationService = Depends(
        get_application_service
    )
):
    return service.create(
        data.opportunity_id,
        data.university_id,
        data.enrolment
    )


@router.patch(
    "/{application_id}/status",
    response_model=ApplicationResponse
)
def transition(
    application_id: int,
    data: ApplicationTransition,
    service: ApplicationService = Depends(
        get_application_service
    )
):
    return service.transition(
        application_id,
        data.action
    )
