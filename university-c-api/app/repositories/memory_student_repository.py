from app.data.students import STUDENTS
from app.models.student import Student
from app.repositories.student_repository import (
    StudentRepository,
    RepositoryConflict
)


class MemoryStudentRepository(StudentRepository):

    def __init__(self):
        self.students = {
            index: Student(id=index, **data)
            for index, data in enumerate(STUDENTS, start=1)
        }

        self.next_id = len(self.students) + 1

    def find_all(self):
        return list(self.students.values())

    def find_by_id(self, student_id):
        return self.students.get(student_id)

    def find_by_document(self, document):
        return [
            student for student in self.students.values()
            if student.national_id.casefold() == document.casefold()
        ]

    def find_by_code(self, code):
        return next(
            (
                student for student in self.students.values()
                if student.registration_code.casefold() == code.casefold()
            ),
            None
        )

    def find_active(self):
        return [
            student for student in self.students.values()
            if student.record_state == "CURRENT"
        ]

    def create(self, data):
        if self.find_by_code(data["registration_code"]):
            raise RepositoryConflict("Codigo duplicado")

        student = Student(id=self.next_id, **data)

        self.students[self.next_id] = student
        self.next_id += 1

        return student

    def update(self, student, data):
        if "registration_code" in data:
            existing = self.find_by_code(data["registration_code"])

            if existing and existing.id != student.id:
                raise RepositoryConflict("Codigo duplicado")

        for field, value in data.items():
            setattr(student, field, value)

        return student

    def delete(self, student):
        self.students.pop(student.id, None)
