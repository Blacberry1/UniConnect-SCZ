import json
import os

from urllib.request import Request, urlopen
from urllib.error import URLError

from pydantic import TypeAdapter, ValidationError

from app.schemas.academic import AcademicRecord


class AcademicSourceError(Exception):
    pass


class AcademicStudentNotFoundError(Exception):
    pass


class UniConnectAdapter:

    def __init__(self):
        self.base_url = os.getenv(
            "UNICONNECT_BASE_URL",
            "http://127.0.0.1:3000"
        ).rstrip("/")

    def find_all(self):
        request = Request(
            f"{self.base_url}/api/universities/students",
            headers={"Accept": "application/json"}
        )

        try:
            with urlopen(request, timeout=8) as response:
                payload = json.load(response)

            return TypeAdapter(
                list[AcademicRecord]
            ).validate_python(payload)

        except (
            URLError,
            TimeoutError,
            OSError,
            ValueError,
            ValidationError
        ) as exc:
            raise AcademicSourceError(
                "No se pudo obtener informacion academica de UniConnect."
            ) from exc

    def find_student(self, university_id, enrolment):
        code = enrolment.strip().casefold()

        matches = [
            student
            for student in self.find_all()
            if student.university_id == university_id
            and student.enrolment.strip().casefold() == code
        ]

        if not matches:
            raise AcademicStudentNotFoundError(
                "Estudiante no encontrado en UniConnect."
            )

        if len(matches) > 1:
            raise AcademicSourceError(
                "UniConnect devolvio registros academicos duplicados."
            )

        return matches[0]
