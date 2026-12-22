from enum import Enum


class OpportunityKind(str, Enum):
    PRACTICE = "PRACTICE"
    JOB = "JOB"


class OpportunityStatus(str, Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"
