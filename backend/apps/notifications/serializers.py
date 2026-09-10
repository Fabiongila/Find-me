from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    case_type = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            "id",
            "notification_type",
            "title",
            "body",
            "case_type",
            "object_id",
            "read_at",
            "created_at",
        ]
        read_only_fields = fields

    def get_case_type(self, obj):
        return obj.content_type.model if obj.content_type else None
