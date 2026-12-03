const API = "http://localhost:3000";
const RESERVADOS = new Set(["www", "api", "admin", "app", "localhost", "static", "media"]);

function slugDoNome(nome) {
  const semAcento = nome.normalize("NFKD").replace(/\p{M}/gu, "");
  const slug = semAcento
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
  return slug || "clinica";
}

function enderecoDaClinica(slug) {
  const origem = new URL(API);
  const hostname = origem.hostname;
  origem.hostname =
    hostname === "localhost" || hostname === "127.0.0.1" ? `${slug}.localhost` : `${slug}.${hostname}`;
  origem.pathname = "/";
  origem.search = "";
  origem.hash = "";
  return origem.toString().replace(/\/$/, "");
}

function loginDaClinica(slug) {
  return `${enderecoDaClinica(slug)}/login`;
}

function mascaraCnpj(valor) {
  const digitos = valor.replace(/\D/g, "").slice(0, 14);
  let texto = digitos.slice(0, 2);
  if (digitos.length > 2) texto += `.${digitos.slice(2, 5)}`;
  if (digitos.length > 5) texto += `.${digitos.slice(5, 8)}`;
  if (digitos.length > 8) texto += `/${digitos.slice(8, 12)}`;
  if (digitos.length > 12) texto += `-${digitos.slice(12, 14)}`;
  return texto;
}

function digito(base, pesos) {
  const soma = pesos.reduce((total, peso, indice) => total + Number(base[indice]) * peso, 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function cnpjValido(valor) {
  const digitos = valor.replace(/\D/g, "");
  if (!/^\d{14}$/.test(digitos) || /^(\d)\1{13}$/.test(digitos)) return false;
  const primeiro = digito(digitos, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const segundo = digito(digitos, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return digitos.endsWith(`${primeiro}${segundo}`);
}

function emailValido(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}

function mostrar(aviso, texto) {
  aviso.hidden = !texto;
  aviso.textContent = texto || "";
}

function mensagem(erro) {
  if (!erro || typeof erro !== "object") return "Não foi possível concluir agora.";
  if (typeof erro.detail === "string") return erro.detail;
  for (const valor of Object.values(erro)) {
    const lista = Array.isArray(valor) ? valor : [valor];
    const texto = lista.find((item) => typeof item === "string");
    if (texto) return texto;
  }
  return "Não foi possível concluir agora.";
}

async function enviar(caminho, corpo) {
  let resposta;
  try {
    resposta = await fetch(`${API}${caminho}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(corpo),
    });
  } catch {
    throw new Error("Não foi possível conectar.");
  }
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(mensagem(dados));
  return dados;
}

const criar = document.querySelector("#criar");
const endereco = document.querySelector("#endereco");
const erroCriar = document.querySelector("#erro-criar");

function atualizarEndereco() {
  const nome = criar.nome.value.trim();
  endereco.classList.remove("invalido");
  if (!nome) {
    endereco.textContent = "O endereço aparece aqui conforme o nome.";
    return;
  }
  const slug = slugDoNome(nome);
  if (RESERVADOS.has(slug)) {
    endereco.textContent = "Esse nome não pode virar o endereço da clínica.";
    endereco.classList.add("invalido");
    return;
  }
  endereco.textContent = `Endereço: ${enderecoDaClinica(slug)}`;
}

criar.nome.addEventListener("input", atualizarEndereco);
criar.cnpj.addEventListener("input", () => {
  criar.cnpj.value = mascaraCnpj(criar.cnpj.value);
});

criar.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrar(erroCriar, "");
  const nome = criar.nome.value.trim();
  const slug = slugDoNome(nome);
  if (!nome) {
    mostrar(erroCriar, "Informe o nome da clínica.");
    return;
  }
  if (RESERVADOS.has(slug)) {
    mostrar(erroCriar, "Esse nome não pode virar o endereço da clínica.");
    return;
  }
  if (!cnpjValido(criar.cnpj.value)) {
    mostrar(erroCriar, "Informe um CNPJ válido.");
    return;
  }
  if (!criar.first_name.value.trim()) {
    mostrar(erroCriar, "Informe o nome.");
    return;
  }
  if (!criar.last_name.value.trim()) {
    mostrar(erroCriar, "Informe o sobrenome.");
    return;
  }
  if (!emailValido(criar.email.value.trim())) {
    mostrar(erroCriar, "Informe um e-mail válido.");
    return;
  }
  if (!criar.password.value) {
    mostrar(erroCriar, "Informe a senha.");
    return;
  }
  if (criar.password.value !== criar.password_confirm.value) {
    mostrar(erroCriar, "A confirmação não confere.");
    return;
  }
  const botao = criar.querySelector("button");
  botao.disabled = true;
  try {
    const criada = await enviar("/api/auth/cadastro/", {
      nome,
      cnpj: criar.cnpj.value,
      first_name: criar.first_name.value.trim(),
      last_name: criar.last_name.value.trim(),
      email: criar.email.value.trim(),
      password: criar.password.value,
      password_confirm: criar.password_confirm.value,
    });
    window.location.assign(loginDaClinica(criada.slug));
  } catch (erro) {
    mostrar(erroCriar, erro instanceof Error ? erro.message : "Não foi possível concluir agora.");
    botao.disabled = false;
  }
});

const encontrar = document.querySelector("#encontrar");
const erroEncontrar = document.querySelector("#erro-encontrar");

encontrar.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mostrar(erroEncontrar, "");
  const email = encontrar.email.value.trim();
  if (!emailValido(email)) {
    mostrar(erroEncontrar, "Informe um e-mail válido.");
    return;
  }
  const botao = encontrar.querySelector("button");
  botao.disabled = true;
  try {
    const clinica = await enviar("/api/auth/encontrar/", { email });
    window.location.assign(loginDaClinica(clinica.slug));
  } catch (erro) {
    mostrar(erroEncontrar, erro instanceof Error ? erro.message : "Não foi possível concluir agora.");
    botao.disabled = false;
  }
});
