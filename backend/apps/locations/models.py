from django.db import models

from common.models import TimeStampedModel


class Location(TimeStampedModel):
    """A geographic reference point for an occurrence.

    The exact point can be stored without being exposed publicly
    (see `is_exact_public`), so families keep control over how precise
    the shared location is — important for minors and sensitive cases.
    """

    latitude = models.FloatField()
    longitude = models.FloatField()
    address = models.CharField(max_length=255, blank=True)
    province = models.CharField(max_length=100)
    municipality = models.CharField(max_length=100)
    neighborhood = models.CharField(max_length=100, blank=True)
    is_exact_public = models.BooleanField(
        default=True,
        help_text="Se falso, a API pública só devolve província/município/bairro, nunca o ponto exato.",
    )

    class Meta:
        indexes = [models.Index(fields=["province", "municipality"])]

    def __str__(self):
        return f"{self.neighborhood or self.municipality}, {self.province}"
