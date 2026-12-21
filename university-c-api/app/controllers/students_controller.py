from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.repositories.sqlalchemy_student_repository import SqlAlchemyStudentRepository
from app.repositories.memory_student_repository import MemoryStudentRepository
from app.services.student_service import StudentService
from app.schemas.student import StudentCreate, StudentUpdate, StudentRead


router = APIRouter(prefix="/students", tags=["Students"])


def get_student_service(db: Session = Depends(get_db)):
    return StudentService(SqlAlchemyStudentRepository(db))


def get_memory_service():
    return StudentService(MemoryStudentRepository())


@router.get("", response_model=list[StudentRead])
def find_all(service: StudentService = Depends(get_student_service)):
    return service.find_all()


@router.get("/demo/memory", response_model=list[StudentRead])
def find_memory(service: StudentService = Depends(get_memory_service)):
    return service.find_all()


@router.get("/active", response_model=list[StudentRead])
def find_active(service: StudentService = Depends(get_student_service)):
    return service.find_active()


@router.get("/document/{document}", response_model=list[StudentRead])
def find_by_document(
    document: str,
    service: StudentService = Depends(get_student_service)
):
    return service.find_by_document(document)


@router.get("/validate/{code}")
def validate(
    code: str,
    service: StudentService = Depends(get_student_service)
):
    return service.validate_registration(code)


@router.get("/{student_id}", response_model=StudentRead)
def find_by_id(
    student_id: int,
    service: StudentService = Depends(get_student_service)
):
    return service.find_by_id(student_id)


@router.post("", response_model=StudentRead, status_code=201)
def create(
    payload: StudentCreate,
    service: StudentService = Depends(get_student_service)
):
    return service.create(payload)


@router.patch("/{student_id}", response_model=StudentRead)
def update(
    student_id: int,
    payload: StudentUpdate,
    service: StudentService = Depends(get_student_service)
):
    return service.update(student_id, payload)


@router.delete("/{student_id}", status_code=204)
def delete(
    student_id: int,
    service: StudentService = Depends(get_student_service)
):
    service.delete(student_id)
    return Response(status_code=204)
