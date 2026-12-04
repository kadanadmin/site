import uuid
from decimal import Decimal

from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Assinatura",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("token", models.UUIDField(default=uuid.uuid4, editable=False, unique=True)),
                ("nome", models.CharField(max_length=120)),
                ("email", models.EmailField(max_length=254)),
                ("valor", models.DecimalField(decimal_places=2, default=Decimal("0.00"), max_digits=10)),
                ("status", models.CharField(choices=[("pendente", "Pendente"), ("autorizada", "Autorizada"), ("pausada", "Pausada"), ("cancelada", "Cancelada")], default="pendente", max_length=16)),
                ("preapproval_id", models.CharField(blank=True, max_length=64)),
                ("init_point", models.URLField(blank=True, max_length=800)),
                ("criada_em", models.DateTimeField(auto_now_add=True)),
                ("atualizada_em", models.DateTimeField(auto_now=True)),
            ],
            options={"db_table": "assinaturas", "ordering": ["-criada_em"]},
        ),
        migrations.CreateModel(
            name="ContaMercadoPago",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("usuario_mp", models.CharField(max_length=40)),
                ("access_token", models.TextField()),
                ("refresh_token", models.TextField(blank=True)),
                ("public_key", models.CharField(blank=True, max_length=100)),
                ("expira_em", models.DateTimeField()),
            ],
            options={"db_table": "contas_mercadopago"},
        ),
    ]
