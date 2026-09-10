from rest_framework.throttling import UserRateThrottle


class CaseCreationThrottle(UserRateThrottle):
    """Stricter limit for endpoints that publish new occurrences, to slow down spam/abuse."""

    scope = "case_creation"
