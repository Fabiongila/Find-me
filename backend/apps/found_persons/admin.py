from django.contrib import admin

from .models import FoundPerson, FoundPersonPhoto


class FoundPersonPhotoInline(admin.TabularInline):
    model = FoundPersonPhoto
    extra = 0


@admin.register(FoundPerson)
class FoundPersonAdmin(admin.ModelAdmin):
    list_display = ["display_name", "age_bracket", "status", "found_at", "created_by", "created_at"]
    list_filter = ["status", "age_bracket", "sex"]
    search_fields = ["stated_name"]
    inlines = [FoundPersonPhotoInline]
    readonly_fields = ["share_count", "created_at", "updated_at"]
