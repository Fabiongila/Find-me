from rest_framework.routers import DefaultRouter

from .views import MissingPersonViewSet

app_name = "missing_persons"

router = DefaultRouter()
router.register("", MissingPersonViewSet, basename="missing-person")

urlpatterns = router.urls
