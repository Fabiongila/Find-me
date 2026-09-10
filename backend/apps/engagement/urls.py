from django.urls import path

from .views import FollowCaseView, MyFollowedCasesView, ShareCaseView

app_name = "engagement"

urlpatterns = [
    path("cases/<str:case_type>/<int:case_id>/follow/", FollowCaseView.as_view(), name="follow-case"),
    path("cases/<str:case_type>/<int:case_id>/share/", ShareCaseView.as_view(), name="share-case"),
    path("my-follows/", MyFollowedCasesView.as_view(), name="my-follows"),
]
