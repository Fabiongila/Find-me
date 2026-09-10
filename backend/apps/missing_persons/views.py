from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action

from apps.engagement.services import notify_followers
from apps.notifications.models import Notification
from common.permissions import IsAdmin, IsOwnerOrAdmin
from common.responses import success
from common.throttling import CaseCreationThrottle

from .filters import MissingPersonFilter
from .models import MissingPerson
from .serializers import (
    MissingPersonDetailSerializer,
    MissingPersonListSerializer,
    MissingPersonWriteSerializer,
    UploadPhotoSerializer,
)


class MissingPersonViewSet(viewsets.ModelViewSet):
    filterset_class = MissingPersonFilter
    search_fields = ["full_name", "nickname", "physical_description"]

    def get_queryset(self):
        qs = MissingPerson.objects.select_related("last_seen_location").prefetch_related("photos")
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return qs
        visible = Q(status__in=[MissingPerson.Status.ACTIVE, MissingPerson.Status.LOCATED, MissingPerson.Status.CLOSED])
        if user.is_authenticated:
            visible |= Q(created_by=user)
        return qs.filter(visible)

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return MissingPersonWriteSerializer
        if self.action == "list":
            return MissingPersonListSerializer
        return MissingPersonDetailSerializer

    def get_permissions(self):
        if self.action in ("create",):
            return [permissions.IsAuthenticated()]
        if self.action in ("update", "partial_update", "mark_located", "mark_closed"):
            return [IsOwnerOrAdmin()]
        if self.action == "destroy":
            return [IsAdmin()]
        return [permissions.AllowAny()]

    def get_throttles(self):
        if self.action == "create":
            return [CaseCreationThrottle()]
        return super().get_throttles()

    @action(detail=True, methods=["post"])
    def upload_photo(self, request, pk=None):
        person = self.get_object()
        self.check_object_permissions(request, person)
        serializer = UploadPhotoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("is_primary"):
            person.photos.update(is_primary=False)
        photo = person.photos.create(**serializer.validated_data)
        return success({"id": photo.id, "image": request.build_absolute_uri(photo.image.url)}, status=201)

    @action(detail=True, methods=["post"])
    def mark_located(self, request, pk=None):
        person = self.get_object()
        self.check_object_permissions(request, person)
        if person.status != MissingPerson.Status.ACTIVE:
            return success(message="Só é possível marcar como localizado um caso em curso.", status=status.HTTP_400_BAD_REQUEST)
        person.status = MissingPerson.Status.LOCATED
        person.located_at = timezone.now()
        person.save(update_fields=["status", "located_at", "updated_at"])
        notify_followers(
            person,
            Notification.NotificationType.CASE_STATUS_CHANGED,
            f"{person.full_name} foi localizado(a)!",
            "Acompanhe os próximos passos no caso.",
        )
        return success(MissingPersonDetailSerializer(person, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def mark_closed(self, request, pk=None):
        person = self.get_object()
        self.check_object_permissions(request, person)
        person.status = MissingPerson.Status.CLOSED
        person.closed_at = timezone.now()
        person.closing_message = request.data.get("closing_message", "")
        person.save(update_fields=["status", "closed_at", "closing_message", "updated_at"])
        notify_followers(
            person,
            Notification.NotificationType.CASE_STATUS_CHANGED,
            f"Caso de {person.full_name} encerrado",
            person.closing_message[:200],
        )
        return success(MissingPersonDetailSerializer(person, context={"request": request}).data)
