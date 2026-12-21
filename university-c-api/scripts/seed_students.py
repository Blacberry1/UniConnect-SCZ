from app.core.database import SessionLocal
from app.data.students import STUDENTS
from app.repositories.sqlalchemy_student_repository import SqlAlchemyStudentRepository


with SessionLocal() as db:

    repository = SqlAlchemyStudentRepository(db)
    inserted = 0

    for data in STUDENTS:
        if repository.find_by_code(data["registration_code"]) is None:
            repository.create(data)
            inserted += 1

    print("Estudiantes insertados:", inserted)
    print("Total de estudiantes:", len(repository.find_all()))
