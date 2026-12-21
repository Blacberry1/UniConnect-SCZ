from fastapi import FastAPI

from app.controllers.students_controller import router

app = FastAPI(
    title="Universidad C API",
    description="Proveedor academico de UniConnect SCZ",
    version="1.0.0"
)

app.include_router(router, prefix="/api")


@app.get("/api/health")
def health():
    return {
        "university": "C",
        "status": "running"
    }
