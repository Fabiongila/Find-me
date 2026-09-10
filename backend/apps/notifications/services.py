from django.contrib.contenttypes.models import ContentType

from .models import Notification


def notify(recipient, notification_type, title, body="", related_object=None):
    """Creates an in-app notification. Called directly from the views where
    the triggering event happens (new sighting, chat message, status change,
    report resolution) instead of via signals, to keep the trigger explicit.
    """
    if recipient is None:
        return None
    content_type = ContentType.objects.get_for_model(related_object) if related_object else None
    return Notification.objects.create(
        recipient=recipient,
        notification_type=notification_type,
        title=title,
        body=body,
        content_type=content_type,
        object_id=related_object.pk if related_object else None,
    )
