from rest_framework import serializers

from common.validators import strip_image_metadata, validate_image_upload

from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "conversation", "sender", "text", "image", "read_at", "created_at"]
        read_only_fields = ["id", "conversation", "sender", "read_at", "created_at"]

    def validate_image(self, value):
        if value:
            validate_image_upload(value)
            return strip_image_metadata(value)
        return value

    def validate(self, attrs):
        if not attrs.get("text") and not attrs.get("image"):
            raise serializers.ValidationError("A mensagem precisa de texto ou de uma imagem.")
        return attrs


class ConversationSerializer(serializers.ModelSerializer):
    case_type = serializers.SerializerMethodField()
    case_id = serializers.IntegerField(source="object_id", read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ["id", "case_type", "case_id", "initiator", "case_owner", "last_message", "created_at"]
        read_only_fields = fields

    def get_case_type(self, obj):
        return obj.content_type.model

    def get_last_message(self, obj):
        message = obj.messages.order_by("-created_at").first()
        return MessageSerializer(message).data if message else None
