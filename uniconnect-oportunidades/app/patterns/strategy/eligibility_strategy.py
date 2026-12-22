from abc import ABC, abstractmethod
from math import ceil

from app.schemas.academic import AcademicRecord


class EligibilityStrategy(ABC):

    @abstractmethod
    def evaluate(
        self,
        opportunity: dict,
        student: AcademicRecord
    ) -> list[str]:
        pass

    def common_requirements(self, opportunity, student):
        reasons = []

        if opportunity["status"] != "OPEN":
            reasons.append(
                "La oportunidad no esta disponible."
            )

        if student.average < opportunity["min_average"]:
            reasons.append(
                "No cumple el promedio minimo requerido."
            )

        minimum = opportunity["min_semester"]

        if minimum > 0:
            if student.semester is not None:
                if student.semester < minimum:
                    reasons.append(
                        "No cumple el semestre minimo requerido."
                    )

            elif student.academic_year is not None:
                required_year = ceil(minimum / 2)

                if student.academic_year < required_year:
                    reasons.append(
                        "No cumple el anio academico requerido."
                    )

            else:
                reasons.append(
                    "No dispone de informacion de avance academico."
                )

        return reasons


class PracticeEligibilityStrategy(EligibilityStrategy):

    def evaluate(self, opportunity, student):
        reasons = self.common_requirements(
            opportunity,
            student
        )

        if student.status != "ACTIVE":
            reasons.append(
                "Las practicas requieren un estudiante activo."
            )

        return reasons


class JobEligibilityStrategy(EligibilityStrategy):

    def evaluate(self, opportunity, student):
        reasons = self.common_requirements(
            opportunity,
            student
        )

        if student.status not in ("ACTIVE", "GRADUATED"):
            reasons.append(
                "La oferta requiere estado activo o graduado."
            )

        return reasons


STRATEGIES = {
    "PRACTICE": PracticeEligibilityStrategy(),
    "JOB": JobEligibilityStrategy()
}


def select_strategy(kind):
    return STRATEGIES[kind]
