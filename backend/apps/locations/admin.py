from django.contrib import admin

from .models import Location


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ["id", "province", "municipality", "neighborhood", "is_exact_public"]
    list_filter = ["province", "is_exact_public"]
    search_fields = ["province", "municipality", "neighborhood", "address"]
