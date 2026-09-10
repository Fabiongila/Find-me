from django.contrib.contenttypes.models import ContentType
from rest_framework import serializers

from apps.accounts.models import User
from apps.found_persons.models import FoundPerson
from apps.missing_persons.models import MissingPerson
from apps.sightings.models import Sighting

from .models import Report

REPORTABLE_MODELS = {
    "missing": MissingPerson,
    "found": FoundPerson,
    "sighting": Sighting,
    "user": User,
}


class ReportCreateSerializer(serializers.ModelSerializer):
    target_type = serializers.ChoiceField(choices=list(REPORTABLE_MODELS.keys()), write_only=True)
    target_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = Report
        fields = ["id", "target_type", "target_id", "reason", "description", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate(self, attrs):
        model = REPORTABLE_MODELS[attrs["target_type"]]
        if not model.objects.filter(pk=attrs["target_id"]).exists():
            raise serializers.ValidationError("O alvo da denúncia não existe.")
        return attrs

    def create(self, validated_data):
        model = REPORTABLE_MODELS[validated_data.pop("target_type")]
        target_id = validated_data.pop("target_id")
        return Report.objects.create(
            reporter=self.context["request"].user,
            content_type=ContentType.objects.get_for_model(model),
            object_id=target_id,
            **validated_data,
        )


class ReportSerializer(serializers.ModelSerializer):
    target_type = serializers.CharField(source="content_type.model", read_only=True)
    target_repr = serializers.SerializerMethodField()
    reporter_email = serializers.CharField(source="reporter.email", read_only=True)

    class Meta:
        model = Report
        fields = [
            "id",
            "reporter_email",
            "target_type",
            "object_id",
            "target_repr",
            "reason",
            "description",
            "status",
            "reviewed_by",
            "reviewed_at",
            "resolution_notes",
            "created_at",
        ]
        read_only_fields = fields

    def get_target_repr(self, obj):
        return str(obj.target) if obj.target else "(removido)"
