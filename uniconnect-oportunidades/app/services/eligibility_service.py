from app.adapters.uniconnect_adapter import UniConnectAdapter

from app.patterns.strategy.eligibility_strategy import (
    select_strategy
)

from app.repositories.sqlite_opportunity_repository import (
    SQLiteOpportunityRepository
)

from app.services.opportunity_service import (
    OpportunityService
)


class EligibilityService:

    def __init__(
        self,
        opportunity_service: OpportunityService,
        academic_provider: UniConnectAdapter
    ):
        self.opportunity_service = opportunity_service
        self.academic_provider = academic_provider

    def check(
        self,
        opportunity_id,
        university_id,
        enrolment
    ):
        opportunity = self.opportunity_service.find_by_id(
            opportunity_id
        )

        student = self.academic_provider.find_student(
            university_id,
            enrolment
        )

        strategy = select_strategy(opportunity["kind"])

        reasons = strategy.evaluate(
            opportunity,
            student
        )

        return {
            "eligible": len(reasons) == 0,
            "reasons": reasons,
            "strategy": strategy.__class__.__name__,
            "opportunity_id": opportunity_id,
            "student": student.model_dump()
        }


def get_eligibility_service():
    return EligibilityService(
        OpportunityService(
            SQLiteOpportunityRepository()
        ),
        UniConnectAdapter()
    )
