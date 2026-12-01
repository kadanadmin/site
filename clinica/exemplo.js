const tipos = [
  { nome: "Consulta", minutos: 50, valor: 250 },
  { nome: "Retorno", minutos: 30, valor: 150 },
];

const profissionais = ["Marina", "Paulo"];
const horas = ["08:00", "09:30", "11:00", "14:00", "16:00"];
const pacientes = ["Clara", "Lara", "Theo"];

const estado = {
  passo: 1,
  tipo: null,
  profissional: "",
  hora: "",
  paciente: "João",
  marcado: false,
  agenda: [
    {
      hora: "09:00",
      paciente: "Helena",
      profissional: "Marina",
      tipo: "Consulta",
      valor: 250,
      status: "realizada",
      confirmada: true,
      pago: true,
    },
    {
      hora: "11:00",
      paciente: "João",
      profissional: "Paulo",
      tipo: "Retorno",
      valor: 150,
      status: "agendada",
      confirmada: false,
      pago: false,
    },
  ],
};

const recepcao = document.querySelector("[data-lado='recepcao']");
const portal = document.querySelector("[data-lado='paciente']");

function reais(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ocupado(profissional, hora) {
  return estado.agenda.some(
    (item) => item.profissional === profissional && item.hora === hora && item.status !== "cancelada",
  );
}

function doPaciente() {
  return estado.agenda.filter((item) => item.paciente === estado.paciente && item.status !== "cancelada");
}

function emAberto() {
  return doPaciente()
    .filter((item) => !item.pago)
    .reduce((soma, item) => soma + item.valor, 0);
}

function desenharRecepcao() {
  const passos = ["Tipo", "Profissional", "Horário", "Paciente"];
  const trilhas = passos
    .map((nome, indice) => {
      const numero = indice + 1;
      const classe = numero < estado.passo ? "feito" : numero === estado.passo ? "atual" : "";
      return `<li class="${classe}"><span></span><small>${nome}</small></li>`;
    })
    .join("");

  if (estado.marcado) {
    const consulta = estado.agenda.at(-1);
    const acao =
      consulta.status === "agendada"
        ? `<button type="button" data-acao="compareceu">Compareceu</button>`
        : consulta.pago
          ? `<p class="miudo">Recebido.</p>`
          : `<button type="button" data-acao="receber">Receber ${reais(consulta.valor)}</button>`;
    recepcao.innerHTML = `
      <h2 class="tela-titulo">A recepção</h2>
      <section class="confirmado">
        <h3>Consulta marcada</h3>
        <div><dt>Paciente</dt><dd>${consulta.paciente}</dd></div>
        <div><dt>Profissional</dt><dd>${consulta.profissional}</dd></div>
        <div><dt>Tipo</dt><dd>${consulta.tipo}</dd></div>
        <div><dt>Quando</dt><dd>${consulta.hora}</dd></div>
        <div><dt>Valor</dt><dd>${reais(consulta.valor)}</dd></div>
        ${acao}
      </section>
      <button class="voltar" type="button" data-acao="outra">Marcar outra</button>`;
    return;
  }

  let miolo = "";
  if (estado.passo === 1) {
    miolo = tipos
      .map(
        (item, indice) => `
        <button class="escolha" type="button" data-tipo="${indice}">
          <span><strong>${item.nome}</strong><em>${item.minutos} min</em></span>
          <span class="preco">${reais(item.valor)}</span>
        </button>`,
      )
      .join("");
  } else if (estado.passo === 2) {
    miolo = profissionais
      .map((nome) => `<button class="escolha" type="button" data-profissional="${nome}"><strong>${nome}</strong></button>`)
      .join("");
    miolo += `<button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  } else if (estado.passo === 3) {
    miolo = `<div class="horas">${horas
      .map((hora) => {
        const livre = !ocupado(estado.profissional, hora);
        return `<button type="button" data-hora="${hora}" ${livre ? "" : "disabled"}>${hora}</button>`;
      })
      .join("")}</div><button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  } else {
    miolo = `<div class="nomes">${pacientes
      .map((nome) => `<button class="escolha" type="button" data-paciente="${nome}"><strong>${nome}</strong></button>`)
      .join("")}</div><button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  }

  recepcao.innerHTML = `
    <h2 class="tela-titulo">A recepção</h2>
    <ol class="passos">${trilhas}</ol>
    ${miolo}`;
}

function desenharPaciente() {
  const consultas = doPaciente().sort((a, b) => a.hora.localeCompare(b.hora));
  const lista = consultas.length
    ? consultas
        .map((item) => {
          const selo =
            item.status === "realizada" ? "Realizada" : item.confirmada ? "Confirmada" : "Agendada";
          const acao =
            item.status === "agendada" && !item.confirmada
              ? `<span class="acoes"><button type="button" data-confirmar="${item.hora}">Confirmar</button></span>`
              : "";
          return `<div class="item">
            <span class="hora">${item.hora}</span>
            <span class="quem"><strong>${item.tipo}</strong><span class="miudo">${item.profissional}</span></span>
            <span class="selo">${selo}</span>
            ${acao}
          </div>`;
        })
        .join("")
    : `<p>Nenhuma consulta.</p>`;

  portal.innerHTML = `
    <h2 class="tela-titulo">O paciente · ${estado.paciente}</h2>
    <div class="resumo">
      <span><em class="miudo">Em aberto</em><strong>${reais(emAberto())}</strong></span>
      <span><em class="miudo">Consultas</em><strong>${consultas.length}</strong></span>
    </div>
    <div class="agenda">${lista}</div>`;

  portal.querySelectorAll("[data-confirmar]").forEach((botao) => {
    botao.addEventListener("click", () => {
      const consulta = consultas.find((item) => item.hora === botao.dataset.confirmar);
      if (consulta) consulta.confirmada = true;
      desenharPaciente();
    });
  });
}

recepcao?.addEventListener("click", (evento) => {
  const alvo = evento.target.closest("button");
  if (!alvo) return;
  if (alvo.dataset.tipo != null) {
    estado.tipo = tipos[Number(alvo.dataset.tipo)];
    estado.passo = 2;
  } else if (alvo.dataset.profissional) {
    estado.profissional = alvo.dataset.profissional;
    estado.passo = 3;
  } else if (alvo.dataset.hora) {
    estado.hora = alvo.dataset.hora;
    estado.passo = 4;
  } else if (alvo.dataset.paciente) {
    estado.paciente = alvo.dataset.paciente;
    estado.agenda.push({
      hora: estado.hora,
      paciente: estado.paciente,
      profissional: estado.profissional,
      tipo: estado.tipo.nome,
      valor: estado.tipo.valor,
      status: "agendada",
      confirmada: false,
      pago: false,
    });
    estado.marcado = true;
    desenharPaciente();
  } else if (alvo.dataset.acao === "voltar") {
    estado.passo -= 1;
  } else if (alvo.dataset.acao === "outra") {
    estado.passo = 1;
    estado.tipo = null;
    estado.profissional = "";
    estado.hora = "";
    estado.marcado = false;
  } else if (alvo.dataset.acao === "compareceu") {
    estado.agenda.at(-1).status = "realizada";
    desenharPaciente();
  } else if (alvo.dataset.acao === "receber") {
    estado.agenda.at(-1).pago = true;
    desenharPaciente();
  }
  desenharRecepcao();
});

desenharRecepcao();
desenharPaciente();
