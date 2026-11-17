from django.urls import path, register_converter

from .share_views import share_card, share_page


class CaseTypeConverter:
    regex = "missing|found"

    def to_python(self, value):
        return value

    def to_url(self, value):
        return value


register_converter(CaseTypeConverter, "case_type")

app_name = "share"

urlpatterns = [
    path("<case_type:case_type>/<int:case_id>/", share_page, name="page"),
    path("<case_type:case_type>/<int:case_id>/card.png", share_card, name="card"),
]
