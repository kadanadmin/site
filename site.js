const topo = document.querySelector(".topo");
const botao = document.querySelector(".menu-botao");
const menu = document.querySelector(".menu");
const solucoes = document.querySelector(".solucoes");
const solucoesBotao = document.querySelector(".solucoes-botao");

botao?.addEventListener("click", () => {
  const aberto = menu.classList.toggle("aberto");
  botao.setAttribute("aria-expanded", aberto ? "true" : "false");
});

function abrirSolucoes(aberto) {
  solucoes?.classList.toggle("aberto", aberto);
  solucoesBotao?.setAttribute("aria-expanded", aberto ? "true" : "false");
}

solucoesBotao?.addEventListener("click", (evento) => {
  evento.stopPropagation();
  abrirSolucoes(!solucoes.classList.contains("aberto"));
});

document.addEventListener("click", (evento) => {
  if (!solucoes?.contains(evento.target)) abrirSolucoes(false);
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") abrirSolucoes(false);
});

menu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => menu.classList.remove("aberto"));
});

document.addEventListener("scroll", () => {
  topo?.classList.toggle("rolou", window.scrollY > 8);
});

document.querySelectorAll(".painel").forEach((painel) => {
  painel.addEventListener("pointermove", (evento) => {
    const area = painel.getBoundingClientRect();
    painel.style.setProperty("--x", `${evento.clientX - area.left}px`);
    painel.style.setProperty("--y", `${evento.clientY - area.top}px`);
  });
});

document.querySelectorAll(".visor").forEach((visor) => {
  visor.querySelectorAll("[data-aba]").forEach((botao) => {
    botao.addEventListener("click", () => {
      visor.querySelectorAll("[data-aba]").forEach((item) => item.classList.toggle("ativo", item === botao));
      visor.querySelectorAll("[data-painel]").forEach((painel) => {
        painel.classList.toggle("ativo", painel.dataset.painel === botao.dataset.aba);
      });
    });
  });
});
