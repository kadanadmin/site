from django.conf import settings
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from assinaturas.models import Assinatura, ContaMercadoPago
from assinaturas.mercadopago import (
    MercadoPagoErro,
    admin_autorizado,
    assinatura_valida,
    conectado,
    configurado,
    conta_de_teste,
    criar_preapproval,
    estado_de,
    gravar_tokens,
    id_do_webhook,
    ler_estado,
    obter_pagamento,
    obter_preapproval,
    token_da,
    trocar_codigo,
    url_de_autorizacao,
    valor_da_mensalidade,
)

SITUACAO = {
    "pending": Assinatura.Status.PENDENTE,
    "authorized": Assinatura.Status.AUTORIZADA,
    "paused": Assinatura.Status.PAUSADA,
    "cancelled": Assinatura.Status.CANCELADA,
}


class PlanoView(APIView):
    def get(self, request):
        try:
            valor = f"{valor_da_mensalidade():.2f}"
        except MercadoPagoErro:
            valor = ""
        return Response(
            {
                "valor": valor,
                "configurado": bool(valor) and conectado(),
                "conectado": conectado(),
                "oauth": bool(settings.MP_CLIENT_ID and settings.MP_CLIENT_SECRET),
                "teste": bool(settings.DEBUG and settings.MP_TEST_ACCESS_TOKEN),
            }
        )


class AssinaturaView(APIView):
    def post(self, request):
        nome = str(request.data.get("nome") or "").strip()
        email = str(request.data.get("email") or "").strip().lower()
        if not nome:
            return Response({"detail": "Informe o nome."}, status=400)
        if "@" not in email or "." not in email.split("@")[-1]:
            return Response({"detail": "Informe um e-mail válido."}, status=400)
        try:
            valor = valor_da_mensalidade()
            assinatura = _reutilizar(email, valor) or _criar(nome, email, valor)
        except MercadoPagoErro as erro:
            return Response({"detail": str(erro)}, status=400)
        return Response(_publico(assinatura))


class AssinaturaDetalheView(APIView):
    def get(self, request, token):
        assinatura = Assinatura.objects.filter(token=token).first()
        if assinatura is None:
            return Response(status=404)
        if assinatura.status == Assinatura.Status.PENDENTE and assinatura.preapproval_id:
            assinatura = _sincronizar(assinatura)
        return Response(_publico(assinatura))


class MercadoPagoConectarView(APIView):
    def get(self, request):
        if not admin_autorizado(request):
            return Response(status=403)
        try:
            url = url_de_autorizacao(_redirect_uri(), estado_de())
        except MercadoPagoErro as erro:
            return Response({"detail": str(erro)}, status=400)
        return Response({"url": url})


class MercadoPagoRetornoView(APIView):
    def post(self, request):
        if not admin_autorizado(request):
            return Response(status=403)
        code = str(request.data.get("code") or "").strip()
        if not code or not ler_estado(request.data.get("state") or ""):
            return Response({"detail": "A conexão expirou. Tente de novo."}, status=400)
        try:
            dados = trocar_codigo(code, _redirect_uri())
        except MercadoPagoErro as erro:
            return Response({"detail": str(erro)}, status=400)
        if not dados.get("access_token") or not dados.get("user_id"):
            return Response({"detail": "O Mercado Pago não devolveu a conta."}, status=400)
        conta = ContaMercadoPago.objects.order_by("id").first()
        if conta is None:
            conta = ContaMercadoPago(usuario_mp=str(dados["user_id"]), access_token=dados["access_token"], expira_em=timezone.now())
        gravar_tokens(conta, dados)
        return Response({"conectado": True})


class MercadoPagoTesteView(APIView):
    def post(self, request):
        if not admin_autorizado(request):
            return Response(status=403)
        if not settings.DEBUG or not settings.MP_TEST_ACCESS_TOKEN:
            return Response(status=404)
        try:
            conta_de_teste()
        except MercadoPagoErro as erro:
            return Response({"detail": str(erro)}, status=400)
        return Response({"conectado": True})


class MercadoPagoDesconectarView(APIView):
    def post(self, request):
        if not admin_autorizado(request):
            return Response(status=403)
        ContaMercadoPago.objects.all().delete()
        return Response({"conectado": False})


class MercadoPagoWebhookView(APIView):
    def post(self, request):
        if not assinatura_valida(request):
            return Response(status=401)
        if not configurado():
            return Response(status=200)
        ident = id_do_webhook(request)
        if not ident:
            return Response(status=200)
        corpo = request.data if isinstance(request.data, dict) else {}
        tipo = str(request.GET.get("type") or request.GET.get("topic") or corpo.get("type") or "")
        try:
            _aplicar_notificacao(ident, tipo)
        except MercadoPagoErro:
            return Response(status=502)
        return Response(status=200)


def _redirect_uri():
    return f"{settings.SITE_ORIGIN}/assinatura/conectar"


def _reutilizar(email, valor):
    return (
        Assinatura.objects.filter(email__iexact=email, valor=valor, status=Assinatura.Status.PENDENTE)
        .exclude(init_point="")
        .order_by("-criada_em")
        .first()
    )


def _criar(nome, email, valor):
    assinatura = Assinatura.objects.create(nome=nome, email=email, valor=valor)
    volta = f"{settings.SITE_ORIGIN}/assinatura/retorno?token={assinatura.token}"
    try:
        dados = criar_preapproval(
            token_da(),
            {
                "reason": "Mensalidade Harpia",
                "external_reference": str(assinatura.token),
                "payer_email": email,
                "back_url": volta,
                "status": "pending",
                "auto_recurring": {
                    "frequency": 1,
                    "frequency_type": "months",
                    "transaction_amount": float(valor),
                    "currency_id": "BRL",
                },
            },
        )
    except MercadoPagoErro:
        assinatura.delete()
        raise
    assinatura.preapproval_id = str(dados.get("id") or "")
    ponto = dados.get("sandbox_init_point") if settings.DEBUG else ""
    assinatura.init_point = ponto or dados.get("init_point") or ""
    if not assinatura.preapproval_id or not assinatura.init_point:
        assinatura.delete()
        raise MercadoPagoErro("O Mercado Pago não devolveu o checkout.")
    assinatura.save(update_fields=["preapproval_id", "init_point"])
    return assinatura


def _sincronizar(assinatura):
    try:
        dados = obter_preapproval(token_da(), assinatura.preapproval_id)
    except MercadoPagoErro:
        return assinatura
    return _aplicar_preapproval(dados) or assinatura


def _aplicar_notificacao(ident, tipo):
    token = token_da()
    if "preapproval" in tipo or "subscription" in tipo:
        _aplicar_preapproval(obter_preapproval(token, ident))
        return
    if tipo in {"", "payment", "payment.created"}:
        if tipo == "":
            try:
                _aplicar_preapproval(obter_preapproval(token, ident))
                return
            except MercadoPagoErro:
                pass
        _aplicar_pagamento(obter_pagamento(token, ident))
        return


def _aplicar_preapproval(dados):
    assinatura = _pela_referencia(dados)
    if assinatura is None:
        return None
    novo = SITUACAO.get(dados.get("status") or "", assinatura.status)
    preapproval_id = str(dados.get("id") or assinatura.preapproval_id)
    if novo != assinatura.status or preapproval_id != assinatura.preapproval_id:
        assinatura.status = novo
        assinatura.preapproval_id = preapproval_id
        assinatura.save(update_fields=["status", "preapproval_id", "atualizada_em"])
    return assinatura


def _aplicar_pagamento(dados):
    if dados.get("status") != "approved":
        return None
    assinatura = _pela_referencia(dados)
    if assinatura is None or assinatura.status == Assinatura.Status.AUTORIZADA:
        return assinatura
    assinatura.status = Assinatura.Status.AUTORIZADA
    assinatura.save(update_fields=["status", "atualizada_em"])
    return assinatura


def _pela_referencia(dados):
    referencia = str(dados.get("external_reference") or "")
    if referencia:
        encontrada = Assinatura.objects.filter(token=referencia).first()
        if encontrada is not None:
            return encontrada
    ident = str(dados.get("id") or dados.get("preapproval_id") or "")
    if ident:
        return Assinatura.objects.filter(preapproval_id=ident).first()
    return None


def _publico(assinatura):
    return {
        "token": str(assinatura.token),
        "nome": assinatura.nome,
        "email": assinatura.email,
        "valor": f"{assinatura.valor:.2f}",
        "status": assinatura.status,
        "init_point": assinatura.init_point if assinatura.status == Assinatura.Status.PENDENTE else "",
    }
