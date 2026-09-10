from rest_framework import serializers

from apps.locations.serializers import LocationPublicSerializer, LocationSerializer
from common.validators import strip_image_metadata, validate_image_upload

from .models import MissingPerson, MissingPersonPhoto


class MissingPersonPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = MissingPersonPhoto
        fields = ["id", "image", "is_primary", "created_at"]
        read_only_fields = fields


class MissingPersonWriteSerializer(serializers.ModelSerializer):
    location = LocationSerializer()

    class Meta:
        model = MissingPerson
        fields = [
            "id",
            "full_name",
            "age",
            "nickname",
            "sex",
            "disappeared_at",
            "physical_description",
            "clothing_description",
            "additional_info",
            "location",
            "status",
        ]
        read_only_fields = ["id", "status"]

    def create(self, validated_data):
        location_data = validated_data.pop("location")
        location = LocationSerializer().create(location_data)
        return MissingPerson.objects.create(
            created_by=self.context["request"].user,
            last_seen_location=location,
            **validated_data,
        )

    def update(self, instance, validated_data):
        location_data = validated_data.pop("location", None)
        if location_data:
            LocationSerializer().update(instance.last_seen_location, location_data)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.save()
        return instance

    def to_representation(self, instance):
        return MissingPersonDetailSerializer(instance, context=self.context).data


def _location_context(obj, request):
    """Owners/admins always see the exact point; the public only sees it
    when the reporter marked it public and the case is not about a minor.
    """
    is_owner_or_admin = bool(
        request and request.user.is_authenticated and (request.user.is_staff or request.user.id == obj.created_by_id)
    )
    if is_owner_or_admin:
        return LocationSerializer(obj.last_seen_location).data
    return LocationPublicSerializer(
        obj.last_seen_location, context={"force_hide_exact": obj.involves_minor}
    ).data


class MissingPersonListSerializer(serializers.ModelSerializer):
    primary_photo = serializers.SerializerMethodField()
    location = serializers.SerializerMethodField()

    class Meta:
        model = MissingPerson
        fields = [
            "id",
            "full_name",
            "age",
            "sex",
            "status",
            "disappeared_at",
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


class MissingPersonDetailSerializer(MissingPersonListSerializer):
    photos = MissingPersonPhotoSerializer(many=True, read_only=True)

    class Meta(MissingPersonListSerializer.Meta):
        fields = MissingPersonListSerializer.Meta.fields + [
            "nickname",
            "physical_description",
            "clothing_description",
            "additional_info",
            "photos",
            "located_at",
            "closed_at",
            "closing_message",
        ]


class UploadPhotoSerializer(serializers.Serializer):
    image = serializers.ImageField()
    is_primary = serializers.BooleanField(default=False)

    def validate_image(self, value):
        validate_image_upload(value)
        return strip_image_metadata(value)
