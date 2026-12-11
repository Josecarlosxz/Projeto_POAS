// Helpers de chamada à API FastAPI.

const TOKEN_KEY = "ifscore_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api(url, { json, form, headers = {}, ...opcoes } = {}, mensagemPadrao = "Erro na requisição") {
  const cabecalhos = { ...headers };
  const token = getToken();
  if (token) cabecalhos.Authorization = `Bearer ${token}`;

  let body = opcoes.body;
  if (json !== undefined) {
    cabecalhos["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    body = new URLSearchParams(form); // application/x-www-form-urlencoded (aceito por Form(...))
  }

  const resposta = await fetch(url, { ...opcoes, headers: cabecalhos, body });
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => null);
    const detalhe = typeof erro?.detail === "string" ? erro.detail : null;
    if (resposta.status === 401 && getToken() === null) throw new Error("Faça login para continuar.");
    throw new Error(detalhe || mensagemPadrao);
  }
  return resposta.json().catch(() => null);
}

// Normaliza os dois formatos de notícia que o backend devolve:
//  - /api/noticias e /api/buscar-noticias: { imagem, fonte, titulo, descricao, link }
//  - basquete, ufc, nfl, formula1: formato cru da NewsAPI
export function normalizarNoticia(n) {
  return {
    imagem: n.imagem ?? n.urlToImage,
    fonte: n.fonte ?? n.source?.name ?? "",
    titulo: n.titulo ?? n.title,
    descricao: n.descricao ?? n.description ?? "",
    link: n.link ?? n.url,
  };
}