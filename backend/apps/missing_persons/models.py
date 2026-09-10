from django.conf import settings
from django.db import models

from common.models import TimeStampedModel


class MissingPerson(TimeStampedModel):
    class Sex(models.TextChoices):
        FEMALE = "female", "Feminino"
        MALE = "male", "Masculino"
        UNSPECIFIED = "unspecified", "Não especificado"

    class Status(models.TextChoices):
        ACTIVE = "active", "Procurando"
        LOCATED = "located", "Localizado"
        CLOSED = "closed", "Encerrado"
        REJECTED = "rejected", "Rejeitado"

    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="missing_persons")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    # Obrigatórios (secção 3 dos requisitos)
    full_name = models.CharField(max_length=150)
    age = models.PositiveSmallIntegerField()
    disappeared_at = models.DateTimeField(help_text="Data (e hora aproximada, se conhecida) do desaparecimento.")
    last_seen_location = models.ForeignKey(
        "locations.Location", on_delete=models.PROTECT, related_name="missing_persons"
    )

    # Recomendados
    nickname = models.CharField(max_length=100, blank=True)
    sex = models.CharField(max_length=20, choices=Sex.choices, default=Sex.UNSPECIFIED)
    physical_description = models.TextField(blank=True)
    clothing_description = models.TextField(blank=True)
    additional_info = models.TextField(blank=True)

    share_count = models.PositiveIntegerField(default=0)
    located_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    closing_message = models.TextField(
        blank=True, help_text="Mensagem de agradecimento/testemunho partilhada ao encerrar o caso com sucesso."
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status"]),
            models.Index(fields=["full_name"]),
        ]

    def __str__(self):
        return f"{self.full_name} ({self.get_status_display()})"

    @property
    def involves_minor(self):
        return self.age < 18


class MissingPersonPhoto(TimeStampedModel):
    person = models.ForeignKey(MissingPerson, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="missing_persons/%Y/%m/")
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["-is_primary", "created_at"]
