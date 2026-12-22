from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.core.database import init_database

from app.controllers.opportunities_controller import router

from app.services.opportunity_service import (
    OpportunityNotFoundError
)

from app.repositories.opportunity_repository import (
    OpportunityInUseError
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_database()
    yield


app = FastAPI(
    title="UniConnect Oportunidades",
    description="Gestion de oportunidades y practicas profesionales",
    version="1.0.0",
    lifespan=lifespan
)


@app.exception_handler(OpportunityNotFoundError)
async def not_found_handler(
    request: Request,
    exc: OpportunityNotFoundError
):
    return JSONResponse(
        status_code=404,
        content={"detail": str(exc)}
    )


@app.exception_handler(OpportunityInUseError)
async def conflict_handler(
    request: Request,
    exc: OpportunityInUseError
):
    return JSONResponse(
        status_code=409,
        content={"detail": str(exc)}
    )


@app.get("/api/health", tags=["System"])
def health():
    return {
        "status": "ok",
        "service": "UniConnect Oportunidades"
    }


app.include_router(router)
