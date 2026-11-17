from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/locations/", include("apps.locations.urls")),
    path("api/v1/missing-persons/", include("apps.missing_persons.urls")),
    path("api/v1/found-persons/", include("apps.found_persons.urls")),
    path("api/v1/sightings/", include("apps.sightings.urls")),
    path("api/v1/engagement/", include("apps.engagement.urls")),
    path("api/v1/chat/", include("apps.chat.urls")),
    path("api/v1/search/", include("apps.search.urls")),
    path("api/v1/reports/", include("apps.reports.urls")),
    path("api/v1/moderation/", include("apps.moderation.urls")),
    path("api/v1/notifications/", include("apps.notifications.urls")),
    path("api/v1/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/v1/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    # Public pages behind shared case links (link previews + landing page).
    path("c/", include("apps.engagement.share_urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
