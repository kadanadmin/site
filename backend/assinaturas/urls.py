from django.urls import path

from assinaturas.views import (
    AssinaturaDetalheView,
    AssinaturaView,
    MercadoPagoConectarView,
    MercadoPagoDesconectarView,
    MercadoPagoRetornoView,
    MercadoPagoTesteView,
    MercadoPagoWebhookView,
    PlanoView,
)

urlpatterns = [
    path("assinaturas/plano/", PlanoView.as_view()),
    path("assinaturas/", AssinaturaView.as_view()),
    path("assinaturas/<uuid:token>/", AssinaturaDetalheView.as_view()),
    path("mercadopago/conectar/", MercadoPagoConectarView.as_view()),
    path("mercadopago/retorno/", MercadoPagoRetornoView.as_view()),
    path("mercadopago/desconectar/", MercadoPagoDesconectarView.as_view()),
    path("mercadopago/teste/", MercadoPagoTesteView.as_view()),
    path("mercadopago/webhook/", MercadoPagoWebhookView.as_view()),
]
