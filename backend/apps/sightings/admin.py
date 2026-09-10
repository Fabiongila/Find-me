from django.contrib import admin

from .models import Sighting


@admin.register(Sighting)
class SightingAdmin(admin.ModelAdmin):
    list_display = ["id", "reporter", "missing_person", "found_person", "seen_at", "is_hidden"]
    list_filter = ["is_hidden"]
    search_fields = ["description", "location_description"]
