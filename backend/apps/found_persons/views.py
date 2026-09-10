from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, viewsets
from rest_framework.decorators import action

from apps.engagement.services import notify_followers
from apps.missing_persons.models import MissingPerson
from apps.missing_persons.serializers import MissingPersonListSerializer
from apps.notifications.models import Notification
from common.permissions import IsAdmin, IsOwnerOrAdmin
from common.responses import success
from common.throttling import CaseCreationThrottle
from common.utils import haversine_km

from .filters import FoundPersonFilter
from .models import FoundPerson
from .serializers import (
    FoundPersonDetailSerializer,
    FoundPersonListSerializer,
    FoundPersonWriteSerializer,
    UploadPhotoSerializer,
)

# Faixa etária aproximada de cada `age_bracket`, usada só para pré-filtrar
# candidatos plausíveis — nunca como uma pontuação de confiança automática.
AGE_BRACKET_RANGES = {
    FoundPerson.AgeBracket.CHILD: (0, 12),
    FoundPerson.AgeBracket.TEEN: (13, 19),
    FoundPerson.AgeBracket.ADULT: (20, 59),
    FoundPerson.AgeBracket.ELDERLY: (60, 120),
}
CANDIDATE_MAX_DISTANCE_KM = 400
CANDIDATE_MAX_DAYS_BETWEEN = 180


class FoundPersonViewSet(viewsets.ModelViewSet):
    filterset_class = FoundPersonFilter
    search_fields = ["stated_name", "clothing_description"]

    def get_queryset(self):
        qs = FoundPerson.objects.select_related("found_location").prefetch_related("photos")
        user = self.request.user
        if user.is_authenticated and user.is_staff:
            return qs
        visible = Q(
            status__in=[
                FoundPerson.Status.FOUND_ACTIVE,
                FoundPerson.Status.IDENTIFIED,
                FoundPerson.Status.REUNITED,
                FoundPerson.Status.CLOSED,
            ]
        )
        if user.is_authenticated:
            visible |= Q(created_by=user)
        return qs.filter(visible)

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return FoundPersonWriteSerializer
        if self.action == "list":
            return FoundPersonListSerializer
        return FoundPersonDetailSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        if self.action in ("update", "partial_update", "mark_identified", "mark_reunited", "candidates"):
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

    @action(detail=True, methods=["get"])
    def candidates(self, request, pk=None):
        """Missing-person cases that plausibly match this found person, based
        on simple, transparent filters (age bracket, distance, timing) — for
        a human (family/community/admin) to compare and decide. No automatic
        identity matching is performed.
        """
        found_person = self.get_object()
        self.check_object_permissions(request, found_person)

        age_range = AGE_BRACKET_RANGES[found_person.age_bracket]
        queryset = MissingPerson.objects.filter(
            status=MissingPerson.Status.ACTIVE,
            age__gte=age_range[0],
            age__lte=age_range[1],
            disappeared_at__lte=found_person.found_at,
        ).select_related("last_seen_location")

        candidates = []
        for missing_person in queryset:
            distance_km = haversine_km(
                found_person.found_location.latitude,
                found_person.found_location.longitude,
                missing_person.last_seen_location.latitude,
                missing_person.last_seen_location.longitude,
            )
            days_between = (found_person.found_at.date() - missing_person.disappeared_at.date()).days
            if distance_km > CANDIDATE_MAX_DISTANCE_KM or days_between > CANDIDATE_MAX_DAYS_BETWEEN:
                continue
            candidates.append(
                {
                    "missing_person": MissingPersonListSerializer(missing_person, context={"request": request}).data,
                    "match_signals": {
                        "distance_km": round(distance_km, 1),
                        "days_between": days_between,
                        "same_province": missing_person.last_seen_location.province
                        == found_person.found_location.province,
                    },
                }
            )

        candidates.sort(key=lambda c: (c["match_signals"]["distance_km"], c["match_signals"]["days_between"]))
        return success(candidates[:10])

    @action(detail=True, methods=["post"])
    def mark_identified(self, request, pk=None):
        person = self.get_object()
        self.check_object_permissions(request, person)
        person.status = FoundPerson.Status.IDENTIFIED
        person.identified_at = timezone.now()
        person.save(update_fields=["status", "identified_at", "updated_at"])
        notify_followers(
            person,
            Notification.NotificationType.CASE_STATUS_CHANGED,
            f"{person.display_name} foi identificado(a)",
        )
        return success(FoundPersonDetailSerializer(person, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def mark_reunited(self, request, pk=None):
        person = self.get_object()
        self.check_object_permissions(request, person)
        person.status = FoundPerson.Status.REUNITED
        person.reunited_at = timezone.now()
        person.closing_message = request.data.get("closing_message", "")
        person.save(update_fields=["status", "reunited_at", "closing_message", "updated_at"])
        notify_followers(
            person,
            Notification.NotificationType.CASE_STATUS_CHANGED,
            f"{person.display_name} foi reencontrado(a) com a família!",
            person.closing_message[:200],
        )
        return success(FoundPersonDetailSerializer(person, context={"request": request}).data)
