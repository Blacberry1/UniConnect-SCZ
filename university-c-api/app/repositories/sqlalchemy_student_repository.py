from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.student import Student
from app.repositories.student_repository import (
    StudentRepository,
    RepositoryConflict
)


class SqlAlchemyStudentRepository(StudentRepository):

    def __init__(self, db: Session):
        self.db = db

    def find_all(self):
        return list(self.db.scalars(
            select(Student).order_by(Student.id)
        ).all())

    def find_by_id(self, student_id):
        return self.db.get(Student, student_id)

    def find_by_document(self, document):
        return list(self.db.scalars(
            select(Student).where(Student.national_id == document)
        ).all())

    def find_by_code(self, code):
        return self.db.execute(
            select(Student).where(Student.registration_code == code)
        ).scalar_one_or_none()

    def find_active(self):
        return list(self.db.scalars(
            select(Student).where(Student.record_state == "CURRENT")
        ).all())

    def _commit(self):
        try:
            self.db.commit()
        except IntegrityError:
            self.db.rollback()
            raise RepositoryConflict("Conflicto de integridad de datos")

    def create(self, data):
        student = Student(**data)
        self.db.add(student)
        self._commit()
        self.db.refresh(student)
        return student

    def update(self, student, data):
        for field, value in data.items():
            setattr(student, field, value)

        self._commit()
        self.db.refresh(student)
        return student

    def delete(self, student):
        self.db.delete(student)
        self._commit()
