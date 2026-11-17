"""Bulk demo data used by `seed_demo_data`.

Kept apart from the command so the hand-written showcase cases stay readable.
All bulk cases belong to the `voluntario*@example.com` accounts. A re-run skips
the bulk step when those cases already exist, and `reset=True` deletes them first
so they are generated again from the same fixed random seed.
"""

import io
import random
from datetime import timedelta

from django.contrib.contenttypes.models import ContentType
from django.core.files.base import ContentFile
from PIL import Image, ImageDraw, ImageFont

from apps.accounts.models import User
from apps.engagement.models import CaseFollow
from apps.found_persons.models import FoundPerson, FoundPersonPhoto
from apps.locations.models import Location
from apps.missing_persons.models import MissingPerson, MissingPersonPhoto
from apps.sightings.models import Sighting

DEMO_PASSWORD = "demo1234"

MALE_NAMES = [
    "Adilson", "Belarmino", "Domingos", "Edvaldo", "Fernando", "Gaspar", "Hélder", "Isaías", "Jacinto",
    "Kiluanji", "Lucas", "Mário", "Nelson", "Osvaldo", "Paulo", "Quintino", "Rui", "Sebastião", "Tomás", "Valter",
]
FEMALE_NAMES = [
    "Adelina", "Beatriz", "Celeste", "Delfina", "Esperança", "Filomena", "Graciete", "Helena", "Isabel", "Joana",
    "Kátia", "Luzia", "Madalena", "Nzinga", "Odete", "Paula", "Rosa", "Suzana", "Teresa", "Vitória",
]
SURNAMES = [
    "Afonso", "Bento", "Cassoma", "Chipenda", "Dala", "Eduardo", "Fortunato", "Gomes", "Kambundo", "Kiala",
    "Lukamba", "Mbala", "Neto", "Ngola", "Pascoal", "Quissanga", "Sapalo", "Tchimuku", "Vunge", "Zua",
]

# (province, municipality, neighborhood, address, latitude, longitude)
PLACES = [
    ("Luanda", "Luanda", "Ingombota", "Marginal de Luanda", -8.8130, 13.2340),
    ("Luanda", "Luanda", "Maianga", "Largo da Maianga", -8.8270, 13.2330),
    ("Luanda", "Cazenga", "Hoji-ya-Henda", "Mercado do Asa Branca", -8.8280, 13.2930),
    ("Luanda", "Viana", "Estalagem", "Paragem da Estalagem", -8.8920, 13.3480),
    ("Luanda", "Cacuaco", "Kifangondo", "Ponte de Kifangondo", -8.7600, 13.4380),
    ("Luanda", "Belas", "Benfica", "Mercado do Benfica", -8.9500, 13.1900),
    ("Luanda", "Talatona", "Talatona", "Centro comercial", -8.9170, 13.1830),
    ("Luanda", "Kilamba Kiaxi", "Golfe", "Hospital do Golfe", -8.8780, 13.2610),
    ("Bengo", "Dande", "Caxito", "Mercado de Caxito", -8.5780, 13.6640),
    ("Benguela", "Benguela", "Centro", "Praia Morena", -12.5760, 13.4050),
    ("Benguela", "Lobito", "Compão", "Porto do Lobito", -12.3500, 13.5400),
    ("Huambo", "Huambo", "Cidade Baixa", "Mercado da Alemanha", -12.7700, 15.7300),
    ("Huíla", "Lubango", "Mapunda", "Paragem da Mapunda", -14.9300, 13.5000),
    ("Bié", "Kuito", "Centro", "Mercado do Kuito", -12.3800, 16.9300),
    ("Malanje", "Malanje", "Maxinde", "Estação ferroviária", -9.5400, 16.3400),
    ("Uíge", "Uíge", "Candombe", "Mercado do Uíge", -7.6100, 15.0600),
    ("Cabinda", "Cabinda", "Lombo-Lombo", "Largo do Ambiente", -5.5600, 12.1900),
    ("Namibe", "Moçâmedes", "Praia Amélia", "Avenida Eduardo Mondlane", -15.1900, 12.1500),
    ("Cuanza Sul", "Sumbe", "Centro", "Terminal rodoviário", -11.2060, 13.8440),
    ("Lunda Norte", "Dundo", "Centro", "Mercado do Dundo", -7.3800, 20.8300),
]

PHYSICAL = [
    "Estatura baixa, magro, cabelo curto.",
    "Alta, cabelo entrançado, sinal no queixo.",
    "Usa óculos de armação preta.",
    "Cicatriz no braço esquerdo.",
    "Fala português e umbundu, um pouco tímido.",
    "Tem um dente da frente partido.",
    "Cabelo grisalho, caminha devagar.",
    "Corpo atlético, tatuagem pequena no pulso.",
]
CLOTHING = [
    "Camisola vermelha e calças de ganga.",
    "Vestido florido e chinelos brancos.",
    "Uniforme escolar azul e mochila preta.",
    "T-shirt do Petro de Luanda e calções.",
    "Pano tradicional amarelo e lenço na cabeça.",
    "Casaco cinzento e sapatilhas brancas.",
    "Camisa às riscas e calças castanhas.",
]
CIRCUMSTANCES = [
    "Saiu de casa de manhã para ir ao mercado e não regressou.",
    "Foi vista pela última vez à saída da escola.",
    "Separou-se da família durante a confusão na paragem do autocarro.",
    "Tem dificuldades de memória e pode ter-se desorientado.",
    "Viajou para visitar familiares e nunca chegou ao destino.",
    "Saiu para brincar com amigos no bairro ao fim da tarde.",
]
CLOSING_MESSAGES = [
    "Obrigado a todos os vizinhos que partilharam! Já está em casa, são e salvo.",
    "Encontrado graças a uma pista enviada pela comunidade. Muito obrigado!",
    "A família agradece de coração a todos os que ajudaram na procura.",
]
SIGHTING_TEXTS = [
    "Acho que vi esta pessoa perto da paragem, parecia perdida.",
    "Uma pessoa com a mesma roupa passou pela minha banca no mercado.",
    "Vi alguém parecido a entrar num candongueiro em direção ao centro.",
    "Estava sentada sozinha junto à igreja durante a tarde.",
]
PHOTO_COLORS = ["#8C4A2F", "#2F5D8C", "#3E7C4F", "#7A3E8C", "#B5662B", "#4F5B66"]


def seed_bulk(stdout, now, missing_count, found_count, with_photos, reset=False):
    volunteers = User.objects.filter(email__startswith="voluntario", email__endswith="@example.com")
    if reset:
        _delete_bulk(volunteers)
    elif MissingPerson.objects.filter(created_by__in=volunteers).exists():
        stdout.write("Dados em massa já existem; use --reset para os gerar de novo.")
        return

    rng = random.Random(2026)
    users = [_user(f"voluntario{i}@example.com", rng.choice(MALE_NAMES + FEMALE_NAMES), rng.choice(SURNAMES)) for i in range(1, 11)]

    missing_cases = []
    for _ in range(missing_count):
        sex = rng.choice([MissingPerson.Sex.MALE, MissingPerson.Sex.FEMALE])
        full_name = _full_name(rng, sex == MissingPerson.Sex.MALE)
        age = rng.choice([rng.randint(3, 12), rng.randint(13, 17), rng.randint(18, 60), rng.randint(61, 85)])
        status = rng.choices(
            [MissingPerson.Status.ACTIVE, MissingPerson.Status.LOCATED, MissingPerson.Status.CLOSED], weights=[7, 1, 2]
        )[0]
        disappeared_at = now - timedelta(days=rng.randint(0, 45), hours=rng.randint(0, 23))
        located_at = disappeared_at + timedelta(days=rng.randint(1, 5)) if status != MissingPerson.Status.ACTIVE else None
        person = MissingPerson.objects.create(
            created_by=rng.choice(users),
            status=status,
            age=age,
            sex=sex,
            disappeared_at=disappeared_at,
            last_seen_location=_location(rng),
            physical_description=rng.choice(PHYSICAL),
            clothing_description=rng.choice(CLOTHING),
            additional_info=rng.choice(CIRCUMSTANCES),
            share_count=rng.randint(0, 500),
            located_at=located_at,
            closed_at=located_at + timedelta(days=1) if status == MissingPerson.Status.CLOSED else None,
            closing_message=rng.choice(CLOSING_MESSAGES) if status == MissingPerson.Status.CLOSED else "",
        )
        if with_photos:
            MissingPersonPhoto.objects.create(person=person, image=_photo(full_name, rng), is_primary=True)
        missing_cases.append(person)

    for _ in range(found_count):
        bracket = rng.choice(list(FoundPerson.AgeBracket))
        sex = rng.choice([FoundPerson.Sex.MALE, FoundPerson.Sex.FEMALE, FoundPerson.Sex.UNSPECIFIED])
        # Many found people cannot say their name, which is realistic for children and disoriented elders.
        stated_name = _full_name(rng, sex == FoundPerson.Sex.MALE) if rng.random() < 0.6 else ""
        status = rng.choices(
            [FoundPerson.Status.FOUND_ACTIVE, FoundPerson.Status.IDENTIFIED, FoundPerson.Status.REUNITED], weights=[6, 2, 2]
        )[0]
        found_at = now - timedelta(days=rng.randint(0, 30), hours=rng.randint(0, 23))
        person = FoundPerson.objects.create(
            stated_name=stated_name,
            created_by=rng.choice(users),
            status=status,
            found_at=found_at,
            found_location=_location(rng),
            age_bracket=bracket,
            sex=sex,
            approximate_age=_approximate_age(rng, bracket),
            clothing_description=rng.choice(CLOTHING),
            physical_state=rng.sample([state.value for state in FoundPerson.PhysicalState], k=rng.randint(1, 2)),
            additional_info=rng.choice(CIRCUMSTANCES),
            shelter_status=rng.choice(list(FoundPerson.ShelterStatus)),
            commitment_confirmed=True,
            share_count=rng.randint(0, 300),
            identified_at=found_at + timedelta(days=1) if status != FoundPerson.Status.FOUND_ACTIVE else None,
            reunited_at=found_at + timedelta(days=2) if status == FoundPerson.Status.REUNITED else None,
        )
        if with_photos:
            FoundPersonPhoto.objects.create(person=person, image=_photo(stated_name or "?", rng), is_primary=True)

    missing_type = ContentType.objects.get_for_model(MissingPerson)
    for person in missing_cases:
        if person.status != MissingPerson.Status.ACTIVE:
            continue
        for reporter in rng.sample(users, k=rng.randint(0, 3)):
            if reporter == person.created_by:
                continue
            Sighting.objects.create(
                missing_person=person,
                reporter=reporter,
                description=rng.choice(SIGHTING_TEXTS),
                location_description=rng.choice(PLACES)[3],
                seen_at=person.disappeared_at + timedelta(hours=rng.randint(1, 48)),
                contact_phone=f"9{rng.randint(20000000, 99999999)}",
            )
        for follower in rng.sample(users, k=rng.randint(0, 4)):
            CaseFollow.objects.get_or_create(user=follower, content_type=missing_type, object_id=person.id)

    stdout.write(
        f"Dados em massa: {MissingPerson.objects.count()} desaparecidos, {FoundPerson.objects.count()} encontrados, "
        f"{Sighting.objects.count()} pistas no total."
    )
    stdout.write("Voluntários (password: demo1234): voluntario1@example.com … voluntario10@example.com")


def _delete_bulk(volunteers):
    for photo in [*MissingPersonPhoto.objects.filter(person__created_by__in=volunteers),
                  *FoundPersonPhoto.objects.filter(person__created_by__in=volunteers)]:
        photo.image.delete(save=False)
    location_ids = [
        *MissingPerson.objects.filter(created_by__in=volunteers).values_list("last_seen_location_id", flat=True),
        *FoundPerson.objects.filter(created_by__in=volunteers).values_list("found_location_id", flat=True),
    ]
    Sighting.objects.filter(reporter__in=volunteers).delete()
    MissingPerson.objects.filter(created_by__in=volunteers).delete()
    FoundPerson.objects.filter(created_by__in=volunteers).delete()
    Location.objects.filter(id__in=location_ids, missing_persons=None, found_persons=None).delete()


def _user(email, first_name, last_name):
    user, created = User.objects.get_or_create(email=email, defaults={"first_name": first_name, "last_name": last_name})
    if created:
        user.set_password(DEMO_PASSWORD)
        user.save(update_fields=["password"])
    return user


def _full_name(rng, male):
    first = rng.choice(MALE_NAMES if male else FEMALE_NAMES)
    return f"{first} {rng.choice(SURNAMES)} {rng.choice(SURNAMES)}"


def _location(rng):
    province, municipality, neighborhood, address, latitude, longitude = rng.choice(PLACES)
    # Small jitter so pins in the same neighbourhood do not sit exactly on top of each other.
    return Location.objects.create(
        address=address,
        province=province,
        municipality=municipality,
        neighborhood=neighborhood,
        latitude=round(latitude + rng.uniform(-0.01, 0.01), 6),
        longitude=round(longitude + rng.uniform(-0.01, 0.01), 6),
    )


def _approximate_age(rng, bracket):
    ranges = {
        FoundPerson.AgeBracket.CHILD: (3, 12),
        FoundPerson.AgeBracket.TEEN: (13, 17),
        FoundPerson.AgeBracket.ADULT: (18, 60),
        FoundPerson.AgeBracket.ELDERLY: (61, 90),
    }
    return rng.randint(*ranges[bracket])


def _photo(name, rng):
    """Placeholder portrait with the person's initials, clearly not a real photo."""
    initials = "".join(part[0] for part in name.split()[:2]).upper() or "?"
    image = Image.new("RGB", (400, 400), rng.choice(PHOTO_COLORS))
    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default(size=150)
    draw.text((200, 200), initials, fill="white", font=font, anchor="mm")
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=85)
    return ContentFile(buffer.getvalue(), name=f"demo-{initials.lower()}.jpg")
