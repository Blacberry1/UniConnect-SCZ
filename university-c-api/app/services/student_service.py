from fastapi import HTTPException

from app.repositories.student_repository import (
    StudentRepository,
    RepositoryConflict
)

from app.schemas.student import StudentCreate, StudentUpdate


class StudentService:

    def __init__(self, repository: StudentRepository):
        self.repository = repository

    def find_all(self):
        return self.repository.find_all()

    def find_by_id(self, student_id):
        student = self.repository.find_by_id(student_id)

        if student is None:
            raise HTTPException(404, "Estudiante no encontrado")

        return student

    def find_by_document(self, document):
        return self.repository.find_by_document(document)

    def find_active(self):
        return self.repository.find_active()

    def validate_registration(self, code):
        student = self.repository.find_by_code(code)

        if student is None:
            raise HTTPException(404, "Registro no encontrado")

        return {
            "registration_code": student.registration_code,
            "record_state": student.record_state,
            "valid": student.record_state == "CURRENT"
        }

    def create(self, payload: StudentCreate):

        if self.repository.find_by_code(payload.registration_code):
            raise HTTPException(409, "Codigo de registro duplicado")

        try:
            return self.repository.create(payload.model_dump(mode="json"))
        except RepositoryConflict as error:
            raise HTTPException(409, str(error))

    def update(self, student_id, payload: StudentUpdate):

        student = self.find_by_id(student_id)

        data = payload.model_dump(
            exclude_unset=True,
            mode="json"
        )

        try:
            return self.repository.update(student, data)
        except RepositoryConflict as error:
            raise HTTPException(409, str(error))

    def delete(self, student_id):

        student = self.find_by_id(student_id)

        try:
            self.repository.delete(student)
        except RepositoryConflict as error:
            raise HTTPException(409, str(error))
