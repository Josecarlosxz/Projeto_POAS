import { useState } from "react";
import { api } from "../api.js";

const limitar = (valor) => {
  const n = parseInt(valor, 10);
  if (isNaN(n) || n < 2) return 2;
  return Math.min(n, 32);
};

// Redimensiona uma lista preservando o que já foi digitado.
const redimensionar = (lista, n) => Array.from({ length: n }, (_, i) => lista[i] ?? "");

const DIVISOES_NFL = ["Leste", "Norte", "Sul", "Oeste"];
const novaConferenciaNfl = (nome) => ({
  nome,
  divisoes: DIVISOES_NFL.map((d) => ({ nome: d, times: ["", "", "", ""] })),
});
const novaCategoria = () => ({ nome: "", qtd: 4, lutadores: redimensionar([], 4) });

function Campo({ rotulo, children }) {
  return (
    <div className="form-group">
      <label>{rotulo}</label>
      {children}
    </div>
  );
}

export default function CriarCampeonatoModal({ onFechar, onCriado }) {
  const [nome, setNome] = useState("");
  const [esporte, setEsporte] = useState("Futebol");
  const [enviando, setEnviando] = useState(false);

  // Genérico (Futebol, Formula1, Outro)
  const [qtdTimes, setQtdTimes] = useState(4);
  const [times, setTimes] = useState(redimensionar([], 4));
  // Futebol
  const [formato, setFormato] = useState("pontos_corridos");
  const [turnoGrupos, setTurnoGrupos] = useState("unico");
  // Basquete
  const [turnoTemporada, setTurnoTemporada] = useState("unico");
  const [conf1, setConf1] = useState({ nome: "", qtd: 4, times: redimensionar([], 4) });
  const [conf2, setConf2] = useState({ nome: "", qtd: 4, times: redimensionar([], 4) });
  // UFC
  const [categorias, setCategorias] = useState([novaCategoria()]);
  // NFL
  const [confsNfl, setConfsNfl] = useState([novaConferenciaNfl("AFC"), novaConferenciaNfl("NFC")]);

  const temTimesProprios = ["Basquete", "UFC", "NFL"].includes(esporte);

  function mudarQtdGenerica(valor) {
    const n = limitar(valor);
    setQtdTimes(n);
    setTimes((t) => redimensionar(t, n));
  }

  function mudarConf(setConf, valor) {
    const n = limitar(valor);
    setConf((c) => ({ ...c, qtd: n, times: redimensionar(c.times, n) }));
  }

  const atualizarCategoria = (i, patch) => setCategorias((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  function atualizarNfl(ci, di, ti, valor) {
    setConfsNfl((cs) =>
      cs.map((c, i) =>
        i !== ci
          ? c
          : {
              ...c,
              divisoes: c.divisoes.map((d, j) =>
                j !== di ? d : { ...d, times: d.times.map((t, k) => (k === ti ? valor : t)) }
              ),
            }
      )
    );
  }

  // Monta { times, configuracao } ou devolve { erro }
  function montarPayload() {
    if (esporte === "Basquete") {
      const n1 = conf1.nome.trim();
      const n2 = conf2.nome.trim();
      if (!n1) return { erro: "Informe o nome da conferência." };

      const t1 = conf1.times.map((t) => t.trim()).filter(Boolean);
      if (t1.length < 2) return { erro: `A conferência "${n1}" precisa de ao menos 2 times.` };

      const conferencias = { [n1]: t1 };
      let todos = [...t1];

      if (n2) {
        if (n2 === n1) return { erro: "As duas conferências precisam ter nomes diferentes." };
        const t2 = conf2.times.map((t) => t.trim()).filter(Boolean);
        if (t2.length < 2) return { erro: `A conferência "${n2}" precisa de ao menos 2 times.` };
        conferencias[n2] = t2;
        todos = todos.concat(t2);
      }
      if (new Set(todos).size !== todos.length) return { erro: "Não repita o nome de um time em conferências diferentes." };
      return { times: todos, configuracao: { conferencias, turno_temporada: turnoTemporada } };
    }

    if (esporte === "UFC") {
      if (categorias.length === 0) return { erro: "Adicione ao menos uma categoria." };
      const mapa = {};
      let todos = [];
      for (const cat of categorias) {
        const n = cat.nome.trim();
        if (!n) return { erro: "Informe o nome de todas as categorias." };
        if (mapa[n]) return { erro: "As categorias precisam ter nomes diferentes." };
        const lutadores = cat.lutadores.map((l) => l.trim()).filter(Boolean);
        if (lutadores.length < 2) return { erro: `A categoria "${n}" precisa de ao menos 2 lutadores.` };
        mapa[n] = lutadores;
        todos = todos.concat(lutadores);
      }
      if (new Set(todos).size !== todos.length) return { erro: "Não repita o nome de um lutador em categorias diferentes." };
      return { times: todos, configuracao: { categorias: mapa } };
    }

    if (esporte === "NFL") {
      const conferencias = {};
      const todos = [];
      for (const conf of confsNfl) {
        const nomeConf = conf.nome.trim();
        if (!nomeConf) return { erro: "Informe o nome das duas conferências." };
        if (conferencias[nomeConf]) return { erro: "As conferências precisam ter nomes diferentes." };

        const divisoes = {};
        for (const div of conf.divisoes) {
          const nomeDiv = div.nome.trim();
          if (!nomeDiv) return { erro: `Informe o nome de todas as divisões da conferência "${nomeConf}".` };
          if (divisoes[nomeDiv]) return { erro: `A conferência "${nomeConf}" tem duas divisões com o mesmo nome.` };
          const ts = div.times.map((t) => t.trim());
          if (ts.some((t) => !t)) return { erro: `Preencha os 4 times da divisão "${nomeDiv}" (${nomeConf}).` };
          divisoes[nomeDiv] = ts;
          todos.push(...ts);
        }
        conferencias[nomeConf] = divisoes;
      }
      if (new Set(todos.map((t) => t.toLowerCase())).size !== todos.length) return { erro: "Não repita o nome de um time." };
      return { times: todos, configuracao: { conferencias } };
    }

    // Futebol, Formula1, Outro
    const lista = times.map((t) => t.trim()).filter(Boolean);
    if (lista.length < 2) return { erro: "Insira ao menos 2 times!" };

    let configuracao = {};
    if (esporte === "Futebol") {
      configuracao = { formato };
      if (formato === "grupos_playoffs") {
        configuracao.turno_grupos = turnoGrupos;
        const g = lista.length / 4;
        const valido = Number.isInteger(g) && (g & (g - 1)) === 0 && g >= 2;
        if (!valido) return { erro: "A fase de grupos + playoffs exige grupos de 4 times: use 8, 16 ou 32 times ao todo." };
      }
    }
    return { times: lista, configuracao };
  }

  async function enviar(e) {
    e.preventDefault();
    const payload = montarPayload();
    if (payload.erro) return alert(payload.erro);

    setEnviando(true);
    try {
      await api(
        "/api/campeonatos",
        {
          method: "POST",
          form: {
            nome: nome.trim(),
            esporte,
            times: JSON.stringify(payload.times),
            configuracao: JSON.stringify(payload.configuracao),
          },
        },
        "Erro ao criar campeonato"
      );
      await onCriado();
    } catch (err) {
      alert(err.message || "Erro ao criar campeonato. Tente novamente.");
      setEnviando(false);
    }
  }

  const blocoConf = (rotuloNome, conf, setConf, opcional) => (
    <div className="bloco-conferencia">
      <Campo rotulo={rotuloNome}>
        <input
          type="text"
          required={!opcional}
          placeholder={opcional ? "Deixe em branco se for só uma conferência" : "Ex: Conferência Leste"}
          value={conf.nome}
          onChange={(e) => setConf({ ...conf, nome: e.target.value })}
        />
      </Campo>
      {(!opcional || conf.nome.trim()) && (
        <>
          <Campo rotulo="Quantidade de times">
            <input type="number" min="2" max="32" value={conf.qtd} required onChange={(e) => mudarConf(setConf, e.target.value)} />
          </Campo>
          <div className="lista-inputs-times">
            {conf.times.map((t, i) => (
              <Campo key={i} rotulo={`${opcional ? "Conferência 2" : "Conferência 1"} — Time ${i + 1}`}>
                <input
                  type="text"
                  required
                  placeholder={`Nome do time ${i + 1}`}
                  value={t}
                  onChange={(e) => setConf((c) => ({ ...c, times: c.times.map((x, j) => (j === i ? e.target.value : x)) }))}
                />
              </Campo>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>Novo Campeonato</h2>
          <button type="button" className="btn-fechar" onClick={onFechar}>
            &times;
          </button>
        </div>

        <form onSubmit={enviar}>
          <Campo rotulo="Nome do campeonato">
            <input type="text" required placeholder="Ex: Campeonato de Verão" value={nome} onChange={(e) => setNome(e.target.value)} />
          </Campo>

          <Campo rotulo="Esporte">
            <select value={esporte} onChange={(e) => setEsporte(e.target.value)} required>
              <option value="Futebol">Futebol</option>
              <option value="Basquete">Basquete</option>
              <option value="UFC">UFC</option>
              <option value="NFL">Futebol Americano</option>
              <option value="Formula1">Fórmula 1</option>
              <option value="Outro">Outro</option>
            </select>
          </Campo>

          {/* Opções específicas por esporte */}
          {esporte === "Futebol" && (
            <>
              <Campo rotulo="Formato do campeonato">
                <select value={formato} onChange={(e) => setFormato(e.target.value)}>
                  <option value="pontos_corridos">Pontos corridos</option>
                  <option value="grupos_playoffs">Fase de grupos + playoffs</option>
                </select>
                <small className="form-hint">Grupos de 4 times cada — use 8, 16 ou 32 times ao todo.</small>
              </Campo>
              {formato === "grupos_playoffs" && (
                <Campo rotulo="Rodadas dentro do grupo">
                  <select value={turnoGrupos} onChange={(e) => setTurnoGrupos(e.target.value)}>
                    <option value="unico">Turno único (3 rodadas)</option>
                    <option value="ida_volta">Ida e volta (6 rodadas)</option>
                  </select>
                </Campo>
              )}
            </>
          )}

          {esporte === "Basquete" && (
            <>
              <Campo rotulo="Rodadas da temporada">
                <select value={turnoTemporada} onChange={(e) => setTurnoTemporada(e.target.value)}>
                  <option value="unico">Turno único</option>
                  <option value="ida_volta">Ida e volta</option>
                </select>
              </Campo>
              {blocoConf("Nome da conferência", conf1, setConf1, false)}
              {blocoConf("Nome da 2ª conferência (opcional)", conf2, setConf2, true)}
            </>
          )}

          {esporte === "UFC" && (
            <>
              {categorias.map((cat, i) => (
                <div className="bloco-conferencia" key={i}>
                  <Campo rotulo="Nome da categoria">
                    <input type="text" required placeholder="Ex: Peso Pena" value={cat.nome} onChange={(e) => atualizarCategoria(i, { nome: e.target.value })} />
                  </Campo>
                  <Campo rotulo="Quantidade de lutadores">
                    <input
                      type="number"
                      min="2"
                      max="32"
                      required
                      value={cat.qtd}
                      onChange={(e) => {
                        const n = limitar(e.target.value);
                        atualizarCategoria(i, { qtd: n, lutadores: redimensionar(cat.lutadores, n) });
                      }}
                    />
                  </Campo>
                  <div className="lista-inputs-times">
                    {cat.lutadores.map((l, k) => (
                      <Campo key={k} rotulo={`${cat.nome.trim() || "Categoria"} — Lutador ${k + 1}`}>
                        <input
                          type="text"
                          required
                          placeholder={`Nome do lutador ${k + 1}`}
                          value={l}
                          onChange={(e) => atualizarCategoria(i, { lutadores: cat.lutadores.map((x, j) => (j === k ? e.target.value : x)) })}
                        />
                      </Campo>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="btn-remover-categoria-ufc"
                    onClick={() => (categorias.length <= 1 ? alert("É preciso ao menos uma categoria.") : setCategorias((cs) => cs.filter((_, j) => j !== i)))}
                  >
                    Remover categoria
                  </button>
                </div>
              ))}
              <button type="button" className="btn-gerar-partidas" onClick={() => setCategorias((cs) => [...cs, novaCategoria()])}>
                <i className="fa-solid fa-plus"></i> Adicionar categoria
              </button>
            </>
          )}

          {esporte === "NFL" &&
            confsNfl.map((conf, ci) => (
              <div className="bloco-conferencia bloco-conferencia-nfl" key={ci}>
                <Campo rotulo="Nome da conferência">
                  <input
                    type="text"
                    required
                    value={conf.nome}
                    onChange={(e) => setConfsNfl((cs) => cs.map((c, i) => (i === ci ? { ...c, nome: e.target.value } : c)))}
                  />
                </Campo>
                {conf.divisoes.map((div, di) => (
                  <div className="bloco-divisao-nfl" key={di}>
                    <Campo rotulo="Nome da divisão">
                      <input
                        type="text"
                        required
                        value={div.nome}
                        onChange={(e) =>
                          setConfsNfl((cs) =>
                            cs.map((c, i) =>
                              i !== ci ? c : { ...c, divisoes: c.divisoes.map((d, j) => (j === di ? { ...d, nome: e.target.value } : d)) }
                            )
                          )
                        }
                      />
                    </Campo>
                    <div className="lista-inputs-times">
                      {div.times.map((t, ti) => (
                        <Campo key={ti} rotulo={`Time ${ti + 1}`}>
                          <input type="text" required placeholder={`Nome do time ${ti + 1}`} value={t} onChange={(e) => atualizarNfl(ci, di, ti, e.target.value)} />
                        </Campo>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}

          {/* Lista genérica de times */}
          {!temTimesProprios && (
            <div>
              <Campo rotulo="Quantidade de times">
                <input type="number" min="2" max="32" value={qtdTimes} required onChange={(e) => mudarQtdGenerica(e.target.value)} />
              </Campo>
              <div className="lista-inputs-times">
                {times.map((t, i) => (
                  <Campo key={i} rotulo={`Time ${i + 1}`}>
                    <input
                      type="text"
                      required
                      placeholder={`Nome do time ${i + 1}`}
                      value={t}
                      onChange={(e) => setTimes((ts) => ts.map((x, j) => (j === i ? e.target.value : x)))}
                    />
                  </Campo>
                ))}
              </div>
            </div>
          )}

          <button type="submit" className="btn-salvar-campeonato" disabled={enviando}>
            {enviando ? "Criando..." : "Criar Campeonato"}
          </button>
        </form>
      </div>
    </div>
  );
}
