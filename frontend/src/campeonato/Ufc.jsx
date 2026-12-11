import { useState } from "react";
import { api } from "../api.js";

const METODOS = [["KO", "KO"], ["TKO", "TKO"], ["SUB", "SUB"], ["DEC", "DEC"], ["DQ", "DQ (desqualificação)"]];

// Mesmo confronto em cards diferentes ganha número (1ª vez sem número, depois 2, 3...).
function calcularNumeros(lutas) {
  const ordenadas = [...lutas].sort((a, b) => (a.card_id ?? 0) - (b.card_id ?? 0) || a.id - b.id);
  const contagem = new Map();
  const numeros = new Map();
  ordenadas.forEach((l) => {
    const chave = [l.time_casa, l.time_visitante].map((n) => n.toLowerCase()).sort().join("||");
    const n = (contagem.get(chave) || 0) + 1;
    contagem.set(chave, n);
    numeros.set(l.id, n);
  });
  return numeros;
}

function valorInicial(p) {
  if (p.metodo_vitoria === "EMPATE") return "__empate__";
  if (p.metodo_vitoria === "NC") return "__nc__";
  if (p.finalizada && p.gols_casa === 1) return p.time_casa;
  if (p.finalizada && p.gols_visitante === 1) return p.time_visitante;
  return "";
}

function LinhaLuta({ partida, numero, onMudou }) {
  const [escolha, setEscolha] = useState(valorInicial(partida));
  const [metodo, setMetodo] = useState(["EMPATE", "NC"].includes(partida.metodo_vitoria) ? "" : partida.metodo_vitoria || "");
  const [finalizada, setFinalizada] = useState(partida.finalizada);
  const semVencedor = escolha === "__empate__" || escolha === "__nc__";

  async function salvar() {
    const vencedor = semVencedor ? null : escolha;
    const met = escolha === "__empate__" ? "EMPATE" : escolha === "__nc__" ? "NC" : metodo;
    if (!escolha || !met) return alert("Escolha o resultado da luta (e o método, se houve vencedor).");
    try {
      await api(`/api/partidas/${partida.id}/resultado-luta`, { method: "PUT", json: { vencedor, metodo: met } }, "Erro ao salvar o resultado da luta");
      setFinalizada(true);
      await onMudou(true);
    } catch (e) {
      alert(e.message);
    }
  }

  async function remover() {
    if (!confirm("Remover essa luta?")) return;
    try {
      await api(`/api/lutas/${partida.id}`, { method: "DELETE" }, "Erro ao remover a luta");
      await onMudou(false);
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className={`prt-linha prt-linha--luta ${finalizada ? "prt-linha--finalizada" : ""}`}>
      <span className="tag-categoria">{partida.categoria || ""}</span>
      {partida.fase === "titulo" && (
        <span className="badge-titulo">
          <i className="fa-solid fa-trophy"></i> Cinturão
        </span>
      )}
      <span className="prt-time prt-time--casa">{partida.time_casa}</span>
      <span>vs</span>
      <span className="prt-time prt-time--visitante">
        {partida.time_visitante}
        {numero > 1 && <span className="numero-confronto"> {numero}</span>}
      </span>
      <select
        className="prt-select-vencedor"
        value={escolha}
        onChange={(e) => {
          setEscolha(e.target.value);
          if (e.target.value === "__empate__" || e.target.value === "__nc__") setMetodo("");
        }}
      >
        <option value="">Vencedor</option>
        <option value={partida.time_casa}>{partida.time_casa}</option>
        <option value={partida.time_visitante}>{partida.time_visitante}</option>
        <option value="__empate__">Empate</option>
        <option value="__nc__">NC (sem resultado)</option>
      </select>
      <select className="prt-select-metodo" disabled={semVencedor} value={metodo} onChange={(e) => setMetodo(e.target.value)}>
        <option value="">Método</option>
        {METODOS.map(([v, r]) => (
          <option key={v} value={v}>
            {r}
          </option>
        ))}
      </select>
      <button className="prt-btn-salvar-luta" onClick={salvar}>
        Salvar
      </button>
      {!finalizada && (
        <button className="prt-btn-remover-luta" title="Remover luta" onClick={remover}>
          &times;
        </button>
      )}
    </div>
  );
}

function FormAdicionarLuta({ card, categorias, onFeito }) {
  const nomesCategorias = Object.keys(categorias);
  const [categoria, setCategoria] = useState(nomesCategorias[0] || "");
  const lutadores = categorias[categoria] || [];
  const [l1, setL1] = useState(lutadores[0] || "");
  const [l2, setL2] = useState(lutadores[1] || lutadores[0] || "");
  const [tipo, setTipo] = useState("normal");

  function mudarCategoria(c) {
    const ls = categorias[c] || [];
    setCategoria(c);
    setL1(ls[0] || "");
    setL2(ls[Math.min(1, ls.length - 1)] || "");
  }

  async function adicionar() {
    if (!l1 || !l2 || l1 === l2) return alert("Escolha dois lutadores diferentes.");
    try {
      await api(
        `/api/cards/${card.id}/lutas`,
        { method: "POST", json: { categoria, lutador_casa: l1, lutador_visitante: l2, titulo: tipo === "titulo" } },
        "Erro ao adicionar a luta"
      );
      await onFeito();
    } catch (e) {
      alert(e.message);
    }
  }

  async function fechar() {
    if (!confirm("Fechar esse card? Depois de fechado não será possível adicionar novas lutas.")) return;
    try {
      await api(`/api/cards/${card.id}/fechar`, { method: "POST" }, "Erro ao fechar o card");
      await onFeito();
    } catch (e) {
      alert(e.message);
    }
  }

  const opcoes = lutadores.map((l) => (
    <option key={l} value={l}>
      {l}
    </option>
  ));

  return (
    <div className="form-luta-titulo form-adicionar-luta">
      <select value={categoria} onChange={(e) => mudarCategoria(e.target.value)}>
        {nomesCategorias.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select value={l1} onChange={(e) => setL1(e.target.value)}>{opcoes}</select>
      <span>vs</span>
      <select value={l2} onChange={(e) => setL2(e.target.value)}>{opcoes}</select>
      <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
        <option value="normal">Luta normal</option>
        <option value="titulo">Luta pelo cinturão</option>
      </select>
      <button type="button" className="btn-gerar-partidas" onClick={adicionar}>
        <i className="fa-solid fa-plus"></i> Adicionar luta
      </button>
      <button type="button" className="btn-fechar-card" onClick={fechar}>
        <i className="fa-solid fa-lock"></i> Fechar card
      </button>
    </div>
  );
}

export default function PartidasUFC({ campeonato, campeonatoId, partidas, cards, recarregar }) {
  const [nomeCard, setNomeCard] = useState("");
  const categorias = campeonato.configuracao?.categorias || {};
  const lutas = partidas.filter((p) => p.fase === null || p.fase === "titulo");
  const numeros = calcularNumeros(lutas);
  const cardsOrdenados = [...cards].sort((a, b) => b.id - a.id);
  const semCard = lutas.filter((p) => p.card_id == null).sort((a, b) => a.id - b.id);

  // recarrega partidas; a classificação só muda quando um resultado é salvo
  const aoMudar = (classificacaoMudou) => recarregar({ classificacao: classificacaoMudou });

  async function criarCard() {
    const nome = nomeCard.trim();
    if (!nome) return alert("Dê um nome ao card.");
    try {
      await api(`/api/campeonatos/${campeonatoId}/cards`, { method: "POST", json: { nome } }, "Erro ao criar o card");
      setNomeCard("");
      await recarregar();
    } catch (e) {
      alert(e.message);
    }
  }

  async function removerCard(id) {
    if (!confirm("Remover esse card e as lutas dele que ainda não têm resultado?")) return;
    try {
      await api(`/api/cards/${id}`, { method: "DELETE" }, "Erro ao remover o card");
      await recarregar();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div className="prt-lista">
      <div className="form-criar-card">
        <input
          type="text"
          maxLength={80}
          placeholder="Nome do card (ex: UFC 300)"
          value={nomeCard}
          onChange={(e) => setNomeCard(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), criarCard())}
        />
        <button type="button" className="btn-gerar-partidas" onClick={criarCard}>
          <i className="fa-solid fa-plus"></i> Criar card
        </button>
      </div>

      {cardsOrdenados.length === 0 && <p>Nenhum card criado ainda. Crie o primeiro para começar a marcar lutas.</p>}

      {cardsOrdenados.map((card) => {
        const lutasDoCard = lutas.filter((p) => p.card_id === card.id).sort((a, b) => a.id - b.id);
        return (
          <div className="card-ufc" key={card.id}>
            <div className="card-ufc-topo">
              <h3>
                {card.nome}
                {card.fechado && (
                  <span className="badge-card-fechado">
                    <i className="fa-solid fa-lock"></i>
                  </span>
                )}
              </h3>
              <button type="button" className="btn-remover-card" title="Remover card" onClick={() => removerCard(card.id)}>
                &times;
              </button>
            </div>

            {lutasDoCard.length === 0 && <p className="card-ufc-vazio">Nenhuma luta nesse card ainda.</p>}
            {lutasDoCard.map((l) => (
              <LinhaLuta key={l.id} partida={l} numero={numeros.get(l.id) || 1} onMudou={aoMudar} />
            ))}

            {card.fechado ? (
              <p className="card-ufc-vazio">Card Completo;</p>
            ) : (
              <FormAdicionarLuta card={card} categorias={categorias} onFeito={() => recarregar()} />
            )}
          </div>
        );
      })}

      {semCard.length > 0 && (
        <div className="card-ufc">
          <div className="card-ufc-topo">
            <h3>Lutas sem card</h3>
          </div>
          {semCard.map((l) => (
            <LinhaLuta key={l.id} partida={l} numero={numeros.get(l.id) || 1} onMudou={aoMudar} />
          ))}
        </div>
      )}
    </div>
  );
}
