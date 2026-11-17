from datetime import timedelta

from django.contrib.contenttypes.models import ContentType
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.chat.models import Conversation, Message
from apps.engagement.models import CaseFollow
from apps.found_persons.models import FoundPerson
from apps.locations.models import Location
from apps.missing_persons.models import MissingPerson
from apps.notifications.models import Notification
from apps.notifications.services import notify
from apps.reports.models import Report
from apps.sightings.models import Sighting

from ._demo_bulk import seed_bulk

DEMO_PASSWORD = "demo1234"


class Command(BaseCommand):
    help = "Popula a base de dados com utilizadores, casos, pistas, chat e notificações de demonstração."

    def add_arguments(self, parser):
        parser.add_argument("--missing", type=int, default=40, help="Casos de desaparecidos gerados em massa.")
        parser.add_argument("--found", type=int, default=20, help="Casos de pessoas encontradas gerados em massa.")
        parser.add_argument("--no-photos", action="store_true", help="Não gerar fotos de exemplo.")
        parser.add_argument("--reset", action="store_true", help="Apaga e volta a gerar os dados em massa.")

    def handle(self, *args, **options):
        now = timezone.now()

        maria = self._user("maria@example.com", "Maria", "Kalunga")
        joao = self._user("joao@example.com", "João", "Muxito")
        ana = self._user("ana@example.com", "Ana", "Bumba")
        pedro = self._user("pedro@example.com", "Pedro", "Kiala")
        if not User.objects.filter(email="admin@findme.ao").exists():
            User.objects.create_superuser(email="admin@findme.ao", password="admin12345")
            self.stdout.write("Admin criado: admin@findme.ao / admin12345")

        loc_capalanga = self._location("Mercado do 30", "Luanda", "Viana", "Capalanga", -8.9042, 13.3756)
        loc_viana_escola = self._location("Junto à escola", "Luanda", "Viana", "Viana Sede", -8.9037, 13.3272)
        loc_huambo = self._location("Terminal Rodoviário", "Huambo", "Huambo", "Centro", -12.7756, 15.7392)
        loc_lobito = self._location("Paragem de autocarro", "Benguela", "Lobito", "Restinga", -12.3481, 13.5456)
        loc_cazenga = self._location("Bairro Mabor", "Luanda", "Cazenga", "Mabor", -8.8390, 13.2903)
        loc_viana_mercado = self._location("Mercado de Viana", "Luanda", "Viana", "Zango", -8.9100, 13.3600)

        mateus, _ = MissingPerson.objects.get_or_create(
            full_name="Mateus Ndala",
            defaults=dict(
                created_by=maria,
                status=MissingPerson.Status.ACTIVE,
                age=8,
                sex=MissingPerson.Sex.MALE,
                nickname="Tété",
                disappeared_at=now - timedelta(days=2, hours=3),
                last_seen_location=loc_capalanga,
                physical_description="Cicatriz na sobrancelha direita. Fala Kimbundu.",
                clothing_description="Camisola amarela, calções azuis, sapatilhas pretas.",
                additional_info="Desapareceu a caminho do mercado municipal com uma mochila azul.",
                share_count=342,
            ),
        )

        manuel, _ = MissingPerson.objects.get_or_create(
            full_name="Manuel António",
            defaults=dict(
                created_by=ana,
                status=MissingPerson.Status.ACTIVE,
                age=17,
                sex=MissingPerson.Sex.MALE,
                disappeared_at=now - timedelta(days=1, hours=7),
                last_seen_location=loc_viana_escola,
                clothing_description="Uniforme escolar, calçado desportivo cinzento.",
                additional_info="Não regressou a casa após as aulas do período da tarde.",
                share_count=189,
            ),
        )

        MissingPerson.objects.get_or_create(
            full_name="Papa António Bento",
            defaults=dict(
                created_by=ana,
                status=MissingPerson.Status.ACTIVE,
                age=68,
                sex=MissingPerson.Sex.MALE,
                disappeared_at=now - timedelta(days=3),
                last_seen_location=loc_huambo,
                physical_description="Anda com bengala, aparenta desorientação.",
                share_count=41,
            ),
        )

        MissingPerson.objects.get_or_create(
            full_name="Avó Ana Rosa",
            defaults=dict(
                created_by=pedro,
                status=MissingPerson.Status.CLOSED,
                age=74,
                sex=MissingPerson.Sex.FEMALE,
                disappeared_at=now - timedelta(days=10),
                located_at=now - timedelta(days=9),
                closed_at=now - timedelta(days=8),
                closing_message=(
                    "Não temos palavras para agradecer o carinho de cada morador do Lobito que "
                    "partilhou a foto da dona Ana. Está são e salva em casa! Bem-hajam!"
                ),
                last_seen_location=loc_lobito,
                additional_info="A dona Ana desorientou-se na paragem do autocarro.",
                share_count=97,
            ),
        )

        found_child, _ = FoundPerson.objects.get_or_create(
            created_by=joao,
            found_location=loc_cazenga,
            age_bracket=FoundPerson.AgeBracket.CHILD,
            defaults=dict(
                found_at=now - timedelta(days=1, hours=6),
                status=FoundPerson.Status.FOUND_ACTIVE,
                clothing_description="Camisola amarela, calções escuros.",
                physical_state=[FoundPerson.PhysicalState.HEALTHY, FoundPerson.PhysicalState.DISORIENTED],
                shelter_status=FoundPerson.ShelterStatus.WITH_FINDER,
                commitment_confirmed=True,
            ),
        )

        FoundPerson.objects.get_or_create(
            stated_name="Kieza Sambala",
            defaults=dict(
                created_by=pedro,
                status=FoundPerson.Status.IDENTIFIED,
                found_at=now - timedelta(days=4),
                found_location=loc_viana_mercado,
                age_bracket=FoundPerson.AgeBracket.TEEN,
                sex=FoundPerson.Sex.FEMALE,
                approximate_age=15,
                identified_at=now - timedelta(days=3),
                clothing_description="Vestido azul, sandálias.",
                shelter_status=FoundPerson.ShelterStatus.POLICE_OR_SHELTER,
                commitment_confirmed=True,
            ),
        )

        sighting1, sighting1_created = Sighting.objects.get_or_create(
            missing_person=mateus,
            reporter=joao,
            defaults=dict(
                description="Vi uma criança com uma camisola amarela perto da padaria, sozinha.",
                location_description="Padaria da Tia Maria, junto ao candongueiro azul",
                seen_at=now - timedelta(hours=20),
                contact_phone="923456789",
            ),
        )
        Sighting.objects.get_or_create(
            missing_person=manuel,
            reporter=pedro,
            defaults=dict(
                description="Um jovem com uniforme escolar cinzento a caminhar na direção do Zango.",
                location_description="Estrada de Catete, km 14",
                seen_at=now - timedelta(hours=5),
            ),
        )

        CaseFollow.objects.get_or_create(
            user=maria, content_type=ContentType.objects.get_for_model(MissingPerson), object_id=manuel.id
        )
        CaseFollow.objects.get_or_create(
            user=ana, content_type=ContentType.objects.get_for_model(MissingPerson), object_id=mateus.id
        )

        conversation, _ = Conversation.objects.get_or_create(
            content_type=ContentType.objects.get_for_model(MissingPerson),
            object_id=mateus.id,
            initiator=joao,
            defaults={"case_owner": maria},
        )
        if not conversation.messages.exists():
            Message.objects.create(conversation=conversation, sender=joao, text="Acho que vi o Mateus perto do mercado, com uma camisola amarela.")
            Message.objects.create(conversation=conversation, sender=maria, text="Muito obrigada! A que horas foi, mais ou menos?")

        if sighting1_created:
            notify(
                recipient=maria,
                notification_type=Notification.NotificationType.SIGHTING_SUBMITTED,
                title="Recebeu uma nova pista",
                body=sighting1.description[:200],
                related_object=mateus,
            )
        if not Notification.objects.filter(recipient=maria, notification_type=Notification.NotificationType.CHAT_MESSAGE).exists():
            notify(
                recipient=maria,
                notification_type=Notification.NotificationType.CHAT_MESSAGE,
                title="Nova mensagem no chat",
                body="Acho que vi o Mateus perto do mercado, com uma camisola amarela.",
                related_object=conversation,
            )

        Report.objects.get_or_create(
            reporter=ana,
            content_type=ContentType.objects.get_for_model(FoundPerson),
            object_id=found_child.id,
            reason=Report.Reason.ALREADY_RESOLVED,
            defaults={"description": "Parece já existir um registo igual a este."},
        )

        seed_bulk(self.stdout, now, options["missing"], options["found"], not options["no_photos"], options["reset"])

        self.stdout.write(self.style.SUCCESS("Dados de demonstração criados/atualizados com sucesso."))
        self.stdout.write("Contas de demonstração (password: demo1234): maria@example.com, joao@example.com, ana@example.com, pedro@example.com")
        self.stdout.write("Admin: admin@findme.ao / admin12345")

    @staticmethod
    def _user(email, first_name, last_name):
        user, created = User.objects.get_or_create(email=email, defaults={"first_name": first_name, "last_name": last_name})
        if created:
            user.set_password(DEMO_PASSWORD)
            user.save(update_fields=["password"])
        return user

    @staticmethod
    def _location(address, province, municipality, neighborhood, latitude, longitude):
        location, _ = Location.objects.get_or_create(
            address=address,
            province=province,
            municipality=municipality,
            neighborhood=neighborhood,
            defaults={"latitude": latitude, "longitude": longitude},
        )
        return location
