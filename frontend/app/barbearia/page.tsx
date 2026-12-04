import type { Metadata } from "next";
import Link from "next/link";

import { ExemploBarbearia } from "@/components/site/exemplo-barbearia";
import { Visor } from "@/components/site/visor";

export const metadata: Metadata = {
  title: "Barbearia · Harpia",
  description: "Sistema da barbearia Harpia: o cliente marca e a casa acompanha a cadeira e o caixa.",
};

export default function BarbeariaPage() {
  return (
    <>
    <main>
      <section className="abertura barbearia">
        <div className="abertura-miolo">
          <p className="olho">Barbearia</p>
          <h1>O cliente marca. A cadeira entra no caixa.</h1>
          <p>
            Quem quer cortar o cabelo escolhe o horário sozinho. A equipe vê a agenda, o tempo parado e o que entrou no
            período.
          </p>
        </div>
      </section>
      <section className="exemplo barbearia" id="exemplo">
        <p className="olho">Exemplo do sistema</p>
        <h2>Marque um horário. A casa vê na hora.</h2>
        <p>Os nomes são de exemplo. Nada é gravado.</p>
        <ExemploBarbearia />
      </section>
      <Visor
        classe="barbearia"
        titulo="A barbearia inteira, dos dois lados."
        abas={[
          {
            id: "casa",
            rotulo: "A casa",
            itens: [
              { rotulo: "Faturamento", titulo: "O caixa de cada cadeira.", texto: "O que entrou no dia, na semana e no período, com a comissão de cada barbeiro." },
              { rotulo: "Ociosidade", titulo: "Onde a cadeira ficou livre.", texto: "O tempo parado aparece ao lado do que foi faturado." },
              { rotulo: "Agenda", titulo: "A equipe no mesmo quadro.", texto: "Iniciar, concluir ou cancelar o horário sem perder o cliente de vista." },
              { rotulo: "Carga horária", titulo: "O expediente de cada barbeiro.", texto: "Serviços, clientes e a carga do dia ficam no mesmo sistema." },
            ],
          },
          {
            id: "cliente",
            rotulo: "O cliente",
            itens: [
              { rotulo: "Agendamento", titulo: "O cliente marca sozinho.", texto: "Uma página pública, sem precisar ligar para a barbearia." },
              { rotulo: "Escolha", titulo: "Serviço, barbeiro e hora.", texto: "O valor e a duração aparecem antes de confirmar." },
              { rotulo: "Cancelamento", titulo: "Desmarca pelo mesmo acesso.", texto: "O horário volta para a agenda da casa." },
              { rotulo: "Caixa", titulo: "O corte entra no faturamento.", texto: "Quando a casa conclui, o valor soma no período e na cadeira daquele barbeiro." },
            ],
          },
        ]}
      />
      <section className="chamada">
        <h2>Quinze minutos na chamada.</h2>
        <p>Você vê um cliente marcando e a barbearia acompanhando a cadeira e o caixa. Os dados são de exemplo.</p>
      </section>
    </main>
    <footer className="rodape">
      <span>Harpia · Barbearia</span>
      <Link href="/">Voltar ao início</Link>
    </footer>
    </>
  );
}
