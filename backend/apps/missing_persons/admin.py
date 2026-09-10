from django.contrib import admin

from .models import MissingPerson, MissingPersonPhoto


class MissingPersonPhotoInline(admin.TabularInline):
    model = MissingPersonPhoto
    extra = 0


@admin.register(MissingPerson)
class MissingPersonAdmin(admin.ModelAdmin):
    list_display = ["full_name", "age", "status", "disappeared_at", "created_by", "created_at"]
    list_filter = ["status", "sex"]
    search_fields = ["full_name", "nickname"]
    inlines = [MissingPersonPhotoInline]
    readonly_fields = ["share_count", "created_at", "updated_at"]
