import uuid
from decimal import Decimal

from django.db import models


class ContaMercadoPago(models.Model):
    usuario_mp = models.CharField(max_length=40)
    access_token = models.TextField()
    refresh_token = models.TextField(blank=True)
    public_key = models.CharField(max_length=100, blank=True)
    expira_em = models.DateTimeField()

    class Meta:
        db_table = "contas_mercadopago"

    def __str__(self):
        return self.usuario_mp


class Assinatura(models.Model):
    class Status(models.TextChoices):
        PENDENTE = "pendente", "Pendente"
        AUTORIZADA = "autorizada", "Autorizada"
        PAUSADA = "pausada", "Pausada"
        CANCELADA = "cancelada", "Cancelada"

    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    nome = models.CharField(max_length=120)
    email = models.EmailField()
    valor = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PENDENTE)
    preapproval_id = models.CharField(max_length=64, blank=True)
    init_point = models.URLField(max_length=800, blank=True)
    criada_em = models.DateTimeField(auto_now_add=True)
    atualizada_em = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "assinaturas"
        ordering = ["-criada_em"]

    def __str__(self):
        return self.email
