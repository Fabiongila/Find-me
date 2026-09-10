from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import action

from apps.notifications.models import Notification
from apps.notifications.services import notify
from common.permissions import IsAdmin
from common.responses import success

from .models import Sighting
from .serializers import SightingSerializer, SightingWriteSerializer


class SightingViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """Tips are create-once records — no edit/delete by regular users, to
    preserve the integrity of what was reported; moderation can only hide them.
    """

    def get_queryset(self):
        qs = Sighting.objects.select_related("missing_person", "found_person", "location")
        user = self.request.user
        if not (user.is_authenticated and user.is_staff):
            qs = qs.filter(is_hidden=False)
        missing_person_id = self.request.query_params.get("missing_person")
        found_person_id = self.request.query_params.get("found_person")
        if missing_person_id:
            qs = qs.filter(missing_person_id=missing_person_id)
        if found_person_id:
            qs = qs.filter(found_person_id=found_person_id)
        return qs

    def get_serializer_class(self):
        return SightingWriteSerializer if self.action == "create" else SightingSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        if self.action == "toggle_hidden":
            return [IsAdmin()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        sighting = serializer.save()
        case = sighting.case
        notify(
            recipient=case.created_by,
            notification_type=Notification.NotificationType.SIGHTING_SUBMITTED,
            title="Recebeu uma nova pista",
            body=sighting.description[:200],
            related_object=case,
        )

    @action(detail=True, methods=["post"])
    def toggle_hidden(self, request, pk=None):
        sighting = self.get_object()
        sighting.is_hidden = not sighting.is_hidden
        sighting.save(update_fields=["is_hidden", "updated_at"])
        return success({"is_hidden": sighting.is_hidden})
