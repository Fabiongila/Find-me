from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions
from rest_framework.exceptions import ValidationError
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.serializers import UserSerializer
from apps.found_persons.models import FoundPerson
from apps.missing_persons.models import MissingPerson
from apps.notifications.models import Notification
from apps.notifications.services import notify
from apps.reports.models import Report
from apps.reports.serializers import ReportSerializer
from apps.sightings.models import Sighting
from common.responses import success

HIDEABLE_ACTIONS = {"hide_content", "reject_case"}


class ResolveReportView(APIView):
    """Admin-only: review a report and, when warranted, act on the reported
    content or user in the same step (secção 11 dos requisitos)."""

    permission_classes = [permissions.IsAdminUser]

    def post(self, request, report_id):
        report = get_object_or_404(Report, pk=report_id)
        action = request.data.get("action")
        notes = request.data.get("notes", "")

        if action == "dismiss":
            report.status = Report.Status.DISMISSED
        elif action in HIDEABLE_ACTIONS:
            self._act_on_target(report.target)
            report.status = Report.Status.ACTIONED
        elif action == "block_user":
            user_to_block = self._resolve_user_to_block(report.target)
            if user_to_block is None:
                raise ValidationError("Não foi possível identificar um utilizador para bloquear a partir desta denúncia.")
            user_to_block.is_active = False
            user_to_block.blocked_reason = notes
            user_to_block.save(update_fields=["is_active", "blocked_reason"])
            report.status = Report.Status.ACTIONED
        else:
            raise ValidationError("Ação de moderação desconhecida.")

        report.reviewed_by = request.user
        report.reviewed_at = timezone.now()
        report.resolution_notes = notes
        report.save(update_fields=["status", "reviewed_by", "reviewed_at", "resolution_notes", "updated_at"])
        notify(
            recipient=report.reporter,
            notification_type=Notification.NotificationType.REPORT_RESOLVED,
            title="A sua denúncia foi analisada",
            body=notes[:200],
        )
        return success(ReportSerializer(report).data)

    @staticmethod
    def _act_on_target(target):
        if isinstance(target, (MissingPerson, FoundPerson)):
            target.status = target.Status.REJECTED
            target.save(update_fields=["status", "updated_at"])
        elif isinstance(target, Sighting):
            target.is_hidden = True
            target.save(update_fields=["is_hidden", "updated_at"])

    @staticmethod
    def _resolve_user_to_block(target):
        if isinstance(target, User):
            return target
        if isinstance(target, (MissingPerson, FoundPerson, Sighting)):
            return target.created_by if hasattr(target, "created_by") else target.reporter
        return None


class BlockUserView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, user_id):
        user = get_object_or_404(User, pk=user_id)
        user.is_active = False
        user.blocked_reason = request.data.get("reason", "")
        user.save(update_fields=["is_active", "blocked_reason"])
        return success(message="Utilizador bloqueado.")


class UnblockUserView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request, user_id):
        user = get_object_or_404(User, pk=user_id)
        user.is_active = True
        user.blocked_reason = ""
        user.save(update_fields=["is_active", "blocked_reason"])
        return success(message="Utilizador desbloqueado.")


class BlockedUsersView(APIView):
    """Painel de administração — separador "Sinalizados": contas atualmente bloqueadas."""

    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        users = User.objects.filter(is_active=False).order_by("-date_joined")
        return success(UserSerializer(users, many=True).data)


class StatsView(APIView):
    """Painel de administração — métricas e contagens por estado (secção 13 dos requisitos)."""

    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        month_start = timezone.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        missing_by_status = {
            choice.value: MissingPerson.objects.filter(status=choice).count() for choice in MissingPerson.Status
        }
        found_by_status = {
            choice.value: FoundPerson.objects.filter(status=choice).count() for choice in FoundPerson.Status
        }
        resolved_this_month = (
            MissingPerson.objects.filter(status=MissingPerson.Status.CLOSED, closed_at__gte=month_start).count()
            + FoundPerson.objects.filter(status=FoundPerson.Status.REUNITED, reunited_at__gte=month_start).count()
        )

        return success(
            {
                "reports_pending": Report.objects.filter(status=Report.Status.PENDING).count(),
                "missing_by_status": missing_by_status,
                "found_by_status": found_by_status,
                "resolved_this_month": resolved_this_month,
                "blocked_users_count": User.objects.filter(is_active=False).count(),
            }
        )
