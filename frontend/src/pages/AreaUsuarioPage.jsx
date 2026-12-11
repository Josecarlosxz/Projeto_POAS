import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { useFavoritos } from "../favoritos.js";

function iniciais(texto) {
  const partes = texto.trim().split(/\s+/).filter(Boolean);
  const letras = partes.length > 1 ? partes[0][0] + partes[partes.length - 1][0] : texto.trim().slice(0, 2);
  return letras.toUpperCase();
}

function desde(dataIso) {
  if (!dataIso) return null;
  const data = new Date(dataIso.endsWith("Z") || dataIso.includes("+") ? dataIso : `${dataIso}Z`);
  if (Number.isNaN(data.getTime())) return null;
  return data.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

export default function AreaUsuarioPage() {
  const { usuario, carregando, logout } = useAuth();
  const navigate = useNavigate();
  const { favoritos, remover } = useFavoritos();
  const [campeonatos, setCampeonatos] = useState(null);
  const [erroCampeonatos, setErroCampeonatos] = useState(false);

  useEffect(() => {
    if (!usuario) return;
    api("/api/me/campeonatos", {}, "Erro ao buscar seus campeonatos")
      .then(setCampeonatos)
      .catch(() => setErroCampeonatos(true));
  }, [usuario]);

  if (carregando) return <p>Carregando...</p>;
  if (!usuario) return <Navigate to="/login" replace />;

  const membroDesde = desde(usuario.criado_em);

  function sair() {
    logout();
    navigate("/");
  }

  return (
    <div className="conta">
      <section className="conta-hero" aria-label="Seu perfil">
        <div className="conta-avatar" aria-hidden="true">
          {iniciais(usuario.nome)}
        </div>
        <div className="conta-identidade">
          <h1>{usuario.nome}</h1>
          <p className="conta-email">
            <i className="fa-solid fa-envelope"></i> {usuario.email}
          </p>
          {membroDesde && (
            <p className="conta-desde">
              <i className="fa-regular fa-calendar"></i> Na IFScore desde {membroDesde}
            </p>
          )}
        </div>
        <button type="button" className="conta-sair" onClick={sair}>
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Sair da conta</span>
        </button>
      </section>

      <div className="conta-colunas">
        <section className="conta-secao" aria-labelledby="titulo-favoritos">
          <header className="conta-secao-topo">
            <h2 id="titulo-favoritos">Times favoritos</h2>
            <span className="conta-contador">{favoritos.length}</span>
          </header>

          {favoritos.length === 0 ? (
            <div className="conta-vazio">
              <i className="fa-regular fa-star"></i>
              <p>Você ainda não favoritou nenhum time.</p>
              <Link to="/times" className="conta-link-acao">
                Buscar times
              </Link>
            </div>
          ) : (
            <ul className="conta-lista">
              {favoritos.map((time) => (
                <li className="conta-item" key={time}>
                  <span className="conta-selo" aria-hidden="true">
                    {iniciais(time)}
                  </span>
                  <span className="conta-item-nome">{time}</span>
                  <button
                    type="button"
                    className="conta-remover"
                    onClick={() => remover(time)}
                    aria-label={`Remover ${time} dos favoritos`}
                    title="Remover dos favoritos"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="conta-secao" aria-labelledby="titulo-campeonatos">
          <header className="conta-secao-topo">
            <h2 id="titulo-campeonatos">Meus campeonatos</h2>
            {campeonatos && <span className="conta-contador">{campeonatos.length}</span>}
          </header>

          {erroCampeonatos && <p className="conta-aviso">Não foi possível carregar seus campeonatos agora.</p>}
          {!erroCampeonatos && !campeonatos && <p className="conta-aviso">Carregando...</p>}

          {campeonatos?.length === 0 && (
            <div className="conta-vazio">
              <i className="fa-solid fa-trophy"></i>
              <p>Você ainda não criou nenhum campeonato.</p>
              <Link to="/campeonatos" className="conta-link-acao">
                Criar campeonato
              </Link>
            </div>
          )}

          {campeonatos?.length > 0 && (
            <ul className="conta-lista">
              {campeonatos.map((c) => (
                <li key={c.id}>
                  <Link to={`/campeonatos/${c.id}`} className="conta-item conta-item-link">
                    <span className="conta-selo conta-selo-esporte" aria-hidden="true">
                      <i className="fa-solid fa-trophy"></i>
                    </span>
                    <span className="conta-item-texto">
                      <span className="conta-item-nome">{c.nome}</span>
                      <span className="conta-item-meta">
                        {c.esporte} • {c.quantidade_times} times
                      </span>
                    </span>
                    <i className="fa-solid fa-chevron-right conta-seta" aria-hidden="true"></i>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}