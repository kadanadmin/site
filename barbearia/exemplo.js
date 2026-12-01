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

const estado = {
  passo: 1,
  servico: null,
  barbeiro: null,
  hora: "",
  cliente: "",
  marcado: false,
  agenda: [
    { hora: "09:00", cliente: "Ana Lima", barbeiro: "Caio", servico: "Corte", minutos: 40, valor: 45, status: "concluido" },
    { hora: "10:30", cliente: "Bruno Dias", barbeiro: "Miguel", servico: "Barba", minutos: 30, valor: 35, status: "em_atendimento" },
    { hora: "14:00", cliente: "Rafael Souza", barbeiro: "Davi", servico: "Corte e barba", minutos: 70, valor: 70, status: "marcado" },
  ],
};

const cliente = document.querySelector("[data-lado='cliente']");
const casa = document.querySelector("[data-lado='casa']");

function reais(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ocupado(barbeiro, hora) {
  return estado.agenda.some(
    (item) => item.barbeiro === barbeiro && item.hora === hora && item.status !== "cancelado",
  );
}

function ativos() {
  return estado.agenda.filter((item) => item.status !== "cancelado");
}

function duracao(minutos) {
  const horasCheias = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horasCheias && resto) return `${horasCheias}h ${resto}`;
  if (horasCheias) return `${horasCheias}h`;
  return `${resto}min`;
}

function desenharCliente() {
  const passos = ["Serviço", "Barbeiro", "Horário", "Dados"];
  const trilhas = passos
    .map((nome, indice) => {
      const numero = indice + 1;
      const classe = numero < estado.passo ? "feito" : numero === estado.passo ? "atual" : "";
      return `<li class="${classe}"><span></span><small>${nome}</small></li>`;
    })
    .join("");

  if (estado.marcado) {
    cliente.innerHTML = `
      <h2 class="tela-titulo">O cliente</h2>
      <section class="confirmado">
        <h3>Horário marcado</h3>
        <div><dt>Cliente</dt><dd>${estado.cliente}</dd></div>
        <div><dt>Barbeiro</dt><dd>${estado.barbeiro}</dd></div>
        <div><dt>Serviço</dt><dd>${estado.servico.nome}</dd></div>
        <div><dt>Quando</dt><dd>${estado.hora}</dd></div>
        <div><dt>Valor</dt><dd>${reais(estado.servico.valor)}</dd></div>
      </section>
      <button class="voltar" type="button" data-acao="outro">Marcar outro</button>`;
    return;
  }

  let miolo = "";
  if (estado.passo === 1) {
    miolo = servicos
      .map(
        (item, indice) => `
        <button class="escolha" type="button" data-servico="${indice}">
          <i class="cor"></i>
          <span><strong>${item.nome}</strong><em>${item.minutos} min</em></span>
          <span class="preco">${reais(item.valor)}</span>
        </button>`,
      )
      .join("");
  } else if (estado.passo === 2) {
    miolo = barbeiros
      .filter((item) => item.faz.includes(estado.servico.nome))
      .map(
        (item) => `
        <button class="escolha" type="button" data-barbeiro="${item.nome}">
          <span><strong>${item.nome}</strong></span>
        </button>`,
      )
      .join("");
    miolo += `<button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  } else if (estado.passo === 3) {
    miolo = `<div class="horas">${horas
      .map((hora) => {
        const livre = !ocupado(estado.barbeiro, hora);
        return `<button type="button" data-hora="${hora}" ${livre ? "" : "disabled"}>${hora}</button>`;
      })
      .join("")}</div><button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  } else {
    miolo = `<div class="nomes">${nomes
      .map((nome) => `<button class="escolha" type="button" data-nome="${nome}"><strong>${nome}</strong></button>`)
      .join("")}</div><button class="voltar" type="button" data-acao="voltar">Voltar</button>`;
  }

  cliente.innerHTML = `
    <h2 class="tela-titulo">O cliente</h2>
    <ol class="passos">${trilhas}</ol>
    ${miolo}`;
}

function desenharCasa() {
  const concluidos = ativos().filter((item) => item.status === "concluido");
  const faturado = concluidos.reduce((soma, item) => soma + item.valor, 0);
  const ocupados = ativos().reduce((soma, item) => soma + item.minutos, 0);
  const livre = Math.max(expediente - ocupados, 0);
  const parte = Math.round((livre / expediente) * 100);
  const proximos = ativos()
    .filter((item) => item.status === "marcado" || item.status === "em_atendimento")
    .sort((a, b) => a.hora.localeCompare(b.hora));

  const lista = proximos.length
    ? proximos
        .map((item, indice) => {
          const acao =
            item.status === "marcado"
              ? `<button type="button" data-iniciar="${indice}">Iniciar</button><button class="claro" type="button" data-cancelar="${indice}">Cancelar horário</button>`
              : `<button type="button" data-concluir="${indice}">Concluir</button><button class="claro" type="button" data-cancelar="${indice}">Cancelar horário</button>`;
          const selo = item.status === "marcado" ? "Marcado" : "Em atendimento";
          return `<div class="item">
            <span class="hora">${item.hora}</span>
            <span class="quem"><strong>${item.cliente} · ${item.barbeiro}</strong><span class="miudo">${item.servico}</span></span>
            <span class="selo">${selo}</span>
            <span class="acoes">${acao}</span>
          </div>`;
        })
        .join("")
    : `<p>Nenhum horário restante hoje.</p>`;

  casa.innerHTML = `
    <h2 class="tela-titulo">A casa</h2>
    <div class="resumo">
      <span><em class="miudo">Faturado</em><strong>${reais(faturado)}</strong></span>
      <span><em class="miudo">Ociosidade</em><strong>${parte}% livre</strong><em class="miudo">${duracao(livre)} de ${duracao(expediente)}</em></span>
    </div>
    <div class="agenda">${lista}</div>`;

  casa.querySelectorAll("[data-iniciar]").forEach((botao) => {
    botao.addEventListener("click", () => {
      proximos[Number(botao.dataset.iniciar)].status = "em_atendimento";
      desenharCasa();
    });
  });
  casa.querySelectorAll("[data-concluir]").forEach((botao) => {
    botao.addEventListener("click", () => {
      proximos[Number(botao.dataset.concluir)].status = "concluido";
      desenharCasa();
    });
  });
  casa.querySelectorAll("[data-cancelar]").forEach((botao) => {
    botao.addEventListener("click", () => {
      proximos[Number(botao.dataset.cancelar)].status = "cancelado";
      desenharCasa();
    });
  });
}

cliente?.addEventListener("click", (evento) => {
  const alvo = evento.target.closest("button");
  if (!alvo) return;
  if (alvo.dataset.servico != null) {
    estado.servico = servicos[Number(alvo.dataset.servico)];
    estado.passo = 2;
  } else if (alvo.dataset.barbeiro) {
    estado.barbeiro = alvo.dataset.barbeiro;
    estado.passo = 3;
  } else if (alvo.dataset.hora) {
    estado.hora = alvo.dataset.hora;
    estado.passo = 4;
  } else if (alvo.dataset.nome) {
    estado.cliente = alvo.dataset.nome;
    estado.agenda.push({
      hora: estado.hora,
      cliente: estado.cliente,
      barbeiro: estado.barbeiro,
      servico: estado.servico.nome,
      minutos: estado.servico.minutos,
      valor: estado.servico.valor,
      status: "marcado",
    });
    estado.marcado = true;
    desenharCasa();
  } else if (alvo.dataset.acao === "voltar") {
    estado.passo -= 1;
  } else if (alvo.dataset.acao === "outro") {
    estado.passo = 1;
    estado.servico = null;
    estado.barbeiro = null;
    estado.hora = "";
    estado.cliente = "";
    estado.marcado = false;
  }
  desenharCliente();
});

desenharCliente();
desenharCasa();
