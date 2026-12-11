// Decide como a página de detalhe se comporta a partir do esporte + configuração.
export function modoExibicao(c) {
  const config = c?.configuracao || {};
  switch (c?.esporte) {
    case "Futebol":
      return config.formato === "grupos_playoffs" ? "futebol_grupos" : "futebol_pontos_corridos";
    case "Basquete":
      return Object.keys(config.conferencias || {}).length >= 2 ? "basquete_conferencias" : "basquete_unica";
    case "UFC":
      return "ufc_categorias";
    case "NFL":
      return "nfl";
    case "Formula1":
      return "f1";
    default:
      return "generico";
  }
}

export const temAbas = (m) => ["futebol_grupos", "basquete_conferencias", "ufc_categorias", "nfl", "f1"].includes(m);
export const temPlayoffs = (m) => ["futebol_grupos", "basquete_unica", "basquete_conferencias", "nfl"].includes(m);

export function rotuloAba(esporte, nome) {
  if (esporte === "Basquete") return `Conferência ${nome}`;
  if (["UFC", "NFL", "Formula1"].includes(esporte)) return nome;
  return `Grupo ${nome}`;
}

export const chaveGrupo = (m) =>
  m === "futebol_grupos" ? "grupos" : m === "ufc_categorias" ? "categorias" : m === "f1" ? "tabelas" : "conferencias";

export const nomesDasAbas = (esporte, grupos) => {
  const nomes = Object.keys(grupos || {});
  return esporte === "Formula1" ? nomes : nomes.sort();
};
