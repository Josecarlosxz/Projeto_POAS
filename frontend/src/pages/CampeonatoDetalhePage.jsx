import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { modoExibicao, temAbas, temPlayoffs, rotuloAba, chaveGrupo, nomesDasAbas } from "../campeonato/modo.js";
import {
  TabelaFutebol, TabelaBasquete, TabelaUFC, CategoriaUFC, TabelaF1, ClassificacaoNFL,
} from "../campeonato/Classificacao.jsx";
import { LinhaPartida, BlocoRodadas, BlocoEtapa } from "../campeonato/Partidas.jsx";
import PartidasUFC from "../campeonato/Ufc.jsx";
import PartidasF1 from "../campeonato/Formula1.jsx";

const ROTULOS_SORTEAR = {
  futebol_pontos_corridos: "Sortear partidas (turno e returno)",
  futebol_grupos: "Sortear fase de grupos",
  basquete_unica: "Sortear temporada",
  basquete_conferencias: "Sortear temporada",
  nfl: "Sortear temporada",
  generico: "Sortear partidas",
};

const rotuloRodada = (temReturno) => (p) =>
  temReturno ? `${p.turno === 1 ? "Turno" : "Returno"} · Rodada ${p.rodada}` : `Rodada ${p.rodada}`;

export default function CampeonatoDetalhePage() {
  const { id } = useParams();
  const [camp, setCamp] = useState(null);
  const [erro, setErro] = useState(false);
  const [classificacao, setClassificacao] = useState(null);
  const [partidas, setPartidas] = useState([]);
  const [cards, setCards] = useState([]);
  const [corridas, setCorridas] = useState([]);
  const [pontosF1, setPontosF1] = useState({ corrida: [], sprint: [] });
  const [aba, setAba] = useState(null);
  const [semana, setSemana] = useState(null);

  const modo = modoExibicao(camp);
  const comPlayoffs = temPlayoffs(modo);

  const carregarClassificacao = useCallback(async () => {
    try {
      setClassificacao(await api(`/api/campeonatos/${id}/classificacao`, {}, "Erro ao buscar classificação"));
    } catch {
      setClassificacao({ erro: true });
    }
  }, [id]);

  const carregarPartidas = useCallback(
    async (c) => {
      const m = modoExibicao(c);
      try {
        setPartidas(await api(`/api/campeonatos/${id}/partidas`, {}, "Erro ao buscar partidas"));
        if (m === "ufc_categorias") setCards(await api(`/api/campeonatos/${id}/cards`, {}, "Erro ao buscar cards"));
        if (m === "f1") {
          const d = await api(`/api/campeonatos/${id}/corridas`, {}, "Erro ao buscar os Grandes Prêmios");
          setCorridas(d.corridas);
          setPontosF1(d.pontos);
        }
      } catch {
        setPartidas(null);
      }
    },
    [id]
  );

  useEffect(() => {
    let ativo = true;
    setCamp(null);
    setErro(false);
    setAba(null);
    setSemana(null);
    api(`/api/campeonatos/${id}`, {}, "Campeonato não encontrado")
      .then(async (c) => {
        if (!ativo) return;
        setCamp(c);
        await Promise.all([carregarClassificacao(), carregarPartidas(c)]);
      })
      .catch(() => ativo && setErro(true));
    return () => {
      ativo = false;
    };
  }, [id, carregarClassificacao, carregarPartidas]);

  // Mantém a aba selecionada válida quando a classificação chega/muda
  const grupos = temAbas(modo) && classificacao ? classificacao[chaveGrupo(modo)] || {} : {};
  const nomesAbas = nomesDasAbas(camp?.esporte, grupos);
  useEffect(() => {
    if (temAbas(modo) && nomesAbas.length && !nomesAbas.includes(aba)) setAba(nomesAbas[0]);
  }, [modo, nomesAbas.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  const recarregar = async ({ classificacao: tambemClassificacao = false } = {}) => {
    if (tambemClassificacao) await carregarClassificacao();
    await carregarPartidas(camp);
  };

  async function gerarPartidas() {
    const ok = confirm(
      comPlayoffs
        ? "Isso vai sortear a temporada e apagar todas as partidas (incluindo playoffs) desse campeonato. Continuar?"
        : "Isso vai sortear um novo calendário e apagar as partidas atuais desse campeonato. Continuar?"
    );
    if (!ok) return;
    try {
      await api(`/api/campeonatos/${id}/partidas/gerar`, { method: "POST" }, "Erro ao gerar partidas");
      setSemana(null);
      await recarregar({ classificacao: true });
    } catch (e) {
      alert(e.message || "Erro ao sortear as partidas. Tente novamente.");
    }
  }

  async function gerarPlayoffs() {
    try {
      await api(`/api/campeonatos/${id}/playoffs/gerar`, { method: "POST" }, "Erro ao gerar playoffs");
      await recarregar();
    } catch (e) {
      alert(e.message);
    }
  }

  async function avancarFase() {
    try {
      const d = await api(`/api/campeonatos/${id}/playoffs/avancar`, { method: "POST" }, "Erro ao avançar de fase");
      if (d?.finalizado) alert(`🏆 Campeão: ${d.campeao}`);
      await recarregar();
    } catch (e) {
      alert(e.message);
    }
  }

  if (erro) return <p>Erro ao carregar campeonato.</p>;
  if (!camp) return <p>Carregando campeonato...</p>;

  // ---------- classificação ----------
  function renderClassificacao() {
    if (!classificacao) return <p>Carregando...</p>;
    if (classificacao.erro) return <p>Erro ao carregar classificação.</p>;

    if (temAbas(modo)) {
      const k = chaveGrupo(modo);
      if (k === "categorias") return <CategoriaUFC dados={aba && classificacao.categorias?.[aba]} />;
      const tabela = aba && classificacao[k]?.[aba];
      if (!tabela) return <p>Sorteie a temporada para ver a classificação.</p>;
      if (camp.esporte === "NFL") return <ClassificacaoNFL dados={tabela} />;
      if (camp.esporte === "Formula1") return <TabelaF1 linhas={tabela} aba={aba} />;
      return camp.esporte === "Basquete" ? <TabelaBasquete linhas={tabela} /> : <TabelaFutebol linhas={tabela} />;
    }
    if (modo === "basquete_unica") {
      const nome = Object.keys(classificacao.conferencias || {})[0];
      return <TabelaBasquete linhas={classificacao.conferencias?.[nome] || []} />;
    }
    if (camp.esporte === "UFC") return <TabelaUFC linhas={classificacao.classificacao} />;
    return <TabelaFutebol linhas={classificacao.classificacao} />;
  }

  // ---------- partidas ----------
  function renderPartidas() {
    if (partidas === null) return <p>Erro ao carregar partidas.</p>;
    if (modo === "ufc_categorias")
      return <PartidasUFC campeonato={camp} campeonatoId={id} partidas={partidas} cards={cards} recarregar={recarregar} />;
    if (modo === "f1")
      return <PartidasF1 campeonato={camp} campeonatoId={id} corridas={corridas} pontos={pontosF1} recarregar={recarregar} />;
    if (!partidas.length) return <p>Nenhuma partida sorteada ainda.</p>;

    const salvou = () => recarregar({ classificacao: true });
    const esporte = camp.esporte;
    const penaltis = esporte === "Futebol";
    const playoffs = partidas.filter((p) => p.fase === "playoffs");
    const blocoPlayoffs = (
      <BlocoEtapa partidas={playoffs} permitirPenaltis={penaltis} esporte={esporte} onSalvo={salvou} />
    );
    const msgPlayoffs = (fase) => (
      <p>Playoffs ainda não gerados. Finalize {fase} e clique em "Gerar Playoffs".</p>
    );

    if (modo === "futebol_grupos" || modo === "basquete_conferencias") {
      const grupos = modo === "futebol_grupos";
      const daAba = partidas.filter((p) => (grupos ? p.fase === "grupos" && p.grupo === aba : p.fase === null && p.conferencia === aba));
      const temReturno = daAba.some((p) => p.turno === 2);
      return (
        <div className="prt-lista">
          <h3>
            {grupos ? "Fase de Grupos" : "Temporada"} — {rotuloAba(esporte, aba || "")}
          </h3>
          {daAba.length ? (
            <BlocoRodadas partidas={daAba} rotuloFn={rotuloRodada(temReturno)} esporte={esporte} onSalvo={salvou} />
          ) : (
            <p>Sorteie {grupos ? "a fase de grupos" : "a temporada"} para ver as partidas.</p>
          )}
          <h3>Playoffs</h3>
          {playoffs.length ? blocoPlayoffs : msgPlayoffs(grupos ? "a fase de grupos" : "a temporada")}
        </div>
      );
    }

    if (modo === "basquete_unica") {
      const temporada = partidas.filter((p) => p.fase === null);
      const temReturno = temporada.some((p) => p.turno === 2);
      return (
        <div className="prt-lista">
          <h3>Temporada</h3>
          {temporada.length ? (
            <BlocoRodadas partidas={temporada} rotuloFn={rotuloRodada(temReturno)} esporte={esporte} onSalvo={salvou} />
          ) : (
            <p>Sorteie a temporada para ver as partidas.</p>
          )}
          <h3>Playoffs</h3>
          {playoffs.length ? blocoPlayoffs : msgPlayoffs("a temporada")}
        </div>
      );
    }

    if (modo === "nfl") {
      const temporada = partidas.filter((p) => p.fase === null);
      const semanas = [...new Set(temporada.map((p) => p.rodada))].sort((a, b) => a - b);
      let atual = semana;
      if (atual === null || !semanas.includes(atual)) {
        const pendente = semanas.find((s) => temporada.some((p) => p.rodada === s && !p.finalizada));
        atual = pendente ?? semanas[semanas.length - 1] ?? null;
      }
      return (
        <div className="prt-lista">
          <h3>Temporada regular</h3>
          {semanas.length ? (
            <>
              <div className="seletor-semana">
                <label>Semana</label>
                <select value={atual} onChange={(e) => setSemana(parseInt(e.target.value, 10))}>
                  {semanas.map((s) => (
                    <option key={s} value={s}>
                      Semana {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="prt-rodada">
                {temporada
                  .filter((p) => p.rodada === atual)
                  .map((p) => (
                    <LinhaPartida key={p.id} partida={p} esporte={esporte} onSalvo={salvou} />
                  ))}
              </div>
            </>
          ) : (
            <p>Sorteie a temporada para ver os jogos.</p>
          )}
          <h3>Playoffs</h3>
          {playoffs.length ? (
            <BlocoEtapa partidas={playoffs} permitirPenaltis={false} esporte={esporte} onSalvo={salvou} />
          ) : (
            msgPlayoffs("a temporada")
          )}
        </div>
      );
    }

    // futebol pontos corridos / genérico
    return (
      <div className="prt-lista">
        <BlocoRodadas
          partidas={partidas}
          rotuloFn={(p) => `${p.turno === 1 ? "Turno" : "Returno"} · Rodada ${p.rodada}`}
          esporte={esporte}
          onSalvo={salvou}
        />
      </div>
    );
  }

  return (
    <div id="detalhe-campeonato">
      <div className="detalhe-header">
        <Link to="/campeonatos" className="link-voltar">← Voltar</Link>
        <span className="badge-esporte">{camp.esporte}</span>
      </div>

      <h1>{camp.nome}</h1>
      <p className="detalhe-subtitulo">{camp.quantidade_times} times participantes</p>

      <div className="detalhe-colunas">
        <div className="secao-classificacao">
          <div className="secao-titulo">
            <h2>Classificação</h2>
          </div>
          <div className="abas-grupo">
            {temAbas(modo) &&
              nomesAbas.map((nome) => (
                <button
                  key={nome}
                  type="button"
                  className={`aba-grupo-btn ${nome === aba ? "aba-grupo-btn--ativa" : ""}`}
                  onClick={() => setAba(nome)}
                >
                  {rotuloAba(camp.esporte, nome)}
                </button>
              ))}
          </div>
          <div>{renderClassificacao()}</div>
        </div>

        <div className="secao-partidas">
          <div className="secao-titulo">
            <h2>{modo === "f1" ? "Grandes Prêmios" : "Partidas"}</h2>
            <div className="acoes-partidas">
              {modo !== "ufc_categorias" && modo !== "f1" && (
                <button className="btn-gerar-partidas" onClick={gerarPartidas}>
                  <i className="fa-solid fa-shuffle"></i> {ROTULOS_SORTEAR[modo]}
                </button>
              )}
              {comPlayoffs && (
                <>
                  <button className="btn-gerar-partidas" onClick={gerarPlayoffs}>
                    <i className="fa-solid fa-trophy"></i> Gerar Playoffs
                  </button>
                  <button className="btn-gerar-partidas" onClick={avancarFase}>
                    <i className="fa-solid fa-forward"></i> Avançar Fase
                  </button>
                </>
              )}
            </div>
          </div>
          <div>{renderPartidas()}</div>
        </div>
      </div>
    </div>
  );
}
