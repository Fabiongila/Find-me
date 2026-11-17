"""Public, login-free pages for shared case links.

Social networks fetch these URLs to build the link preview (Open Graph), and
people without the app land here after tapping a shared link.
"""

from django.conf import settings
from django.http import Http404, HttpResponse
from django.shortcuts import render

from .share_card import FORMATS, get_case, render_card, summarize


def share_url(request, case_type, case_id):
    base = settings.PUBLIC_BASE_URL or request.build_absolute_uri("/").rstrip("/")
    return f"{base}/c/{case_type}/{case_id}/"


def share_page(request, case_type, case_id):
    summary = summarize(case_type, get_case(case_type, case_id))
    url = share_url(request, case_type, case_id)
    context = {
        "s": summary,
        "share_url": url,
        "og_image": f"{url}card.png?format=og",
        "story_image": f"{url}card.png?format=story",
        "description": " · ".join([*summary.facts, summary.place, summary.when]),
        "app_link": f"findme://{case_type}/{case_id}",
    }
    return render(request, "engagement/share_page.html", context)


def share_card(request, case_type, case_id):
    card_format = request.GET.get("format", "story")
    if card_format not in FORMATS:
        raise Http404
    summary = summarize(case_type, get_case(case_type, case_id))
    png = render_card(summary, card_format, share_url(request, case_type, case_id))
    response = HttpResponse(png, content_type="image/png")
    response["Cache-Control"] = "public, max-age=300"
    if request.GET.get("download"):
        response["Content-Disposition"] = f'attachment; filename="find-me-{case_type}-{case_id}-{card_format}.png"'
    # The web app fetches the poster to share it as a file, so allow cross-origin reads.
    response["Access-Control-Allow-Origin"] = "*"
    return response
