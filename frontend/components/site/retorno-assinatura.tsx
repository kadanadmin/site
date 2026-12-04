"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const ROTULOS: Record<string, string> = {
  pendente: "A assinatura ainda está pendente no Mercado Pago.",
  autorizada: "A mensalidade está autorizada.",
  pausada: "A mensalidade está pausada.",
  cancelada: "A mensalidade foi cancelada.",
};

export function RetornoAssinatura() {
  const params = useSearchParams();
  const token = params.get("token") || "";
  const [texto, setTexto] = useState(token ? "Consultando a assinatura." : "Não encontramos esta assinatura.");

  useEffect(() => {
    if (!token) return;
    void fetch(`/api/assinaturas/${token}/`)
      .then(async (resposta) => {
        if (!resposta.ok) {
          setTexto("Não encontramos esta assinatura.");
          return;
        }
        const dados = (await resposta.json()) as { status?: string };
        setTexto(ROTULOS[dados.status || ""] || "A assinatura foi registrada.");
      })
      .catch(() => setTexto("Não foi possível consultar a assinatura agora."));
  }, [token]);

  return <p>{texto}</p>;
}
