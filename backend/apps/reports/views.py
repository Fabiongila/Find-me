from rest_framework import mixins, permissions, viewsets

from common.permissions import IsAdmin

from .models import Report
from .serializers import ReportCreateSerializer, ReportSerializer


class ReportViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Report.objects.select_related("content_type", "reporter", "reviewed_by")

    def get_serializer_class(self):
        return ReportCreateSerializer if self.action == "create" else ReportSerializer

    def get_permissions(self):
        if self.action == "create":
            return [permissions.IsAuthenticated()]
        return [IsAdmin()]
