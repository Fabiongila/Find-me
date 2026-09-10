from django.db.models import Q
from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from apps.found_persons.filters import FoundPersonFilter
from apps.found_persons.models import FoundPerson
from apps.found_persons.serializers import FoundPersonListSerializer
from apps.missing_persons.filters import MissingPersonFilter
from apps.missing_persons.models import MissingPerson
from apps.missing_persons.serializers import MissingPersonListSerializer
from common.pagination import DefaultPagination

PUBLIC_MISSING_STATUSES = [MissingPerson.Status.ACTIVE, MissingPerson.Status.LOCATED, MissingPerson.Status.CLOSED]
PUBLIC_FOUND_STATUSES = [
    FoundPerson.Status.FOUND_ACTIVE,
    FoundPerson.Status.IDENTIFIED,
    FoundPerson.Status.REUNITED,
    FoundPerson.Status.CLOSED,
]


class SearchView(APIView):
    """Unified free-text + filtered search across missing and found cases
    (secção 6 dos requisitos)."""

    permission_classes = [AllowAny]
    pagination_class = DefaultPagination

    def get(self, request):
        query = request.query_params.get("q", "").strip()
        case_type = request.query_params.get("type", "all")

        results = []
        if case_type in ("all", "missing"):
            results += self._search_missing(request, query)
        if case_type in ("all", "found"):
            results += self._search_found(request, query)

        results.sort(key=lambda item: item["case"]["created_at"], reverse=True)

        paginator = self.pagination_class()
        page = paginator.paginate_queryset(results, request)
        return paginator.get_paginated_response(page)

    def _search_missing(self, request, query):
        queryset = MissingPerson.objects.filter(status__in=PUBLIC_MISSING_STATUSES).select_related("last_seen_location")
        queryset = MissingPersonFilter(request.query_params, queryset=queryset).qs
        if query:
            queryset = queryset.filter(
                Q(full_name__icontains=query)
                | Q(nickname__icontains=query)
                | Q(physical_description__icontains=query)
                | Q(clothing_description__icontains=query)
                | Q(last_seen_location__province__icontains=query)
                | Q(last_seen_location__municipality__icontains=query)
                | Q(last_seen_location__neighborhood__icontains=query)
            )
        serializer = MissingPersonListSerializer(queryset, many=True, context={"request": request})
        return [{"case_type": "missing", "case": data} for data in serializer.data]

    def _search_found(self, request, query):
        queryset = FoundPerson.objects.filter(status__in=PUBLIC_FOUND_STATUSES).select_related("found_location")
        queryset = FoundPersonFilter(request.query_params, queryset=queryset).qs
        if query:
            queryset = queryset.filter(
                Q(stated_name__icontains=query)
                | Q(clothing_description__icontains=query)
                | Q(found_location__province__icontains=query)
                | Q(found_location__municipality__icontains=query)
                | Q(found_location__neighborhood__icontains=query)
            )
        serializer = FoundPersonListSerializer(queryset, many=True, context={"request": request})
        return [{"case_type": "found", "case": data} for data in serializer.data]
