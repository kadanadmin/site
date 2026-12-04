import hashlib
import hmac
from datetime import timedelta
from decimal import Decimal, InvalidOperation
from urllib.parse import urlencode

import requests
from django.conf import settings
from django.core import signing
from django.utils import timezone

from assinaturas.models import ContaMercadoPago

API = "https://api.mercadopago.com"
AUTH = "https://auth.mercadopago.com/authorization"
SALT = "mercadopago"
TIMEOUT = 20


class MercadoPagoErro(Exception):
    pass


def configurado():
    return bool(settings.MP_CLIENT_ID and settings.MP_CLIENT_SECRET) or bool(settings.MP_ACCESS_TOKEN) or bool(
        settings.DEBUG and settings.MP_TEST_ACCESS_TOKEN
    )


def valor_da_mensalidade():
    bruto = (settings.MENSALIDADE_VALOR or "").strip().replace(",", ".")
    if not bruto:
        raise MercadoPagoErro("A mensalidade ainda não tem valor.")
    try:
        valor = Decimal(bruto).quantize(Decimal("0.01"))
    except InvalidOperation as erro:
        raise MercadoPagoErro("O valor da mensalidade é inválido.") from erro
    if valor <= 0:
        raise MercadoPagoErro("A mensalidade ainda não tem valor.")
    return valor


def estado_de():
    return signing.TimestampSigner(salt=SALT).sign("plataforma")


def ler_estado(estado):
    try:
        return signing.TimestampSigner(salt=SALT).unsign(estado, max_age=600) == "plataforma"
    except (signing.BadSignature, signing.SignatureExpired):
        return False


def url_de_autorizacao(redirect_uri, estado):
    if not settings.MP_CLIENT_ID or not settings.MP_CLIENT_SECRET:
        raise MercadoPagoErro("Mercado Pago não está configurado na plataforma.")
    consulta = urlencode(
        {
            "client_id": settings.MP_CLIENT_ID,
            "response_type": "code",
            "platform_id": "mp",
            "state": estado,
            "redirect_uri": redirect_uri,
        }
    )
    return f"{AUTH}?{consulta}"


def _post_oauth(corpo):
    if not settings.MP_CLIENT_ID or not settings.MP_CLIENT_SECRET:
        raise MercadoPagoErro("Mercado Pago não está configurado na plataforma.")
    try:
        resposta = requests.post(f"{API}/oauth/token", json=corpo, timeout=TIMEOUT)
    except requests.RequestException as erro:
        raise MercadoPagoErro("Não foi possível falar com o Mercado Pago.") from erro
    if resposta.status_code >= 400:
        raise MercadoPagoErro(_mensagem(resposta))
    return resposta.json()


def trocar_codigo(code, redirect_uri):
    return _post_oauth(
        {
            "client_id": settings.MP_CLIENT_ID,
            "client_secret": settings.MP_CLIENT_SECRET,
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
        }
    )


def _renovar(conta):
    dados = _post_oauth(
        {
            "client_id": settings.MP_CLIENT_ID,
            "client_secret": settings.MP_CLIENT_SECRET,
            "grant_type": "refresh_token",
            "refresh_token": conta.refresh_token,
        }
    )
    gravar_tokens(conta, dados)
    return conta


def gravar_tokens(conta, dados):
    segundos = int(dados.get("expires_in") or 15_552_000)
    conta.access_token = dados["access_token"]
    if dados.get("refresh_token"):
        conta.refresh_token = dados["refresh_token"]
    if dados.get("user_id"):
        conta.usuario_mp = str(dados["user_id"])
    if dados.get("public_key"):
        conta.public_key = dados["public_key"]
    conta.expira_em = timezone.now() + timedelta(seconds=max(segundos - 120, 60))
    conta.save()
    return conta


def conta_atual():
    return ContaMercadoPago.objects.order_by("id").first()


def token_da():
    conta = conta_atual()
    if conta is not None:
        if conta.refresh_token and conta.expira_em <= timezone.now():
            conta = _renovar(conta)
        return conta.access_token
    if settings.MP_ACCESS_TOKEN:
        return settings.MP_ACCESS_TOKEN
    if settings.DEBUG and settings.MP_TEST_ACCESS_TOKEN:
        return settings.MP_TEST_ACCESS_TOKEN
    raise MercadoPagoErro("Conecte a conta Mercado Pago.")


def conectado():
    if conta_atual() is not None or settings.MP_ACCESS_TOKEN:
        return True
    return bool(settings.DEBUG and settings.MP_TEST_ACCESS_TOKEN)


def conta_de_teste():
    token = settings.MP_TEST_ACCESS_TOKEN
    if not settings.DEBUG or not token:
        raise MercadoPagoErro("A conta de teste não está disponível.")
    perfil = _pedido("GET", "/users/me", token)
    usuario = perfil.get("id")
    if not usuario:
        raise MercadoPagoErro("O Mercado Pago não devolveu a conta de teste.")
    conta = conta_atual()
    if conta is None:
        conta = ContaMercadoPago(usuario_mp=str(usuario), access_token=token, expira_em=timezone.now())
    conta.usuario_mp = str(usuario)
    conta.access_token = token
    conta.refresh_token = ""
    conta.public_key = ""
    conta.expira_em = timezone.now() + timedelta(days=180)
    conta.save()
    return conta


def criar_preapproval(token, corpo):
    return _pedido("POST", "/preapproval", token, json=corpo)


def obter_preapproval(token, preapproval_id):
    return _pedido("GET", f"/preapproval/{preapproval_id}", token)


def obter_pagamento(token, payment_id):
    return _pedido("GET", f"/v1/payments/{payment_id}", token)


def assinatura_valida(request):
    segredo = settings.MP_WEBHOOK_SECRET
    if not segredo:
        return settings.DEBUG
    cabecalho = request.headers.get("x-signature") or ""
    partes = {}
    for trecho in cabecalho.split(","):
        if "=" not in trecho:
            continue
        chave, valor = trecho.split("=", 1)
        partes[chave.strip()] = valor.strip()
    ts = partes.get("ts")
    v1 = partes.get("v1")
    if not ts or not v1:
        return False
    data_id = request.GET.get("data.id") or ""
    if data_id:
        data_id = data_id.lower()
    pedido = request.headers.get("x-request-id") or ""
    manifesto = ""
    if data_id:
        manifesto += f"id:{data_id};"
    if pedido:
        manifesto += f"request-id:{pedido};"
    manifesto += f"ts:{ts};"
    digest = hmac.new(segredo.encode(), manifesto.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, v1)


def id_do_webhook(request):
    data_id = request.GET.get("data.id")
    if data_id:
        return data_id
    corpo = request.data if isinstance(request.data, dict) else {}
    dados = corpo.get("data") if isinstance(corpo.get("data"), dict) else {}
    return dados.get("id") or ""


def admin_autorizado(request):
    esperado = settings.MP_ADMIN_TOKEN
    if not esperado:
        return settings.DEBUG
    informado = request.headers.get("X-Admin-Token") or ""
    if not informado and isinstance(request.data, dict):
        informado = str(request.data.get("token") or "")
    return hmac.compare_digest(informado, esperado)


def _pedido(metodo, caminho, token, **kwargs):
    headers = {"Authorization": f"Bearer {token}"}
    headers.update(kwargs.pop("headers", None) or {})
    try:
        resposta = requests.request(
            metodo,
            f"{API}{caminho}",
            headers=headers,
            timeout=TIMEOUT,
            **kwargs,
        )
    except requests.RequestException as erro:
        raise MercadoPagoErro("Não foi possível falar com o Mercado Pago.") from erro
    if resposta.status_code >= 400:
        raise MercadoPagoErro(_mensagem(resposta))
    if resposta.status_code == 204 or not resposta.content:
        return {}
    return resposta.json()


def _mensagem(resposta):
    try:
        corpo = resposta.json()
    except ValueError:
        return "O Mercado Pago recusou a operação."
    if isinstance(corpo, dict):
        causas = corpo.get("cause") or []
        if causas and isinstance(causas, list) and isinstance(causas[0], dict):
            texto = causas[0].get("description")
            if texto:
                return texto
        for chave in ("message", "error"):
            if corpo.get(chave):
                return str(corpo[chave])
    return "O Mercado Pago recusou a operação."
