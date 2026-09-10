from rest_framework import serializers

from apps.locations.serializers import LocationPublicSerializer, LocationSerializer
from common.validators import strip_image_metadata, validate_image_upload

from .models import FoundPerson, FoundPersonPhoto


class FoundPersonPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoundPersonPhoto
        fields = ["id", "image", "is_primary", "created_at"]
        read_only_fields = fields


class FoundPersonWriteSerializer(serializers.ModelSerializer):
    location = LocationSerializer()
    physical_state = serializers.ListField(
        child=serializers.ChoiceField(choices=FoundPerson.PhysicalState.choices), required=False
    )

    class Meta:
        model = FoundPerson
        fields = [
            "id",
            "stated_name",
            "sex",
            "age_bracket",
            "approximate_age",
            "found_at",
            "clothing_description",
            "physical_state",
            "additional_info",
            "location",
            "shelter_status",
            "commitment_confirmed",
            "status",
        ]
        read_only_fields = ["id", "status"]

    def validate_commitment_confirmed(self, value):
        if not value:
            raise serializers.ValidationError(
                "É necessário confirmar o compromisso humanitário antes de publicar."
            )
        return value

    def create(self, validated_data):
        location_data = validated_data.pop("location")
        location = LocationSerializer().create(location_data)
        return FoundPerson.objects.create(
            created_by=self.context["request"].user,
            found_location=location,
            **validated_data,
        )

    def update(self, instance, validated_data):
        location_data = validated_data.pop("location", None)
        if location_data:
            LocationSerializer().update(instance.found_location, location_data)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance

    def to_representation(self, instance):
        return FoundPersonDetailSerializer(instance, context=self.context).data


def _location_context(obj, request):
    is_owner_or_admin = bool(
        request and request.user.is_authenticated and (request.user.is_staff or request.user.id == obj.created_by_id)
    )
    if is_owner_or_admin:
        return LocationSerializer(obj.found_location).data
    return LocationPublicSerializer(obj.found_location, context={"force_hide_exact": obj.involves_minor}).data


class FoundPersonListSerializer(serializers.ModelSerializer):
    primary_photo = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()
    display_name = serializers.CharField(read_only=True)

    class Meta:
        model = FoundPerson
        fields = [
            "id",
            "display_name",
            "sex",
            "age_bracket",
            "approximate_age",
            "status",
            "found_at",
            "primary_photo",
            "location",
            "share_count",
            "created_at",
            "created_by",
        ]

    def get_primary_photo(self, obj):
        photo = next((p for p in obj.photos.all() if p.is_primary), None) or next(iter(obj.photos.all()), None)
        if not photo:
            return None
        request = self.context.get("request")
        url = photo.image.url
        return request.build_absolute_uri(url) if request else url

    def get_location(self, obj):
        return _location_context(obj, self.context.get("request"))


class FoundPersonDetailSerializer(FoundPersonListSerializer):
    photos = FoundPersonPhotoSerializer(many=True, read_only=True)

    class Meta(FoundPersonListSerializer.Meta):
        fields = FoundPersonListSerializer.Meta.fields + [
            "clothing_description",
            "physical_state",
            "additional_info",
            "shelter_status",
            "photos",
            "identified_at",
            "reunited_at",
            "closed_at",
            "closing_message",
        ]


class UploadPhotoSerializer(serializers.Serializer):
    image = serializers.ImageField()
    is_primary = serializers.BooleanField(default=False)

    def validate_image(self, value):
        validate_image_upload(value)
        return strip_image_metadata(value)
