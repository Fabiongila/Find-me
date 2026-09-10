from rest_framework import serializers

from apps.locations.serializers import LocationSerializer
from common.validators import strip_image_metadata, validate_image_upload

from .models import Sighting


class SightingWriteSerializer(serializers.ModelSerializer):
    location = LocationSerializer(required=False, allow_null=True)

    class Meta:
        model = Sighting
        fields = [
            "id",
            "missing_person",
            "found_person",
            "description",
            "location_description",
            "location",
            "seen_at",
            "photo",
            "contact_phone",
        ]

    def validate(self, attrs):
        missing_person = attrs.get("missing_person")
        found_person = attrs.get("found_person")
        if bool(missing_person) == bool(found_person):
            raise serializers.ValidationError("A pista deve referir-se exatamente a um caso (desaparecido OU encontrado).")
        return attrs

    def validate_photo(self, value):
        if value:
            validate_image_upload(value)
            return strip_image_metadata(value)
        return value

    def create(self, validated_data):
        location_data = validated_data.pop("location", None)
        location = LocationSerializer().create(location_data) if location_data else None
        return Sighting.objects.create(
            reporter=self.context["request"].user, location=location, **validated_data
        )

    def to_representation(self, instance):
        return SightingSerializer(instance, context=self.context).data


class SightingSerializer(serializers.ModelSerializer):
    reporter_name = serializers.SerializerMethodField()
    contact_phone = serializers.SerializerMethodField()

    class Meta:
        model = Sighting
        fields = [
            "id",
            "missing_person",
            "found_person",
            "description",
            "location_description",
            "seen_at",
            "photo",
            "reporter_name",
            "contact_phone",
            "created_at",
        ]

    def get_reporter_name(self, obj):
        return obj.reporter.first_name or "Utilizador da comunidade"

    def _requester_owns_case(self, obj):
        request = self.context.get("request")
        if not (request and request.user.is_authenticated):
            return False
        if request.user.is_staff:
            return True
        case = obj.case
        return bool(case and case.created_by_id == request.user.id)

    def get_contact_phone(self, obj):
        return obj.contact_phone if self._requester_owns_case(obj) else ""
