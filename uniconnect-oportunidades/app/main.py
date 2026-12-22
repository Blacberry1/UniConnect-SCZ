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


from app.controllers.eligibility_controller import (
    router as eligibility_router
)

from app.adapters.uniconnect_adapter import (
    AcademicSourceError,
    AcademicStudentNotFoundError
)


@app.exception_handler(AcademicSourceError)
async def academic_source_handler(
    request: Request,
    exc: AcademicSourceError
):
    return JSONResponse(
        status_code=503,
        content={"detail": str(exc)}
    )


@app.exception_handler(AcademicStudentNotFoundError)
async def academic_student_handler(
    request: Request,
    exc: AcademicStudentNotFoundError
):
    return JSONResponse(
        status_code=404,
        content={"detail": str(exc)}
    )


app.include_router(eligibility_router)


from app.controllers.applications_controller import (
    router as applications_router
)

from app.services.application_service import (
    ApplicationNotFoundError,
    ApplicationEligibilityError
)

from app.repositories.application_repository import (
    ApplicationConflictError
)

from app.patterns.state.application_state import (
    InvalidStateTransitionError
)


@app.exception_handler(ApplicationNotFoundError)
async def application_not_found_handler(
    request: Request,
    exc: ApplicationNotFoundError
):
    return JSONResponse(
        status_code=404,
        content={"detail": str(exc)}
    )


@app.exception_handler(ApplicationEligibilityError)
async def application_eligibility_handler(
    request: Request,
    exc: ApplicationEligibilityError
):
    return JSONResponse(
        status_code=422,
        content={
            "detail": str(exc),
            "reasons": exc.reasons
        }
    )


@app.exception_handler(ApplicationConflictError)
async def application_conflict_handler(
    request: Request,
    exc: ApplicationConflictError
):
    return JSONResponse(
        status_code=409,
        content={"detail": str(exc)}
    )


@app.exception_handler(InvalidStateTransitionError)
async def state_transition_handler(
    request: Request,
    exc: InvalidStateTransitionError
):
    return JSONResponse(
        status_code=409,
        content={"detail": str(exc)}
    )


app.include_router(applications_router)


from pathlib import Path

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse


WEB_DIR = Path(__file__).resolve().parents[1] / "web"

app.mount(
    "/assets",
    StaticFiles(directory=WEB_DIR),
    name="assets"
)


@app.get("/", include_in_schema=False)
def frontend():
    return FileResponse(WEB_DIR / "index.html")
