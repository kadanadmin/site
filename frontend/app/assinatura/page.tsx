import type { Metadata } from "next";
import Link from "next/link";

import { AssinaturaForm } from "@/components/site/assinatura";

export const metadata: Metadata = {
  title: "Mensalidade · Harpia",
  description: "Assine a mensalidade da Harpia pelo Mercado Pago.",
};

export default function AssinaturaPage() {
  return (
    <>
      <main className="cadastro">
        <div className="cadastro-miolo">
          <p className="olho">Harpia</p>
          <h1>Mensalidade</h1>
          <p>O pagamento abre no Mercado Pago e se repete todo mês.</p>
          <AssinaturaForm />
        </div>
      </main>
      <footer className="rodape">
        <span>Harpia</span>
        <Link href="/">Voltar ao início</Link>
      </footer>
    </>
  );
}
