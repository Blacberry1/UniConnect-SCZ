from abc import ABC, abstractmethod

from app.models.application import (
    ApplicationStatus,
    ApplicationAction
)


class InvalidStateTransitionError(Exception):
    pass


class ApplicationState(ABC):

    @property
    @abstractmethod
    def status(self):
        pass

    def review(self):
        raise InvalidStateTransitionError(
            f"No se puede revisar desde {self.status.value}."
        )

    def approve(self):
        raise InvalidStateTransitionError(
            f"No se puede aprobar desde {self.status.value}."
        )

    def reject(self):
        raise InvalidStateTransitionError(
            f"No se puede rechazar desde {self.status.value}."
        )


class PendingState(ApplicationState):

    @property
    def status(self):
        return ApplicationStatus.PENDING

    def review(self):
        return ApplicationStatus.REVIEW

    def reject(self):
        return ApplicationStatus.REJECTED


class ReviewState(ApplicationState):

    @property
    def status(self):
        return ApplicationStatus.REVIEW

    def approve(self):
        return ApplicationStatus.APPROVED

    def reject(self):
        return ApplicationStatus.REJECTED


class ApprovedState(ApplicationState):

    @property
    def status(self):
        return ApplicationStatus.APPROVED


class RejectedState(ApplicationState):

    @property
    def status(self):
        return ApplicationStatus.REJECTED


STATES = {
    ApplicationStatus.PENDING: PendingState,
    ApplicationStatus.REVIEW: ReviewState,
    ApplicationStatus.APPROVED: ApprovedState,
    ApplicationStatus.REJECTED: RejectedState
}


class ApplicationContext:

    def __init__(self, status):
        self.state = STATES[
            ApplicationStatus(status)
        ]()

    def transition(self, action):
        actions = {
            ApplicationAction.REVIEW: self.state.review,
            ApplicationAction.APPROVE: self.state.approve,
            ApplicationAction.REJECT: self.state.reject
        }

        new_status = actions[ApplicationAction(action)]()

        self.state = STATES[new_status]()

        return self.state.status
