"""Share posters for cases, rendered server-side so the in-app preview, the image
shared to Instagram/Facebook Stories and the link preview are always identical.

Only municipality and province are ever printed: exact addresses and coordinates
stay out of the poster, the same rule the API applies to minors.
"""

import io
from dataclasses import dataclass
from pathlib import Path

from django.http import Http404
from PIL import Image, ImageDraw, ImageFont, ImageOps

from apps.found_persons.models import FoundPerson
from apps.missing_persons.models import MissingPerson

FONTS_DIR = Path(__file__).resolve().parent / "fonts"

FONT_FILES = {
    "Regular": "PlusJakartaSans_400Regular.ttf",
    "SemiBold": "PlusJakartaSans_600SemiBold.ttf",
    "ExtraBold": "PlusJakartaSans_800ExtraBold.ttf",
}

# Format name -> canvas size. "og" is the 1.91:1 size used by link previews.
FORMATS = {"story": (1080, 1920), "post": (1080, 1080), "og": (1200, 630)}

SURFACE = "#fff8f6"
SURFACE_LOW = "#f5ecea"
ON_SURFACE = "#1e1b1a"
ON_SURFACE_VARIANT = "#564338"
OUTLINE = "#ddc1b3"
URGENT = "#9f3000"  # tertiary: active missing-person cases
CARE = "#903f00"  # primary: people found and still unidentified
HAPPY = "#006c49"  # secondary: resolved cases

MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]
AGE_BRACKETS = {"child": "Criança", "teen": "Jovem", "adult": "Adulto", "elderly": "Idoso"}
SEX_LABELS = {"female": "Feminino", "male": "Masculino"}


@dataclass
class CaseSummary:
    case_type: str
    case_id: int
    kicker: str
    label: str
    accent: str
    name: str
    facts: list[str]
    place: str
    when: str
    detail: str
    call_to_action: str
    photo_data: bytes | None
    initials: str


def get_case(case_type, case_id):
    """Public cases only: rejected cases are never shareable."""
    model = {"missing": MissingPerson, "found": FoundPerson}.get(case_type)
    if model is None:
        raise Http404
    case = model.objects.filter(pk=case_id).exclude(status=model.Status.REJECTED).first()
    if case is None:
        raise Http404
    return case


def summarize(case_type, case):
    photo = case.photos.filter(is_primary=True).first() or case.photos.first()
    photo_data = _read_photo(photo)

    if case_type == "missing":
        location = case.last_seen_location
        active = case.status == MissingPerson.Status.ACTIVE
        facts = [f"{case.age} anos"]
        if case.sex in SEX_LABELS:
            facts.append(SEX_LABELS[case.sex])
        return CaseSummary(
            case_type=case_type,
            case_id=case.pk,
            kicker="AJUDE A ENCONTRAR" if active else "OBRIGADO PELA AJUDA",
            label="DESAPARECIDO" if active else "ENCONTRADO",
            accent=URGENT if active else HAPPY,
            name=case.full_name,
            facts=facts,
            place=_place(location),
            when=f"Desde {_date(case.disappeared_at)}" if active else f"Localizado a {_date(case.located_at or case.updated_at)}",
            detail=case.clothing_description or case.physical_description,
            call_to_action="Viu esta pessoa? Envie uma pista no Find-Me." if active else "Juntos reencontramos quem amamos.",
            photo_data=photo_data,
            initials=_initials(case.full_name),
        )

    location = case.found_location
    active = case.status == FoundPerson.Status.FOUND_ACTIVE
    facts = [f"{case.approximate_age} anos (aprox.)" if case.approximate_age else AGE_BRACKETS.get(case.age_bracket, "")]
    if case.sex in SEX_LABELS:
        facts.append(SEX_LABELS[case.sex])
    return CaseSummary(
        case_type=case_type,
        case_id=case.pk,
        kicker="AJUDE A IDENTIFICAR" if active else "OBRIGADO PELA AJUDA",
        label="PESSOA ENCONTRADA" if active else "REENCONTRADO",
        accent=CARE if active else HAPPY,
        name=case.display_name,
        facts=[fact for fact in facts if fact],
        place=_place(location),
        when=f"Encontrado a {_date(case.found_at)}",
        detail=case.clothing_description,
        call_to_action="Reconhece esta pessoa? Contacte-nos no Find-Me." if active else "Juntos reencontramos quem amamos.",
        photo_data=photo_data,
        # Unidentified people have no real name, so show "?" rather than initials.
        initials=_initials(case.stated_name) if case.stated_name else "?",
    )


def _read_photo(photo):
    """Reads through the storage backend, so it works on local disk and on S3/B2."""
    if not photo or not photo.image:
        return None
    try:
        with photo.image.open("rb") as file:
            return file.read()
    except OSError:
        return None


def render_card(summary, card_format, share_url):
    width, height = FORMATS[card_format]
    canvas = Image.new("RGB", (width, height), SURFACE)
    if card_format == "story":
        _render_vertical(canvas, summary, share_url)
    else:
        _render_horizontal(canvas, summary, share_url)
    buffer = io.BytesIO()
    canvas.save(buffer, format="PNG", optimize=True)
    return buffer.getvalue()


def _render_vertical(canvas, s, share_url):
    width, height = canvas.size
    draw = ImageDraw.Draw(canvas)
    margin = 72

    # Header band
    draw.rectangle((0, 0, width, 300), fill=s.accent)
    draw.text((margin, 92), s.kicker, font=_font("SemiBold", 40), fill="#ffffffcc")
    label_size = _fit_size(draw, s.label, "ExtraBold", 110, width - 2 * margin)
    draw.text((margin, 140), s.label, font=_font("ExtraBold", label_size), fill="white")

    # Photo
    photo_box = (margin, 360, width - margin, 360 + 860)
    _paste_photo(canvas, s, photo_box, radius=48)

    y = photo_box[3] + 56
    name_size = _fit_size(draw, s.name, "ExtraBold", 84, width - 2 * margin, min_size=56)
    for line in _wrap(draw, s.name, _font("ExtraBold", name_size), width - 2 * margin)[:2]:
        draw.text((margin, y), line, font=_font("ExtraBold", name_size), fill=ON_SURFACE)
        y += int(name_size * 1.15)

    y += 16
    y = _fact_rows(draw, s, margin, y, width - 2 * margin, size=40)

    # Call to action
    cta_top = height - 330
    draw.rounded_rectangle((margin, cta_top, width - margin, cta_top + 150), radius=32, fill=s.accent)
    cta_lines = _wrap(draw, s.call_to_action, _font("SemiBold", 40), width - 2 * margin - 80)[:2]
    cta_y = cta_top + 75 - len(cta_lines) * 26
    for line in cta_lines:
        draw.text((width // 2, cta_y + 24), line, font=_font("SemiBold", 40), fill="white", anchor="mm")
        cta_y += 52

    _footer(draw, s, share_url, width, height - 120, size=34)


def _render_horizontal(canvas, s, share_url):
    width, height = canvas.size
    draw = ImageDraw.Draw(canvas)
    scale = height / 630
    margin = int(48 * scale)
    photo_width = int(width * 0.42)

    _paste_photo(canvas, s, (0, 0, photo_width, height), radius=0)
    draw.rectangle((photo_width, 0, photo_width + int(12 * scale), height), fill=s.accent)

    left = photo_width + int(12 * scale) + margin
    text_width = width - left - margin
    y = margin
    draw.text((left, y), s.kicker, font=_font("SemiBold", int(22 * scale)), fill=s.accent)
    y += int(34 * scale)
    label_size = _fit_size(draw, s.label, "ExtraBold", int(60 * scale), text_width)
    draw.text((left, y), s.label, font=_font("ExtraBold", label_size), fill=s.accent)
    y += int(label_size * 1.3)

    name_size = _fit_size(draw, s.name, "ExtraBold", int(44 * scale), text_width, min_size=int(30 * scale))
    for line in _wrap(draw, s.name, _font("ExtraBold", name_size), text_width)[:2]:
        draw.text((left, y), line, font=_font("ExtraBold", name_size), fill=ON_SURFACE)
        y += int(name_size * 1.15)

    y += int(12 * scale)
    _fact_rows(draw, s, left, y, text_width, size=int(24 * scale), max_detail_lines=2)

    _footer(draw, s, share_url, width, height - margin - int(10 * scale), size=int(20 * scale), left=left)


def _fact_rows(draw, s, x, y, max_width, size, max_detail_lines=3):
    rows = [" · ".join(s.facts), s.place, s.when]
    for row in rows:
        if not row:
            continue
        draw.ellipse((x, y + size * 0.35, x + size * 0.4, y + size * 0.75), fill=s.accent)
        draw.text((x + size * 0.8, y), row, font=_font("SemiBold", size), fill=ON_SURFACE)
        y += int(size * 1.5)
    if s.detail:
        y += int(size * 0.3)
        for line in _wrap(draw, s.detail, _font("Regular", size), max_width)[:max_detail_lines]:
            draw.text((x, y), line, font=_font("Regular", size), fill=ON_SURFACE_VARIANT)
            y += int(size * 1.35)
    return y


def _footer(draw, s, share_url, width, y, size, left=None):
    brand_font = _font("ExtraBold", size)
    link = share_url.split("://", 1)[-1]
    if left is None:
        draw.text((width // 2, y), "Find-Me Angola", font=brand_font, fill=ON_SURFACE, anchor="mm")
        draw.text((width // 2, y + size * 1.4), link, font=_font("Regular", int(size * 0.85)), fill=ON_SURFACE_VARIANT, anchor="mm")
    else:
        draw.text((left, y - size * 1.4), "Find-Me Angola", font=brand_font, fill=ON_SURFACE)
        draw.text((left, y), link, font=_font("Regular", int(size * 0.85)), fill=ON_SURFACE_VARIANT)


def _paste_photo(canvas, s, box, radius):
    left, top, right, bottom = box
    size = (right - left, bottom - top)
    if s.photo_data:
        with Image.open(io.BytesIO(s.photo_data)) as source:
            photo = ImageOps.fit(ImageOps.exif_transpose(source).convert("RGB"), size, Image.LANCZOS)
    else:
        photo = Image.new("RGB", size, SURFACE_LOW)
        draw = ImageDraw.Draw(photo)
        draw.text((size[0] // 2, size[1] // 2), s.initials, font=_font("ExtraBold", min(size) // 3), fill=OUTLINE, anchor="mm")

    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0], size[1]), radius=radius, fill=255)
    canvas.paste(photo, (left, top), mask)


def _font(weight, size):
    return ImageFont.truetype(str(FONTS_DIR / FONT_FILES[weight]), max(int(size), 8))


def _fit_size(draw, text, weight, size, max_width, min_size=None):
    """Largest size <= `size` at which `text` fits on one line (down to min_size)."""
    min_size = min_size or int(size * 0.5)
    while size > min_size and draw.textlength(text, font=_font(weight, size)) > max_width:
        size -= 2
    return size


def _wrap(draw, text, font, max_width):
    lines, current = [], ""
    for word in text.split():
        candidate = f"{current} {word}".strip()
        if draw.textlength(candidate, font=font) <= max_width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _initials(name):
    return "".join(part[0] for part in name.split()[:2]).upper() or "?"


def _place(location):
    return ", ".join(part for part in (location.municipality, location.province) if part)


def _date(value):
    return f"{value.day} {MONTHS[value.month - 1]} {value.year}" if value else ""
