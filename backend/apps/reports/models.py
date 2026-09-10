from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.db import models

from common.models import TimeStampedModel


class Report(TimeStampedModel):
    class Reason(models.TextChoices):
        FAKE_OR_FRAUD = "fake_or_fraud", "Ocorrência falsa ou fraudulenta"
        DUPLICATE = "duplicate", "Registo duplicado"
        INAPPROPRIATE = "inappropriate", "Conteúdo inadequado"
        SPAM = "spam", "Spam ou abuso"
        OTHER = "other", "Outro motivo"

    class Status(models.TextChoices):
        PENDING = "pending", "Pendente"
        REVIEWED = "reviewed", "Revisto"
        ACTIONED = "actioned", "Ação tomada"
        DISMISSED = "dismissed", "Rejeitada"

    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reports_made")
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.PositiveBigIntegerField()
    target = GenericForeignKey("content_type", "object_id")

    reason = models.CharField(max_length=30, choices=Reason.choices)
    description = models.TextField(blank=True)

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="reports_reviewed"
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    resolution_notes = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status"])]
