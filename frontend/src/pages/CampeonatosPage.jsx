import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import CriarCampeonatoModal from "../campeonato/CriarCampeonatoModal.jsx";

export default function CampeonatosPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [campeonatos, setCampeonatos] = useState(null);
  const [erro, setErro] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);

  const carregar = useCallback(async () => {
    if (!usuario) {
      setCampeonatos([]);
      setErro(false);
      return;
    }
    try {
      setCampeonatos(await api("/api/campeonatos", {}, "Erro ao buscar campeonatos"));
      setErro(false);
    } catch {
      setErro(true);
    }
  }, [usuario]);

  return (
    <>
      <div className="campeonatos-header">
        <h1>🏆 Campeonatos</h1>
        <button className="btn-criar-campeonato" onClick={() => (usuario ? setModalAberto(true) : navigate("/login"))}>
          <i className="fa-solid fa-plus"></i> Criar Campeonato
        </button>
      </div>

      <div id="feed-campeonatos">
        {erro && <p>Erro ao carregar campeonatos.</p>}
        {!erro && !campeonatos && <p>Carregando campeonatos...</p>}
        {campeonatos?.length === 0 && <p>Nenhum campeonato criado ainda. Crie o primeiro!</p>}
        {campeonatos?.map((c) => (
          <div className="card-campeonato" key={c.id} onClick={() => navigate(`/campeonatos/${c.id}`)}>
            <div className="card-campeonato-topo">
              <span className="badge-esporte">{c.esporte}</span>
              <span className="badge-times">{c.quantidade_times} times</span>
            </div>
            <h3>{c.nome}</h3>
            <p>
              {c.times.slice(0, 3).join(", ")}
              {c.times.length > 3 ? "..." : ""}
            </p>
            <span className="ver-detalhes">Ver detalhes →</span>
          </div>
        ))}
      </div>

      {modalAberto && (
        <CriarCampeonatoModal
          onFechar={() => setModalAberto(false)}
          onCriado={async () => {
            setModalAberto(false);
            await carregar();
          }}
        />
      )}
    </>
  );
}