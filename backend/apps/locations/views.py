from rest_framework.permissions import AllowAny
from rest_framework.views import APIView

from common.responses import success

from .models import Location


class ProvinceListView(APIView):
    """Distinct province/municipality combinations already in use, so the
    mobile app can power filter dropdowns without an external geocoding API.
    """

    permission_classes = [AllowAny]

    def get(self, request):
        rows = Location.objects.values_list("province", "municipality").distinct().order_by("province", "municipality")
        provinces: dict[str, list[str]] = {}
        for province, municipality in rows:
            provinces.setdefault(province, [])
            if municipality and municipality not in provinces[province]:
                provinces[province].append(municipality)
        return success([{"province": p, "municipalities": m} for p, m in provinces.items()])
