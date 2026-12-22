from abc import ABC, abstractmethod


class OpportunityInUseError(Exception):
    pass


class OpportunityRepository(ABC):

    @abstractmethod
    def find_all(self, search=None, status=None):
        pass

    @abstractmethod
    def find_by_id(self, opportunity_id):
        pass

    @abstractmethod
    def create(self, data):
        pass

    @abstractmethod
    def update(self, opportunity_id, data):
        pass

    @abstractmethod
    def delete(self, opportunity_id):
        pass
