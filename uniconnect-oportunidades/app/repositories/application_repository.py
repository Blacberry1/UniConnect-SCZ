from abc import ABC, abstractmethod


class ApplicationConflictError(Exception):
    pass


class ApplicationRepository(ABC):

    @abstractmethod
    def find_all(self, status=None):
        pass

    @abstractmethod
    def find_by_id(self, application_id):
        pass

    @abstractmethod
    def create(self, data):
        pass

    @abstractmethod
    def update_status(
        self,
        application_id,
        expected_status,
        new_status
    ):
        pass
