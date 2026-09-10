from django.urls import path

from .views import ProvinceListView

app_name = "locations"

urlpatterns = [
    path("provinces/", ProvinceListView.as_view(), name="provinces"),
]
