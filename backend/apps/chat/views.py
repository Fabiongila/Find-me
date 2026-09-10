from django.contrib.contenttypes.models import ContentType
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.found_persons.models import FoundPerson
from apps.missing_persons.models import MissingPerson
from apps.notifications.models import Notification
from apps.notifications.services import notify
from common.responses import success

from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer

CASE_MODELS = {"missing": MissingPerson, "found": FoundPerson}


class ConversationViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Conversation.objects.filter(Q(initiator=user) | Q(case_owner=user)).select_related("content_type")

    def create(self, request, *args, **kwargs):
        case_type = request.data.get("case_type")
        case_id = request.data.get("case_id")
        model = CASE_MODELS.get(case_type)
        if not model:
            raise ValidationError({"case_type": "Deve ser 'missing' ou 'found'."})
        case = get_object_or_404(model, pk=case_id)
        if case.created_by_id == request.user.id:
            raise ValidationError("Não pode iniciar uma conversa consigo mesmo sobre o seu próprio caso.")

        conversation, _ = Conversation.objects.get_or_create(
            content_type=ContentType.objects.get_for_model(case),
            object_id=case.id,
            initiator=request.user,
            defaults={"case_owner": case.created_by},
        )
        return success(ConversationSerializer(conversation).data, status=201)

    def _get_conversation(self, pk, user):
        conversation = get_object_or_404(Conversation, pk=pk)
        if not conversation.is_participant(user):
            raise PermissionDenied("Não tem acesso a esta conversa.")
        return conversation

    @action(detail=True, methods=["get", "post"])
    def messages(self, request, pk=None):
        conversation = self._get_conversation(pk, request.user)

        if request.method == "POST":
            serializer = MessageSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            message = serializer.save(conversation=conversation, sender=request.user)
            conversation.save(update_fields=["updated_at"])
            recipient = conversation.case_owner if request.user.id == conversation.initiator_id else conversation.initiator
            notify(
                recipient=recipient,
                notification_type=Notification.NotificationType.CHAT_MESSAGE,
                title="Nova mensagem no chat",
                body=message.text[:200],
                related_object=conversation,
            )
            return success(MessageSerializer(message).data, status=201)

        unread = conversation.messages.exclude(sender=request.user).filter(read_at__isnull=True)
        unread.update(read_at=timezone.now())
        return success(MessageSerializer(conversation.messages.all(), many=True).data)
