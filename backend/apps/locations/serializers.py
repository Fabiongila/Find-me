from rest_framework import serializers

from .models import Location


class LocationSerializer(serializers.ModelSerializer):
    """Full representation, used when the requester is the owner/admin of the case."""

    class Meta:
        model = Location
        fields = [
            "id",
            "latitude",
            "longitude",
            "address",
            "province",
            "municipality",
            "neighborhood",
            "is_exact_public",
        ]


class LocationPublicSerializer(serializers.ModelSerializer):
    """Restricted representation for public/anonymous consumers.

    Hides the exact point and street address whenever the location owner
    marked it as non-public, or when the caller forces `force_hide_exact`
    (e.g. the case involves a minor) — only the neighbourhood-level
    breakdown is ever exposed in that case.
    """

    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()

    class Meta:
        model = Location
        fields = ["latitude", "longitude", "address", "province", "municipality", "neighborhood"]

    def _hide_exact(self, obj):
        return not obj.is_exact_public or self.context.get("force_hide_exact")

    def get_latitude(self, obj):
        return None if self._hide_exact(obj) else obj.latitude

    def get_longitude(self, obj):
        return None if self._hide_exact(obj) else obj.longitude

    def get_address(self, obj):
        return "" if self._hide_exact(obj) else obj.address
