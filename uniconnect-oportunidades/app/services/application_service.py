from app.repositories.application_repository import (
    ApplicationRepository
)

from app.repositories.sqlite_application_repository import (
    SQLiteApplicationRepository
)

from app.services.eligibility_service import (
    EligibilityService,
    get_eligibility_service
)

from app.patterns.state.application_state import (
    ApplicationContext
)


class ApplicationNotFoundError(Exception):
    pass


class ApplicationEligibilityError(Exception):

    def __init__(self, reasons):
        self.reasons = reasons
        super().__init__(
            "El estudiante no cumple los requisitos."
        )


class ApplicationService:

    def __init__(
        self,
        repository: ApplicationRepository,
        eligibility_service: EligibilityService
    ):
        self.repository = repository
        self.eligibility_service = eligibility_service

    def find_all(self, status=None):
        return self.repository.find_all(status)

    def find_by_id(self, application_id):
        application = self.repository.find_by_id(
            application_id
        )

        if application is None:
            raise ApplicationNotFoundError(
                "Postulacion no encontrada."
            )

        return application

    def create(
        self,
        opportunity_id,
        university_id,
        enrolment
    ):
        result = self.eligibility_service.check(
            opportunity_id,
            university_id,
            enrolment
        )

        if not result["eligible"]:
            raise ApplicationEligibilityError(
                result["reasons"]
            )

        student = result["student"]

        return self.repository.create({
            "opportunity_id": opportunity_id,
            "university_id": student["university_id"],
            "enrolment": student["enrolment"],
            "student_name": student["full_name"]
        })

    def transition(self, application_id, action):
        application = self.find_by_id(application_id)

        context = ApplicationContext(
            application["status"]
        )

        new_status = context.transition(action)

        return self.repository.update_status(
            application_id,
            application["status"],
            new_status.value
        )


def get_application_service():
    return ApplicationService(
        SQLiteApplicationRepository(),
        get_eligibility_service()
    )
