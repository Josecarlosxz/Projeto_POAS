import { useEffect, useState } from "react";
import { api } from "../api.js";

const AVANCO = { q1: ["sf1", 0], q2: ["sf1", 1], q3: ["sf2", 0], q4: ["sf2", 1] };

function Confronto({ times, vencedor, onEscolher, destaque, desabilitado = [] }) {
  return (
    <div className={`confronto-box ${destaque ? "confronto-box--final" : ""}`}>
      {times.map((time, i) => {
        const vazio = !time;
        const cls = ["time-card"];
        if (vazio) cls.push("vaga-espera");
        else if (vencedor) cls.push(vencedor === time ? "vencedor" : "perdedor");
        return (
          <div key={i} className={cls.join(" ")} onClick={() => !vazio && onEscolher?.(time)}>
            {vazio ? desabilitado[i] : time}
          </div>
        );
      })}
    </div>
  );
}

export default function SimuladorPage() {
  const [quartas, setQuartas] = useState(null);
  const [erro, setErro] = useState(false);
  const [vencQuartas, setVencQuartas] = useState({}); // { q1: "NaVi", ... }
  const [vencSemis, setVencSemis] = useState({}); // { sf1: "NaVi", sf2: "..." }

  useEffect(() => {
    api("/api/simulador/confrontos-iniciais")
      .then((d) => setQuartas(d.quartas))
      .catch(() => setErro(true));
  }, []);

  function escolherQuarta(idJogo, time) {
    const [semi] = AVANCO[idJogo];
    setVencQuartas((v) => ({ ...v, [idJogo]: time }));
    // Se mudou o vencedor de uma quarta, o palpite da semi que dependia dela deixa de valer.
    setVencSemis((v) => {
      const novo = { ...v };
      delete novo[semi];
      return novo;
    });
  }

  if (erro) return <p>Erro ao carregar o simulador.</p>;
  if (!quartas) return <p>Carregando...</p>;

  const semis = {
    sf1: [vencQuartas.q1 ?? null, vencQuartas.q2 ?? null],
    sf2: [vencQuartas.q3 ?? null, vencQuartas.q4 ?? null],
  };
  const final = [vencSemis.sf1 ?? null, vencSemis.sf2 ?? null];

  return (
    <div className="simulador-container">
      <div className="simulador-header">
        <h1>🏆 Simulador de Playoffs</h1>
        <p>Selecione os vencedores clicando nos cards para avançar os seus palpites até à Grande Final!</p>
      </div>

      <div className="bracket-wrapper">
        <div className="bracket-container">
          <div className="bracket-fase" style={{ gap: 30 }}>
            {quartas.map((jogo) => (
              <Confronto
                key={jogo.id_jogo}
                times={[jogo.time1, jogo.time2]}
                vencedor={vencQuartas[jogo.id_jogo]}
                onEscolher={(t) => escolherQuarta(jogo.id_jogo, t)}
              />
            ))}
          </div>

          <div className="bracket-fase" style={{ gap: 110 }}>
            <Confronto
              times={semis.sf1}
              vencedor={vencSemis.sf1}
              onEscolher={(t) => setVencSemis((v) => ({ ...v, sf1: t }))}
              desabilitado={["Aguardando Q1...", "Aguardando Q2..."]}
            />
            <Confronto
              times={semis.sf2}
              vencedor={vencSemis.sf2}
              onEscolher={(t) => setVencSemis((v) => ({ ...v, sf2: t }))}
              desabilitado={["Aguardando Q3...", "Aguardando Q4..."]}
            />
          </div>

          <div className="bracket-fase" style={{ justifyContent: "center" }}>
            <Confronto times={final} destaque desabilitado={["Finalista 1", "Finalista 2"]} />
          </div>
        </div>
      </div>
    </div>
  );
}
