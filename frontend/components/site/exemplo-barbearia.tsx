"use client";

import { useState } from "react";

type Horario = {
  hora: string;
  cliente: string;
  barbeiro: string;
  servico: string;
  minutos: number;
  valor: number;
  status: "marcado" | "em_atendimento" | "concluido" | "cancelado";
};

const servicos = [
  { nome: "Corte", minutos: 40, valor: 45 },
  { nome: "Barba", minutos: 30, valor: 35 },
  { nome: "Corte e barba", minutos: 70, valor: 70 },
];
const barbeiros = [
  { nome: "Caio", faz: ["Corte", "Barba", "Corte e barba"] },
  { nome: "Miguel", faz: ["Corte", "Corte e barba"] },
  { nome: "Davi", faz: ["Corte", "Barba"] },
];
const horas = ["09:00", "10:00", "10:30", "11:30", "14:00", "15:30", "17:00"];
const nomes = ["Lucas", "Pedro", "Henrique"];
const expediente = 24 * 60;
const passos = ["Serviço", "Barbeiro", "Horário", "Dados"];

function reais(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function duracao(minutos: number) {
  const horasCheias = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horasCheias && resto) return `${horasCheias}h ${resto}`;
  if (horasCheias) return `${horasCheias}h`;
  return `${resto}min`;
}

const inicial: Horario[] = [
  { hora: "09:00", cliente: "Ana Lima", barbeiro: "Caio", servico: "Corte", minutos: 40, valor: 45, status: "concluido" },
  { hora: "10:30", cliente: "Bruno Dias", barbeiro: "Miguel", servico: "Barba", minutos: 30, valor: 35, status: "em_atendimento" },
  { hora: "14:00", cliente: "Rafael Souza", barbeiro: "Davi", servico: "Corte e barba", minutos: 70, valor: 70, status: "marcado" },
];

export function ExemploBarbearia() {
  const [passo, setPasso] = useState(1);
  const [servico, setServico] = useState<(typeof servicos)[number] | null>(null);
  const [barbeiro, setBarbeiro] = useState("");
  const [hora, setHora] = useState("");
  const [cliente, setCliente] = useState("");
  const [marcado, setMarcado] = useState(false);
  const [agenda, setAgenda] = useState<Horario[]>(inicial);

  const ativos = agenda.filter((item) => item.status !== "cancelado");
  const ocupado = (nome: string, horario: string) =>
    agenda.some((item) => item.barbeiro === nome && item.hora === horario && item.status !== "cancelado");
  const faturado = ativos.filter((item) => item.status === "concluido").reduce((soma, item) => soma + item.valor, 0);
  const minutos = ativos.reduce((soma, item) => soma + item.minutos, 0);
  const livre = Math.max(expediente - minutos, 0);
  const parte = Math.round((livre / expediente) * 100);
  const proximos = ativos
    .filter((item) => item.status === "marcado" || item.status === "em_atendimento")
    .sort((a, b) => a.hora.localeCompare(b.hora));

  function mudar(chave: string, status: Horario["status"]) {
    setAgenda((atual) => atual.map((item) => (`${item.hora}-${item.cliente}` === chave ? { ...item, status } : item)));
  }

  return (
    <div className="telas">
      <div className="tela">
        <h2 className="tela-titulo">O cliente</h2>
        {marcado && servico ? (
          <>
            <section className="confirmado">
              <h3>Horário marcado</h3>
              <div><dt>Cliente</dt><dd>{cliente}</dd></div>
              <div><dt>Barbeiro</dt><dd>{barbeiro}</dd></div>
              <div><dt>Serviço</dt><dd>{servico.nome}</dd></div>
              <div><dt>Quando</dt><dd>{hora}</dd></div>
              <div><dt>Valor</dt><dd>{reais(servico.valor)}</dd></div>
            </section>
            <button className="voltar" type="button" onClick={() => { setPasso(1); setServico(null); setBarbeiro(""); setHora(""); setCliente(""); setMarcado(false); }}>
              Marcar outro
            </button>
          </>
        ) : (
          <>
            <ol className="passos">
              {passos.map((nome, indice) => {
                const numero = indice + 1;
                const classe = numero < passo ? "feito" : numero === passo ? "atual" : "";
                return <li key={nome} className={classe}><span /><small>{nome}</small></li>;
              })}
            </ol>
            {passo === 1
              ? servicos.map((item) => (
                  <button key={item.nome} className="escolha" type="button" onClick={() => { setServico(item); setPasso(2); }}>
                    <i className="cor" />
                    <span><strong>{item.nome}</strong><em>{item.minutos} min</em></span>
                    <span className="preco">{reais(item.valor)}</span>
                  </button>
                ))
              : null}
            {passo === 2 && servico
              ? barbeiros.filter((item) => item.faz.includes(servico.nome)).map((item) => (
                  <button key={item.nome} className="escolha" type="button" onClick={() => { setBarbeiro(item.nome); setPasso(3); }}>
                    <strong>{item.nome}</strong>
                  </button>
                ))
              : null}
            {passo === 3 ? (
              <div className="horas">
                {horas.map((item) => (
                  <button key={item} type="button" disabled={ocupado(barbeiro, item)} onClick={() => { setHora(item); setPasso(4); }}>
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
            {passo === 4 ? (
              <div className="nomes">
                {nomes.map((nome) => (
                  <button
                    key={nome}
                    className="escolha"
                    type="button"
                    onClick={() => {
                      if (!servico) return;
                      setCliente(nome);
                      setAgenda((atual) => [
                        ...atual,
                        { hora, cliente: nome, barbeiro, servico: servico.nome, minutos: servico.minutos, valor: servico.valor, status: "marcado" },
                      ]);
                      setMarcado(true);
                    }}
                  >
                    <strong>{nome}</strong>
                  </button>
                ))}
              </div>
            ) : null}
            {passo > 1 ? <button className="voltar" type="button" onClick={() => setPasso((atual) => atual - 1)}>Voltar</button> : null}
          </>
        )}
      </div>
      <div className="tela">
        <h2 className="tela-titulo">A casa</h2>
        <div className="resumo">
          <span><em className="miudo">Faturado</em><strong>{reais(faturado)}</strong></span>
          <span><em className="miudo">Ociosidade</em><strong>{parte}% livre</strong><em className="miudo">{duracao(livre)} de {duracao(expediente)}</em></span>
        </div>
        <div className="agenda">
          {proximos.length === 0 ? <p>Nenhum horário restante hoje.</p> : proximos.map((item) => (
            <div className="item" key={`${item.hora}-${item.cliente}`}>
              <span className="hora">{item.hora}</span>
              <span className="quem"><strong>{item.cliente} · {item.barbeiro}</strong><span className="miudo">{item.servico}</span></span>
              <span className="selo">{item.status === "marcado" ? "Marcado" : "Em atendimento"}</span>
              <span className="acoes">
                {item.status === "marcado" ? (
                  <button type="button" onClick={() => mudar(`${item.hora}-${item.cliente}`, "em_atendimento")}>Iniciar</button>
                ) : (
                  <button type="button" onClick={() => mudar(`${item.hora}-${item.cliente}`, "concluido")}>Concluir</button>
                )}
                <button className="claro" type="button" onClick={() => mudar(`${item.hora}-${item.cliente}`, "cancelado")}>Cancelar horário</button>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
