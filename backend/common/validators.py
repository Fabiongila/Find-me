import io

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import InMemoryUploadedFile
from PIL import Image

MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}


def validate_image_upload(uploaded_file):
    if uploaded_file.size > MAX_UPLOAD_SIZE_BYTES:
        raise ValidationError("A imagem não pode exceder 5MB.")
    if uploaded_file.content_type not in ALLOWED_CONTENT_TYPES:
        raise ValidationError("Formato de imagem não suportado. Use JPEG, PNG ou WebP.")
    try:
        image = Image.open(uploaded_file)
        image.verify()
    except Exception as exc:
        raise ValidationError("Ficheiro de imagem inválido ou corrompido.") from exc
    uploaded_file.seek(0)


def strip_image_metadata(uploaded_file):
    """Re-encodes the image without EXIF/GPS metadata so a photo never leaks
    the exact location or device of whoever captured it.
    """
    uploaded_file.seek(0)
    image = Image.open(uploaded_file)
    # JPEG has no alpha channel, so flatten transparent images onto white.
    if image.mode in ("RGBA", "LA") or (image.mode == "P" and "transparency" in image.info):
        rgba = image.convert("RGBA")
        image = Image.new("RGB", rgba.size, (255, 255, 255))
        image.paste(rgba, mask=rgba.getchannel("A"))
    elif image.mode != "RGB":
        image = image.convert("RGB")

    clean_data = list(image.getdata())
    clean_image = Image.new(image.mode, image.size)
    clean_image.putdata(clean_data)

    buffer = io.BytesIO()
    clean_image.save(buffer, format="JPEG", quality=88)
    buffer.seek(0)

    return InMemoryUploadedFile(
        buffer,
        field_name=uploaded_file.field_name if hasattr(uploaded_file, "field_name") else None,
        name=f"{uploaded_file.name.rsplit('.', 1)[0]}.jpg",
        content_type="image/jpeg",
        size=buffer.getbuffer().nbytes,
        charset=None,
    )
