import requests
from django.conf import settings
from rest_framework.response import Response
from rest_framework.views import APIView

CAMINHOS = {"cadastro", "encontrar"}


class EncaminharView(APIView):
    def post(self, request, caminho):
        if caminho not in CAMINHOS:
            return Response({"detail": "Não encontrado."}, status=404)
        url = f"{settings.CLINICA_API_ORIGIN}/api/auth/{caminho}/"
        try:
            resposta = requests.post(
                url,
                json=request.data,
                timeout=20,
                headers={"Accept": "application/json"},
            )
        except requests.RequestException:
            return Response({"detail": "Não foi possível conectar."}, status=502)
        try:
            corpo = resposta.json()
        except ValueError:
            corpo = {"detail": "Não foi possível concluir agora."}
        return Response(corpo, status=resposta.status_code)
