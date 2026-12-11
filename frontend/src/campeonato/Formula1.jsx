import { useState } from "react";
import { api } from "../api.js";

function Sessao({ corrida, sessao, pilotos, tabelaPontos, abrir, onSalvo }) {
  const resultado = corrida.sessoes?.[sessao] || [];
  const [ordem, setOrdem] = useState(() => pilotos.map((_, i) => resultado[i]?.piloto || ""));
  const rotulo = sessao === "sprint" ? "Sprint" : "Corrida";

  const usados = new Set(ordem.filter(Boolean));

  async function salvar() {
    const ultimo = ordem.reduce((u, v, i) => (v ? i : u), -1);
    const classificacao = ordem.slice(0, ultimo + 1);
    if (classificacao.length === 0) return alert("Escolha ao menos o vencedor.");
    if (classificacao.some((p) => !p)) return alert("Preencha as posições em ordem, sem pular nenhuma. Quem abandonou fica no fim, sem posição.");
    try {
      await api(`/api/corridas/${corrida.id}/resultado`, { method: "PUT", json: { sessao, classificacao } }, "Erro ao salvar o resultado");
      await onSalvo();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <details className="f1-sessao" open={abrir && !resultado.length ? true : undefined}>
      <summary>
        <strong>{rotulo}</strong> — {resultado.length ? `vencedor: ${resultado[0].piloto}` : "sem resultado"}
      </summary>
      <div className="f1-slots">
        {pilotos.map((_, i) => (
          <div className="f1-slot" key={i}>
            <span className="f1-slot-pos">P{i + 1}</span>
            <select value={ordem[i]} onChange={(e) => setOrdem((o) => o.map((v, j) => (j === i ? e.target.value : v)))}>
              <option value="">—</option>
              {pilotos.map((p) => (
                <option key={p.nome} value={p.nome} disabled={usados.has(p.nome) && ordem[i] !== p.nome}>
                  {p.nome} ({p.equipe})
                </option>
              ))}
            </select>
            <span className="f1-slot-pts">{tabelaPontos[i] ?? 0} pts</span>
          </div>
        ))}
      </div>
      <p className="f1-aviso">Quem não aparece na lista (abandonou ou foi desclassificado) fica sem pontos.</p>
      <button type="button" className="btn-gerar-partidas" onClick={salvar}>
        Salvar resultado
      </button>
    </details>
  );
}

export default function PartidasF1({ campeonato, campeonatoId, corridas, pontos, recarregar }) {
  const [nome, setNome] = useState("");
  const [sprint, setSprint] = useState(false);

  const equipes = campeonato.configuracao?.equipes || {};
  const pilotos = Object.entries(equipes).flatMap(([equipe, ps]) => ps.map((n) => ({ nome: n, equipe })));
  const ordenadas = [...corridas].sort((a, b) => b.id - a.id);

  async function criar() {
    const n = nome.trim();
    if (!n) return alert("Dê um nome ao Grande Prêmio.");
    try {
      await api(`/api/campeonatos/${campeonatoId}/corridas`, { method: "POST", json: { nome: n, sprint } }, "Erro ao criar o Grande Prêmio");
      setNome("");
      setSprint(false);
      await recarregar();
    } catch (e) {
      alert(e.message);
    }
  }

  async function remover(id) {
    if (!confirm("Remover esse Grande Prêmio e os resultados dele?")) return;
    try {
      await api(`/api/corridas/${id}`, { method: "DELETE" }, "Erro ao remover o Grande Prêmio");
      await recarregar({ classificacao: true });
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
          placeholder="Nome do Grande Prêmio (ex: GP da Austrália)"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), criar())}
        />
        <label className="check-sprint">
          <input type="checkbox" checked={sprint} onChange={(e) => setSprint(e.target.checked)} /> Fim de semana de Sprint
        </label>
        <button type="button" className="btn-gerar-partidas" onClick={criar}>
          <i className="fa-solid fa-plus"></i> Criar Grande Prêmio
        </button>
      </div>

      {ordenadas.length === 0 && <p>Nenhum Grande Prêmio criado ainda. Crie o primeiro para lançar os resultados.</p>}

      {ordenadas.map((corrida, indice) => (
        <div className="card-ufc" key={corrida.id}>
          <div className="card-ufc-topo">
            <h3>
              {corrida.nome} {corrida.sprint && <span className="badge-sprint">Sprint</span>}
            </h3>
            <button type="button" className="btn-remover-card" title="Remover Grande Prêmio" onClick={() => remover(corrida.id)}>
              &times;
            </button>
          </div>
          {["corrida", ...(corrida.sprint ? ["sprint"] : [])].map((s) => (
            <Sessao
              key={`${corrida.id}-${s}-${JSON.stringify(corrida.sessoes?.[s] || [])}`}
              corrida={corrida}
              sessao={s}
              pilotos={pilotos}
              tabelaPontos={pontos[s] || []}
              abrir={indice === 0}
              onSalvo={() => recarregar({ classificacao: true })}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
