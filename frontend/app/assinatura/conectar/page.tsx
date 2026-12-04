import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ConectarMercadoPago } from "@/components/site/conectar-mercadopago";

export const metadata: Metadata = {
  title: "Conectar Mercado Pago · Harpia",
  description: "Conecte a conta que recebe a mensalidade da Harpia.",
};

export default function ConectarPage() {
  return (
    <>
      <main className="cadastro">
        <div className="cadastro-miolo">
          <p className="olho">Harpia</p>
          <h1>Conta Mercado Pago</h1>
          <p>Esta conta recebe a mensalidade. A chave de administração não fica gravada no navegador depois que a aba fecha.</p>
          <Suspense>
            <ConectarMercadoPago />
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
