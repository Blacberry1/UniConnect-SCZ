from app.repositories.opportunity_repository import (
    OpportunityRepository
)


class OpportunityNotFoundError(Exception):
    pass


class OpportunityService:

    def __init__(self, repository: OpportunityRepository):
        self.repository = repository

    def find_all(self, search=None, status=None):
        return self.repository.find_all(search, status)

    def find_by_id(self, opportunity_id):
        opportunity = self.repository.find_by_id(opportunity_id)

        if opportunity is None:
            raise OpportunityNotFoundError(
                "Oportunidad no encontrada."
            )

        return opportunity

    def create(self, data):
        return self.repository.create(data)

    def update(self, opportunity_id, data):
        opportunity = self.repository.update(opportunity_id, data)

        if opportunity is None:
            raise OpportunityNotFoundError(
                "Oportunidad no encontrada."
            )

        return opportunity

    def delete(self, opportunity_id):
        if not self.repository.delete(opportunity_id):
            raise OpportunityNotFoundError(
                "Oportunidad no encontrada."
            )
