from django.conf import settings
from django.db import models

from common.models import TimeStampedModel


class Sighting(TimeStampedModel):
    """A community tip ("pista/avistamento") about one specific occurrence.

    Attaches to exactly one of a missing-person or a found-person case
    (secção 7 dos requisitos) — it never overwrites the original case.
    """

    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sightings")
    missing_person = models.ForeignKey(
        "missing_persons.MissingPerson", on_delete=models.CASCADE, related_name="sightings", null=True, blank=True
    )
    found_person = models.ForeignKey(
        "found_persons.FoundPerson", on_delete=models.CASCADE, related_name="sightings", null=True, blank=True
    )

    description = models.TextField(help_text="O que a pessoa observou.")
    location_description = models.CharField(max_length=255, help_text="Referência do local, em texto livre.")
    location = models.ForeignKey(
        "locations.Location", on_delete=models.SET_NULL, related_name="sightings", null=True, blank=True
    )
    seen_at = models.DateTimeField()
    photo = models.ImageField(upload_to="sightings/%Y/%m/", blank=True, null=True)
    contact_phone = models.CharField(max_length=20, blank=True, help_text="Confidencial: só visível ao dono do caso.")

    is_hidden = models.BooleanField(default=False, help_text="Ocultado pela moderação; permanece no registo.")

    class Meta:
        ordering = ["-seen_at"]
        constraints = [
            models.CheckConstraint(
                condition=(
                    models.Q(missing_person__isnull=False, found_person__isnull=True)
                    | models.Q(missing_person__isnull=True, found_person__isnull=False)
                ),
                name="sighting_targets_exactly_one_case",
            )
        ]

    def __str__(self):
        return f"Pista de {self.reporter} em {self.seen_at:%Y-%m-%d}"

    @property
    def case(self):
        return self.missing_person or self.found_person
