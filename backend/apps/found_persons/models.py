from django.conf import settings
from django.db import models

from common.models import TimeStampedModel


class FoundPerson(TimeStampedModel):
    class Sex(models.TextChoices):
        FEMALE = "female", "Feminino"
        MALE = "male", "Masculino"
        UNSPECIFIED = "unspecified", "Não evidente"

    class AgeBracket(models.TextChoices):
        CHILD = "child", "Criança menor"
        TEEN = "teen", "Jovem / Adolescente"
        ADULT = "adult", "Adulto"
        ELDERLY = "elderly", "Idoso"

    class PhysicalState(models.TextChoices):
        HEALTHY = "healthy", "Parece fisicamente saudável"
        DISORIENTED = "disoriented", "Aparenta desorientação / perda de memória"
        NEEDS_MEDICAL_CARE = "needs_medical_care", "Necessita de cuidados médicos urgentes"
        COMMUNICATES_CLEARLY = "communicates_clearly", "Comunica verbalmente com clareza"

    class ShelterStatus(models.TextChoices):
        WITH_FINDER = "with_finder", "Sob cuidado temporário de quem encontrou"
        POLICE_OR_SHELTER = "police_or_shelter", "Entregue a esquadra/centro de acolhimento"
        HOSPITAL = "hospital", "No hospital / posto de saúde"

    class Status(models.TextChoices):
        FOUND_ACTIVE = "found_active", "Pessoa acolhida"
        IDENTIFIED = "identified", "Identificado"
        REUNITED = "reunited", "Reencontrado com a família"
        CLOSED = "closed", "Encerrado"
        REJECTED = "rejected", "Rejeitado"

    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="found_persons")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.FOUND_ACTIVE)

    # Obrigatórios (secção 4 dos requisitos)
    found_at = models.DateTimeField()
    found_location = models.ForeignKey("locations.Location", on_delete=models.PROTECT, related_name="found_persons")
    age_bracket = models.CharField(max_length=20, choices=AgeBracket.choices)

    # "Se disponível"
    stated_name = models.CharField(
        max_length=150, blank=True, help_text="Deixar em branco quando a pessoa é 'Pessoa não identificada'."
    )
    sex = models.CharField(max_length=20, choices=Sex.choices, default=Sex.UNSPECIFIED)
    approximate_age = models.PositiveSmallIntegerField(null=True, blank=True)
    clothing_description = models.TextField(blank=True)
    physical_state = models.JSONField(
        blank=True, default=list, help_text=f"Lista de valores de {PhysicalState.__name__} (ex: ['healthy', 'disoriented'])."
    )
    additional_info = models.TextField(blank=True)

    shelter_status = models.CharField(max_length=20, choices=ShelterStatus.choices)
    commitment_confirmed = models.BooleanField(
        default=False, help_text="Confirmação de que o acolhimento é humanitário e sem cobrança à família."
    )

    share_count = models.PositiveIntegerField(default=0)
    identified_at = models.DateTimeField(null=True, blank=True)
    reunited_at = models.DateTimeField(null=True, blank=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    closing_message = models.TextField(blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["status"])]

    def __str__(self):
        return self.display_name

    @property
    def display_name(self):
        return self.stated_name or "Pessoa não identificada"

    @property
    def involves_minor(self):
        return self.age_bracket == self.AgeBracket.CHILD or (
            self.approximate_age is not None and self.approximate_age < 18
        )


class FoundPersonPhoto(TimeStampedModel):
    person = models.ForeignKey(FoundPerson, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="found_persons/%Y/%m/")
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ["-is_primary", "created_at"]
