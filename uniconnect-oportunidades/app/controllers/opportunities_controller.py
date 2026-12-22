from fastapi import APIRouter, Depends, Query, Response

from app.models.opportunity import OpportunityStatus

from app.schemas.opportunity import (
    OpportunityInput,
    OpportunityResponse
)

from app.repositories.sqlite_opportunity_repository import (
    SQLiteOpportunityRepository
)

from app.services.opportunity_service import OpportunityService


router = APIRouter(
    prefix="/api/opportunities",
    tags=["Opportunities"]
)


def get_service():
    return OpportunityService(
        SQLiteOpportunityRepository()
    )


@router.get("", response_model=list[OpportunityResponse])
def find_all(
    search: str | None = Query(default=None, max_length=100),
    status: OpportunityStatus | None = None,
    service: OpportunityService = Depends(get_service)
):
    return service.find_all(
        search,
        status.value if status else None
    )


@router.get(
    "/{opportunity_id}",
    response_model=OpportunityResponse
)
def find_by_id(
    opportunity_id: int,
    service: OpportunityService = Depends(get_service)
):
    return service.find_by_id(opportunity_id)


@router.post(
    "",
    response_model=OpportunityResponse,
    status_code=201
)
def create(
    data: OpportunityInput,
    service: OpportunityService = Depends(get_service)
):
    return service.create(data.model_dump(mode="json"))


@router.put(
    "/{opportunity_id}",
    response_model=OpportunityResponse
)
def update(
    opportunity_id: int,
    data: OpportunityInput,
    service: OpportunityService = Depends(get_service)
):
    return service.update(
        opportunity_id,
        data.model_dump(mode="json")
    )


@router.delete("/{opportunity_id}", status_code=204)
def delete(
    opportunity_id: int,
    service: OpportunityService = Depends(get_service)
):
    service.delete(opportunity_id)
    return Response(status_code=204)
