const ICONES = {
  V: ["clf-icone--vitoria", "fa-check"],
  E: ["clf-icone--empate", "fa-minus"],
  D: ["clf-icone--derrota", "fa-xmark"],
  N: ["clf-icone--nc", "fa-ban"],
};

function IconeResultado({ resultado }) {
  const info = ICONES[resultado];
  if (!info) return <span className="clf-icone clf-icone--vazio"></span>;
  return (
    <span className={`clf-icone ${info[0]}`}>
      <i className={`fa-solid ${info[1]}`}></i>
    </span>
  );
}

function Ultimos5({ lista }) {
  const l = [...(lista || [])];
  while (l.length < 5) l.unshift(null);
  return (
    <td className="clf-td-ultimas">
      <div className="clf-icones">
        {l.map((r, i) => (
          <IconeResultado key={i} resultado={r} />
        ))}
      </div>
    </td>
  );
}

function Tabela({ cabecalho, children }) {
  return (
    <div className="clf-wrap">
      <table className="clf-table">
        <thead>
          <tr>{cabecalho}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const Th = ({ children, esq, ultimas }) => (
  <th className={[esq && "clf-th-esquerda", ultimas && "clf-td-ultimas"].filter(Boolean).join(" ") || undefined}>{children}</th>
);

export function TabelaFutebol({ linhas }) {
  if (!linhas?.length) return <p>Nenhum time cadastrado.</p>;
  return (
    <Tabela
      cabecalho={
        <>
          <Th>#</Th><Th esq>Time</Th><Th>Pts</Th><Th>PJ</Th><Th>VIT</Th><Th>E</Th><Th>DER</Th><Th>GM</Th><Th>GC</Th><Th>SG</Th>
          <Th ultimas>Últimas 5</Th>
        </>
      }
    >
      {linhas.map((t, i) => (
        <tr key={t.time}>
          <td className="clf-td-pos">{i + 1}</td>
          <td className="clf-td-nome">{t.time}</td>
          <td className="clf-td-pts">{t.pontos}</td>
          <td>{t.jogos}</td><td>{t.vitorias}</td><td>{t.empates}</td><td>{t.derrotas}</td>
          <td>{t.gols_marcados}</td><td>{t.gols_sofridos}</td><td>{t.saldo_gols}</td>
          <Ultimos5 lista={t.ultimos_5} />
        </tr>
      ))}
    </Tabela>
  );
}

export function TabelaBasquete({ linhas }) {
  if (!linhas?.length) return <p>Nenhum time cadastrado.</p>;
  return (
    <Tabela
      cabecalho={
        <>
          <Th>#</Th><Th esq>Time</Th><Th>V</Th><Th>D</Th><Th>J</Th><Th>PF</Th><Th>PC</Th><Th>SALDO</Th><Th>APROV.</Th>
          <Th ultimas>Últimas 5</Th>
        </>
      }
    >
      {linhas.map((t, i) => (
        <tr key={t.time}>
          <td className="clf-td-pos">{i + 1}</td>
          <td className="clf-td-nome">{t.time}</td>
          <td className="clf-td-pts">{t.vitorias}</td>
          <td>{t.derrotas}</td><td>{t.jogos}</td><td>{t.pontos_marcados}</td><td>{t.pontos_sofridos}</td>
          <td>{t.saldo_pontos}</td><td>{t.aproveitamento}%</td>
          <Ultimos5 lista={t.ultimos_5} />
        </tr>
      ))}
    </Tabela>
  );
}

export function TabelaUFC({ linhas }) {
  if (!linhas?.length) return <p>Nenhum lutador no ranking.</p>;
  return (
    <Tabela
      cabecalho={
        <>
          <Th>#</Th><Th esq>Lutador</Th><Th>V</Th><Th>D</Th><Th>E</Th><Th>NC</Th><Th>J</Th><Th ultimas>Últimas 5</Th>
        </>
      }
    >
      {linhas.map((l, i) => (
        <tr key={l.time}>
          <td className="clf-td-pos">{i + 1}</td>
          <td className="clf-td-nome">{l.time}</td>
          <td className="clf-td-pts">{l.vitorias}</td>
          <td>{l.derrotas}</td><td>{l.empates}</td><td>{l.nc}</td><td>{l.jogos}</td>
          <Ultimos5 lista={l.ultimos_5} />
        </tr>
      ))}
    </Tabela>
  );
}

export function CategoriaUFC({ dados }) {
  if (!dados) return <p>Nenhum lutador cadastrado.</p>;
  return (
    <>
      {dados.campeao ? (
        <div className="faixa-campeao">
          <i className="fa-solid fa-trophy"></i> Campeão: <strong>{dados.campeao}</strong>
        </div>
      ) : (
        <div className="faixa-campeao faixa-campeao--vazia">Categoria ainda sem campeão.</div>
      )}
      <TabelaUFC linhas={dados.tabela} />
    </>
  );
}

export function TabelaF1({ linhas, aba }) {
  if (!linhas?.length) return <p>Nenhum piloto cadastrado.</p>;
  const pilotos = aba === "Pilotos";
  return (
    <Tabela
      cabecalho={
        <>
          <Th>#</Th><Th esq>{pilotos ? "Piloto" : "Equipe"}</Th><Th esq>{pilotos ? "Equipe" : "Pilotos"}</Th>
          <Th>Pts</Th><Th>V</Th><Th>Pódios</Th>
        </>
      }
    >
      {linhas.map((l, i) => (
        <tr key={i}>
          <td className="clf-td-pos">{i + 1}</td>
          <td className="clf-td-nome">{pilotos ? l.piloto : l.equipe}</td>
          <td className="clf-td-vaga">{pilotos ? l.equipe : l.pilotos.join(" / ")}</td>
          <td className="clf-td-pts">{l.pontos}</td>
          <td>{l.vitorias}</td>
          <td>{l.podios}</td>
        </tr>
      ))}
    </Tabela>
  );
}

const aproveitamento = (v) => v.toFixed(3).replace(/^0/, "");

function TabelaTimesNFL({ linhas }) {
  return (
    <Tabela
      cabecalho={
        <>
          <Th>#</Th><Th esq>Time</Th><Th>V</Th><Th>D</Th><Th>E</Th><Th>%</Th><Th>PF</Th><Th>PC</Th><Th>SALDO</Th><Th>DIV</Th><Th>CONF</Th>
          <Th ultimas>Últimas 5</Th>
        </>
      }
    >
      {linhas.map((t, i) => (
        <tr key={t.time}>
          <td className="clf-td-pos">{i + 1}</td>
          <td className="clf-td-nome">{t.time}</td>
          <td className="clf-td-pts">{t.vitorias}</td>
          <td>{t.derrotas}</td><td>{t.empates}</td><td>{aproveitamento(t.aproveitamento)}</td>
          <td>{t.pontos_marcados}</td><td>{t.pontos_sofridos}</td><td>{t.saldo_pontos}</td>
          <td>{t.record_divisao}</td><td>{t.record_conferencia}</td>
          <Ultimos5 lista={t.ultimos_5} />
        </tr>
      ))}
    </Tabela>
  );
}

export function ClassificacaoNFL({ dados }) {
  const divisoes = dados.divisoes || {};
  const algumJogo = Object.values(divisoes).some((ls) => ls.some((l) => l.jogos > 0));
  return (
    <>
      {algumJogo && (
        <>
          <h3 className="nfl-titulo-secao">Cabeças de chave (playoffs)</h3>
          <Tabela cabecalho={<><Th>Seed</Th><Th esq>Time</Th><Th esq>Vaga</Th></>}>
            {(dados.seeds || []).map((s) => (
              <tr key={s.seed}>
                <td className="clf-td-pos">{s.seed}</td>
                <td className="clf-td-nome">{s.time}</td>
                <td className="clf-td-vaga">
                  {s.tipo}
                  {s.divisao ? ` — ${s.divisao}` : ""}
                </td>
              </tr>
            ))}
          </Tabela>
        </>
      )}
      {Object.entries(divisoes).map(([nome, linhas]) => (
        <div key={nome}>
          <h3 className="nfl-titulo-secao">{nome}</h3>
          <TabelaTimesNFL linhas={linhas} />
        </div>
      ))}
    </>
  );
}
