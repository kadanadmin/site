import type { Metadata } from "next";
import Link from "next/link";

import { Cadastro } from "@/components/site/cadastro";

export const metadata: Metadata = {
  title: "Criar clínica · Harpia",
  description: "Crie a clínica e receba o endereço de acesso.",
};

export default function CadastroPage() {
  return (
    <>
    <main className="cadastro">
      <div className="cadastro-miolo">
        <p className="olho">Clínica</p>
        <h1>Criar clínica</h1>
        <p>O endereço de acesso é criado a partir do nome da clínica.</p>
        <Cadastro />
      </div>
    </main>
    <footer className="rodape">
      <span>Harpia · Clínica</span>
      <Link href="/clinica">Voltar à clínica</Link>
    </footer>
    </>
  );
}
