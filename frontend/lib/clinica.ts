const RESERVADOS = new Set(["www", "api", "admin", "app", "localhost", "static", "media"]);

export function slugDoNome(nome: string) {
  const semAcento = nome.normalize("NFKD").replace(/\p{M}/gu, "");
  const slug = semAcento
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
  return slug || "clinica";
}

export function slugReservado(slug: string) {
  return RESERVADOS.has(slug);
}

export function enderecoDaClinica(slug: string) {
  const origem = new URL(process.env.NEXT_PUBLIC_CLINICA_ORIGIN || "http://127.0.0.1:3000");
  const hostname = origem.hostname;
  origem.hostname =
    hostname === "localhost" || hostname === "127.0.0.1" ? `${slug}.localhost` : `${slug}.${hostname}`;
  origem.pathname = "/login";
  origem.search = "";
  origem.hash = "";
  return origem.toString().replace(/\/$/, "");
}

export function mascaraCnpj(valor: string) {
  const digitos = valor.replace(/\D/g, "").slice(0, 14);
  let texto = digitos.slice(0, 2);
  if (digitos.length > 2) texto += `.${digitos.slice(2, 5)}`;
  if (digitos.length > 5) texto += `.${digitos.slice(5, 8)}`;
  if (digitos.length > 8) texto += `/${digitos.slice(8, 12)}`;
  if (digitos.length > 12) texto += `-${digitos.slice(12, 14)}`;
  return texto;
}

function digito(base: string, pesos: number[]) {
  const soma = pesos.reduce((total, peso, indice) => total + Number(base[indice]) * peso, 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function cnpjValido(valor: string) {
  const digitos = valor.replace(/\D/g, "");
  if (!/^\d{14}$/.test(digitos) || /^(\d)\1{13}$/.test(digitos)) return false;
  const primeiro = digito(digitos, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const segundo = digito(digitos, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  return digitos.endsWith(`${primeiro}${segundo}`);
}

export function emailValido(valor: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);
}

export function mensagemApi(erro: unknown) {
  if (!erro || typeof erro !== "object") return "Não foi possível concluir agora.";
  const corpo = erro as { detail?: unknown };
  if (typeof corpo.detail === "string") return corpo.detail;
  for (const valor of Object.values(erro)) {
    const lista = Array.isArray(valor) ? valor : [valor];
    const texto = lista.find((item) => typeof item === "string");
    if (texto) return texto;
  }
  return "Não foi possível concluir agora.";
}
