import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { RetornoAssinatura } from "@/components/site/retorno-assinatura";

export const metadata: Metadata = {
  title: "Assinatura · Harpia",
  description: "Situação da mensalidade no Mercado Pago.",
};

export default function RetornoPage() {
  return (
    <>
      <main className="cadastro">
        <div className="cadastro-miolo">
          <p className="olho">Harpia</p>
          <h1>Assinatura</h1>
          <Suspense>
            <RetornoAssinatura />
          </Suspense>
        </div>
      </main>
      <footer className="rodape">
        <span>Harpia</span>
        <Link href="/assinatura">Voltar à mensalidade</Link>
      </footer>
    </>
  );
}
