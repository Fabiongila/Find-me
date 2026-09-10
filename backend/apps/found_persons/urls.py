from rest_framework.routers import DefaultRouter

from .views import FoundPersonViewSet

app_name = "found_persons"

router = DefaultRouter()
router.register("", FoundPersonViewSet, basename="found-person")

urlpatterns = router.urls
