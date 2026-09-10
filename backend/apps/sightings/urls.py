from rest_framework.routers import DefaultRouter

from .views import SightingViewSet

app_name = "sightings"

router = DefaultRouter()
router.register("", SightingViewSet, basename="sighting")

urlpatterns = router.urls
