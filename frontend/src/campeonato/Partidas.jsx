import { useState } from "react";
import { api } from "../api.js";

// Uma linha de partida com placar editável (e pênaltis em mata-mata do futebol).
export function LinhaPartida({ partida, permitirPenaltis, esporte, onSalvo }) {
  const [casa, setCasa] = useState(partida.gols_casa ?? "");
  const [vis, setVis] = useState(partida.gols_visitante ?? "");
  const [penaltis, setPenaltis] = useState(partida.vencedor_penaltis ?? "");
  const [finalizada, setFinalizada] = useState(partida.finalizada);

  const empatado = casa !== "" && vis !== "" && String(casa) === String(vis);

  async function salvar() {
    if (casa === "" || vis === "") return alert("Preencha o placar dos dois times.");
    if (esporte === "Basquete" && empatado) return alert("Basquete não permite empate — ajuste o placar.");
    if (permitirPenaltis && empatado && !penaltis)
      return alert("Essa fase é eliminatória: em caso de empate, informe o vencedor nos pênaltis.");

    try {
      await api(
        `/api/partidas/${partida.id}/resultado`,
        {
          method: "PUT",
          json: {
            gols_casa: parseInt(casa, 10),
            gols_visitante: parseInt(vis, 10),
            vencedor_penaltis: permitirPenaltis ? penaltis || null : null,
          },
        },
        "Erro ao salvar resultado"
      );
      setFinalizada(true);
      await onSalvo();
    } catch (e) {
      alert(e.message || "Erro ao salvar o placar. Tente novamente.");
    }
  }

  return (
    <div className={`prt-linha ${finalizada ? "prt-linha--finalizada" : ""}`}>
      <span className="prt-time prt-time--casa">{partida.time_casa}</span>
      <input type="number" min="0" className="prt-input" value={casa} onChange={(e) => setCasa(e.target.value)} />
      <span>x</span>
      <input type="number" min="0" className="prt-input" value={vis} onChange={(e) => setVis(e.target.value)} />
      <span className="prt-time prt-time--visitante">{partida.time_visitante}</span>
      {permitirPenaltis && (
        <select
          className="prt-select-penaltis"
          style={empatado ? undefined : { display: "none" }}
          value={penaltis}
          onChange={(e) => setPenaltis(e.target.value)}
        >
          <option value="">Pênaltis: quem venceu?</option>
          <option value={partida.time_casa}>{partida.time_casa}</option>
          <option value={partida.time_visitante}>{partida.time_visitante}</option>
        </select>
      )}
      <button className="prt-btn-salvar" onClick={salvar}>
        Salvar
      </button>
    </div>
  );
}

function agrupar(partidas, chaveFn) {
  const mapa = new Map();
  partidas.forEach((p) => {
    const k = chaveFn(p);
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(p);
  });
  return [...mapa.values()];
}

export function BlocoRodadas({ partidas, rotuloFn, esporte, onSalvo }) {
  if (!partidas.length) return null;
  return agrupar(partidas, (p) => `${p.turno}-${p.rodada}`).map((grupo) => (
    <div className="prt-rodada" key={`${grupo[0].turno}-${grupo[0].rodada}`}>
      <h3>{rotuloFn(grupo[0])}</h3>
      {grupo.map((p) => (
        <LinhaPartida key={p.id} partida={p} esporte={esporte} onSalvo={onSalvo} />
      ))}
    </div>
  ));
}

export function BlocoEtapa({ partidas, permitirPenaltis, esporte, onSalvo }) {
  if (!partidas.length) return null;
  return agrupar(partidas, (p) => `${p.etapa}||${p.conferencia || ""}`).map((grupo) => {
    const { etapa, conferencia } = grupo[0];
    return (
      <div className="prt-rodada" key={`${etapa}||${conferencia || ""}`}>
        <h3>{conferencia ? `${etapa} — Conferência ${conferencia}` : etapa}</h3>
        {grupo.map((p) => (
          <LinhaPartida key={p.id} partida={p} permitirPenaltis={permitirPenaltis} esporte={esporte} onSalvo={onSalvo} />
        ))}
      </div>
    );
  });
}
