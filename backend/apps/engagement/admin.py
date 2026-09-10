from django.contrib import admin

from .models import CaseFollow


@admin.register(CaseFollow)
class CaseFollowAdmin(admin.ModelAdmin):
    list_display = ["user", "content_type", "object_id", "created_at"]
