from django.contrib.contenttypes.models import ContentType

from apps.accounts.models import User
from apps.notifications.services import notify

from .models import CaseFollow


def notify_followers(case, notification_type, title, body=""):
    content_type = ContentType.objects.get_for_model(case)
    follower_ids = CaseFollow.objects.filter(content_type=content_type, object_id=case.id).values_list(
        "user_id", flat=True
    )
    for user in User.objects.filter(id__in=follower_ids):
        notify(recipient=user, notification_type=notification_type, title=title, body=body, related_object=case)
