import django_filters as filters

from .models import FoundPerson


class FoundPersonFilter(filters.FilterSet):
    name = filters.CharFilter(field_name="stated_name", lookup_expr="icontains")
    province = filters.CharFilter(field_name="found_location__province", lookup_expr="iexact")
    municipality = filters.CharFilter(field_name="found_location__municipality", lookup_expr="iexact")
    neighborhood = filters.CharFilter(field_name="found_location__neighborhood", lookup_expr="icontains")
    date_from = filters.DateFilter(field_name="found_at", lookup_expr="gte")
    date_to = filters.DateFilter(field_name="found_at", lookup_expr="lte")

    class Meta:
        model = FoundPerson
        fields = ["name", "sex", "age_bracket", "status", "province", "municipality", "neighborhood"]
