import logging

from rest_framework.views import exception_handler as drf_exception_handler

logger = logging.getLogger("findme")


def exception_handler(exc, context):
    """Wraps DRF's default handler to return a consistent error envelope
    and log unexpected (5xx) errors for audit purposes.
    """
    response = drf_exception_handler(exc, context)

    if response is None:
        logger.exception("Unhandled exception in %s", context.get("view"))
        return None

    detail = response.data
    if isinstance(detail, dict) and "detail" in detail and len(detail) == 1:
        message = detail["detail"]
    else:
        message = "A pedido contém erros de validação."

    response.data = {
        "success": False,
        "message": message,
        "errors": detail if isinstance(detail, (dict, list)) else None,
    }
    return response
