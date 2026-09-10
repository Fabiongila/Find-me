from django.contrib.contenttypes.models import ContentType
from django.http import Http404
from django.shortcuts import get_object_or_404
from rest_framework import permissions
from rest_framework.views import APIView

from apps.found_persons.models import FoundPerson
from apps.found_persons.serializers import FoundPersonListSerializer
from apps.missing_persons.models import MissingPerson
from apps.missing_persons.serializers import MissingPersonListSerializer
from common.responses import success

from .models import CaseFollow

CASE_MODELS = {
    "missing": (MissingPerson, MissingPersonListSerializer),
    "found": (FoundPerson, FoundPersonListSerializer),
}


def _resolve_case(case_type, case_id):
    entry = CASE_MODELS.get(case_type)
    if not entry:
        raise Http404("Tipo de caso desconhecido.")
    model, serializer_class = entry
    return get_object_or_404(model, pk=case_id), serializer_class


class FollowCaseView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, case_type, case_id):
        case, _ = _resolve_case(case_type, case_id)
        content_type = ContentType.objects.get_for_model(case)
        follow, created = CaseFollow.objects.get_or_create(
            user=request.user, content_type=content_type, object_id=case.id
        )
        if not created:
            follow.delete()
            return success({"following": False})
        return success({"following": True})


class ShareCaseView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, case_type, case_id):
        case, _ = _resolve_case(case_type, case_id)
        case.share_count = case.share_count + 1
        case.save(update_fields=["share_count"])
        return success({"share_count": case.share_count})


class MyFollowedCasesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        results = []
        for follow in CaseFollow.objects.filter(user=request.user).select_related("content_type"):
            case = follow.case
            if case is None:
                continue
            case_type = "missing" if isinstance(case, MissingPerson) else "found"
            _, serializer_class = CASE_MODELS[case_type]
            results.append({"case_type": case_type, "case": serializer_class(case, context={"request": request}).data})
        return success(results)
