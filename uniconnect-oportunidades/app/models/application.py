from enum import Enum


class ApplicationStatus(str, Enum):
    PENDING = "PENDING"
    REVIEW = "REVIEW"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class ApplicationAction(str, Enum):
    REVIEW = "REVIEW"
    APPROVE = "APPROVE"
    REJECT = "REJECT"
