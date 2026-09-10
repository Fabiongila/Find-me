from django.urls import path

from .views import BlockUserView, ResolveReportView, UnblockUserView

app_name = "moderation"

urlpatterns = [
    path("reports/<int:report_id>/resolve/", ResolveReportView.as_view(), name="resolve-report"),
    path("users/<int:user_id>/block/", BlockUserView.as_view(), name="block-user"),
    path("users/<int:user_id>/unblock/", UnblockUserView.as_view(), name="unblock-user"),
]
