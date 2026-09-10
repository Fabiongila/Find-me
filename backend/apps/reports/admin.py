from django.contrib import admin

from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ["id", "reporter", "content_type", "object_id", "reason", "status", "created_at"]
    list_filter = ["status", "reason"]
