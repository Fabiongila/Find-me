import django_filters as filters

from .models import MissingPerson


class MissingPersonFilter(filters.FilterSet):
    name = filters.CharFilter(field_name="full_name", lookup_expr="icontains")
    age_min = filters.NumberFilter(field_name="age", lookup_expr="gte")
    age_max = filters.NumberFilter(field_name="age", lookup_expr="lte")
    province = filters.CharFilter(field_name="last_seen_location__province", lookup_expr="iexact")
    municipality = filters.CharFilter(field_name="last_seen_location__municipality", lookup_expr="iexact")
    neighborhood = filters.CharFilter(field_name="last_seen_location__neighborhood", lookup_expr="icontains")
    date_from = filters.DateFilter(field_name="disappeared_at", lookup_expr="gte")
    date_to = filters.DateFilter(field_name="disappeared_at", lookup_expr="lte")

    class Meta:
        model = MissingPerson
        fields = ["name", "sex", "status", "province", "municipality", "neighborhood", "age_min", "age_max"]
