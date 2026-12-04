import type { Metadata } from "next";
import Link from "next/link";

import { ExemploClinica } from "@/components/site/exemplo-clinica";
import { Visor } from "@/components/site/visor";

export const metadata: Metadata = {
  title: "Clínica · Harpia",
  description: "Sistema da clínica Harpia: agenda, prontuário, financeiro e o portal do paciente.",
};

export default function ClinicaPage() {
  return (
    <>
    <main>
      <section className="abertura clinica">
        <div className="abertura-miolo">
          <p className="olho">Clínica</p>
          <h1>A recepção no controle. O paciente em casa.</h1>
          <p>
            A equipe marca, registra e recebe. O paciente confirma a consulta, vê o que ficou em aberto e baixa a
            declaração de imposto de renda.
          </p>
        </div>
      </section>
      <section className="exemplo clinica" id="exemplo">
        <p className="olho">Exemplo do sistema</p>
        <h2>Marque a consulta. O paciente vê na hora.</h2>
        <p>Os nomes são de exemplo. O valor entra em aberto na hora em que a consulta é marcada.</p>
        <ExemploClinica />
      </section>
      <Visor
        classe="clinica"
        titulo="A clínica inteira, dos dois lados."
        abas={[
          {
            id: "equipe",
            rotulo: "A equipe",
            itens: [
              { rotulo: "Financeiro", titulo: "O caixa acompanha a agenda.", texto: "O que entrou, o que está em aberto e o que atrasou. A recepção recebe a consulta sem sair do dia." },
              { rotulo: "Agenda", titulo: "O dia, a semana e o mês.", texto: "Horário bloqueado quando a sala não atende. Comparecimento e falta ficam registrados." },
              { rotulo: "Prontuário", titulo: "O histórico fica com a equipe.", texto: "Diagnóstico, documento e anexo. A clínica escolhe o que o paciente pode ver." },
              { rotulo: "Relatórios", titulo: "Ocupação, falta e cancelamento.", texto: "A clínica vê o movimento do período, sem montar planilha." },
            ],
          },
          {
            id: "paciente",
            rotulo: "O paciente",
            itens: [
              { rotulo: "Pagamento", titulo: "O paciente paga pelo próprio portal.", texto: "A consulta em aberto vira um pagamento, uma a uma ou o saldo todo, sem ir à recepção." },
              { rotulo: "Prontuário", titulo: "Ele vê o que a clínica liberou.", texto: "Diagnóstico, documento e anexo aparecem no portal. O restante fica só com a equipe." },
              { rotulo: "Consultas", titulo: "Confirma e acompanha o valor.", texto: "As próximas consultas, a confirmação e o que ainda está em aberto." },
              { rotulo: "Imposto de renda", titulo: "A declaração sai em PDF.", texto: "O ano dos recebimentos, pronto para o paciente baixar." },
            ],
          },
        ]}
      />
      <section className="chamada">
        <h2>Quinze minutos na chamada.</h2>
        <p>Você vê a agenda, o prontuário e o financeiro, com dados de exemplo. Nada é instalado no computador.</p>
        <Link className="botao" href="/clinica/cadastro">
          Criar clínica
        </Link>
      </section>
    </main>
    <footer className="rodape">
      <span>Harpia · Clínica</span>
      <Link href="/">Voltar ao início</Link>
    </footer>
    </>
  );
}
