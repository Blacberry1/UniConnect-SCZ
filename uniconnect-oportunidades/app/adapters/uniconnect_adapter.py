import json
import os

from typing import Literal
from urllib.request import Request, urlopen
from urllib.error import URLError

from pydantic import BaseModel, Field

from app.schemas.academic import AcademicRecord


class AcademicSourceError(Exception):
    pass


class AcademicStudentNotFoundError(Exception):
    pass


class ProviderAvailability(BaseModel):
    university_id: str = Field(alias="universityId")
    status: Literal["AVAILABLE", "UNAVAILABLE"]
    count: int | None


class AcademicReport(BaseModel):
    source: Literal["database", "memory"]
    complete: bool
    records: list[AcademicRecord]
    providers: list[ProviderAvailability]


class UniConnectAdapter:

    def __init__(self):
        self.base_url = os.getenv(
            "UNICONNECT_BASE_URL",
            "http://127.0.0.1:3000"
        ).rstrip("/")

    def find_report(self):
        request = Request(
            f"{self.base_url}/api/universities/students/report",
            headers={"Accept": "application/json"}
        )

        try:
            with urlopen(request, timeout=8) as response:
                payload = json.load(response)

            return AcademicReport.model_validate(payload)

        except (
            URLError,
            TimeoutError,
            OSError,
            ValueError
        ) as exc:
            raise AcademicSourceError(
                "No se pudo consultar el reporte de UniConnect."
            ) from exc

    def find_all(self):
        report = self.find_report()

        if not any(
            provider.status == "AVAILABLE"
            for provider in report.providers
        ):
            raise AcademicSourceError(
                "Ninguna universidad esta disponible."
            )

        return report.records

    def find_student(self, university_id, enrolment):
        report = self.find_report()

        provider = next(
            (
                source for source in report.providers
                if source.university_id == university_id
            ),
            None
        )

        if provider is None or provider.status != "AVAILABLE":
            raise AcademicSourceError(
                f"Universidad {university_id} temporalmente no disponible."
            )

        code = enrolment.strip().casefold()

        if university_id == "A" and code.startswith("upsa-"):
            code = "ua-" + code[5:]

        matches = [
            student
            for student in report.records
            if student.university_id == university_id
            and student.enrolment.strip().casefold() == code
        ]

        if not matches:
            raise AcademicStudentNotFoundError(
                "Estudiante no encontrado en la universidad disponible."
            )

        if len(matches) > 1:
            raise AcademicSourceError(
                "UniConnect devolvio registros academicos duplicados."
            )

        return matches[0]
