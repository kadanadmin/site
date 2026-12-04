"use client";

import { useState } from "react";

type Consulta = {
  hora: string;
  paciente: string;
  profissional: string;
  tipo: string;
  valor: number;
  status: "agendada" | "realizada" | "cancelada";
  confirmada: boolean;
  pago: boolean;
};

const tipos = [
  { nome: "Consulta", minutos: 50, valor: 250 },
  { nome: "Retorno", minutos: 30, valor: 150 },
];
const profissionais = ["Marina", "Paulo"];
const horas = ["08:00", "09:30", "11:00", "14:00", "16:00"];
const pacientes = ["Clara", "Lara", "Theo"];
const passos = ["Tipo", "Profissional", "Horário", "Paciente"];

function reais(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const inicial: Consulta[] = [
  { hora: "09:00", paciente: "Helena", profissional: "Marina", tipo: "Consulta", valor: 250, status: "realizada", confirmada: true, pago: true },
  { hora: "11:00", paciente: "João", profissional: "Paulo", tipo: "Retorno", valor: 150, status: "agendada", confirmada: false, pago: false },
];

export function ExemploClinica() {
  const [passo, setPasso] = useState(1);
  const [tipo, setTipo] = useState<(typeof tipos)[number] | null>(null);
  const [profissional, setProfissional] = useState("");
  const [hora, setHora] = useState("");
  const [pacienteAtual, setPacienteAtual] = useState("João");
  const [marcado, setMarcado] = useState(false);
  const [agenda, setAgenda] = useState<Consulta[]>(inicial);

  const ocupado = (nome: string, horario: string) =>
    agenda.some((item) => item.profissional === nome && item.hora === horario && item.status !== "cancelada");
  const doPaciente = agenda
    .filter((item) => item.paciente === pacienteAtual && item.status !== "cancelada")
    .sort((a, b) => a.hora.localeCompare(b.hora));
  const aberto = doPaciente.filter((item) => !item.pago).reduce((soma, item) => soma + item.valor, 0);
  const ultima = agenda.at(-1);

  function confirmar(horario: string) {
    setAgenda((atual) =>
      atual.map((item) => (item.paciente === pacienteAtual && item.hora === horario ? { ...item, confirmada: true } : item)),
    );
  }

  return (
    <div className="telas">
      <div className="tela">
        <h2 className="tela-titulo">A recepção</h2>
        {marcado && ultima ? (
          <>
            <section className="confirmado">
              <h3>Consulta marcada</h3>
              <div><dt>Paciente</dt><dd>{ultima.paciente}</dd></div>
              <div><dt>Profissional</dt><dd>{ultima.profissional}</dd></div>
              <div><dt>Tipo</dt><dd>{ultima.tipo}</dd></div>
              <div><dt>Quando</dt><dd>{ultima.hora}</dd></div>
              <div><dt>Valor</dt><dd>{reais(ultima.valor)}</dd></div>
              {ultima.status === "agendada" ? (
                <button type="button" onClick={() => setAgenda((atual) => atual.map((item, i) => (i === atual.length - 1 ? { ...item, status: "realizada" } : item)))}>
                  Compareceu
                </button>
              ) : ultima.pago ? (
                <p className="miudo">Recebido.</p>
              ) : (
                <button type="button" onClick={() => setAgenda((atual) => atual.map((item, i) => (i === atual.length - 1 ? { ...item, pago: true } : item)))}>
                  Receber {reais(ultima.valor)}
                </button>
              )}
            </section>
            <button className="voltar" type="button" onClick={() => { setPasso(1); setTipo(null); setProfissional(""); setHora(""); setMarcado(false); }}>
              Marcar outra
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
              ? tipos.map((item) => (
                  <button key={item.nome} className="escolha" type="button" onClick={() => { setTipo(item); setPasso(2); }}>
                    <span><strong>{item.nome}</strong><em>{item.minutos} min</em></span>
                    <span className="preco">{reais(item.valor)}</span>
                  </button>
                ))
              : null}
            {passo === 2
              ? profissionais.map((nome) => (
                  <button key={nome} className="escolha" type="button" onClick={() => { setProfissional(nome); setPasso(3); }}>
                    <strong>{nome}</strong>
                  </button>
                ))
              : null}
            {passo === 3 ? (
              <div className="horas">
                {horas.map((item) => (
                  <button key={item} type="button" disabled={ocupado(profissional, item)} onClick={() => { setHora(item); setPasso(4); }}>
                    {item}
                  </button>
                ))}
              </div>
            ) : null}
            {passo === 4 ? (
              <div className="nomes">
                {pacientes.map((nome) => (
                  <button
                    key={nome}
                    className="escolha"
                    type="button"
                    onClick={() => {
                      if (!tipo) return;
                      setPacienteAtual(nome);
                      setAgenda((atual) => [
                        ...atual,
                        { hora, paciente: nome, profissional, tipo: tipo.nome, valor: tipo.valor, status: "agendada", confirmada: false, pago: false },
                      ]);
                      setMarcado(true);
                    }}
                  >
                    <strong>{nome}</strong>
                  </button>
                ))}
              </div>
            ) : null}
            {passo > 1 ? (
              <button className="voltar" type="button" onClick={() => setPasso((atual) => atual - 1)}>Voltar</button>
            ) : null}
          </>
        )}
      </div>
      <div className="tela">
        <h2 className="tela-titulo">O paciente · {pacienteAtual}</h2>
        <div className="resumo">
          <span><em className="miudo">Em aberto</em><strong>{reais(aberto)}</strong></span>
          <span><em className="miudo">Consultas</em><strong>{doPaciente.length}</strong></span>
        </div>
        <div className="agenda">
          {doPaciente.length === 0 ? <p>Nenhuma consulta.</p> : doPaciente.map((item) => (
            <div className="item" key={`${item.hora}-${item.tipo}`}>
              <span className="hora">{item.hora}</span>
              <span className="quem"><strong>{item.tipo}</strong><span className="miudo">{item.profissional}</span></span>
              <span className="selo">{item.status === "realizada" ? "Realizada" : item.confirmada ? "Confirmada" : "Agendada"}</span>
              {item.status === "agendada" && !item.confirmada ? (
                <span className="acoes"><button type="button" onClick={() => confirmar(item.hora)}>Confirmar</button></span>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
