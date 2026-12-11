import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import { useFavoritos } from "../favoritos.js";

const DEBOUNCE_MS = 350;

function CardTime({ time, destaque, favoritado, onFavoritar }) {
  const classes = ["card-time"];
  if (destaque) classes.push("destaque");
  else if (favoritado) classes.push("favoritado");

  return (
    <div className={classes.join(" ")}>
      {time.escudo && <img src={time.escudo} alt={time.nome} loading="lazy" />}
      <h3>{time.nome}</h3>
      <p>{time.liga}</p>
      <p>{time.pais}</p>
      {favoritado ? (
        <span className="tag-favoritado">⭐ Já favoritado</span>
      ) : (
        <button onClick={() => onFavoritar(time.nome)}>⭐ Favoritar</button>
      )}
    </div>
  );
}

export default function TimesPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { favoritos, adicionar, remover } = useFavoritos();

  const [pesquisa, setPesquisa] = useState("");
  const [populares, setPopulares] = useState([]);
  const [carregandoPopulares, setCarregandoPopulares] = useState(true);
  const [resultados, setResultados] = useState([]);
  const [status, setStatus] = useState("ocioso"); // ocioso | carregando | ok | erro
  const [termoBuscado, setTermoBuscado] = useState("");

  const cache = useRef(new Map());
  const controlador = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    api("/api/times-populares")
      .then(setPopulares)
      .catch(() => setPopulares([]))
      .finally(() => setCarregandoPopulares(false));
  }, []);

  async function buscar(texto) {
    clearTimeout(timer.current);
    const termo = texto.trim();
    setTermoBuscado(termo);

    if (termo.length < 2) {
      controlador.current?.abort();
      setResultados([]);
      setStatus("ocioso");
      return;
    }

    const chave = termo.toLowerCase();
    if (cache.current.has(chave)) {
      setResultados(cache.current.get(chave));
      setStatus("ok");
      return;
    }

    controlador.current?.abort(); // cancela a busca anterior em andamento
    controlador.current = new AbortController();
    setStatus("carregando");

    try {
      const times = await api(`/api/times/${encodeURIComponent(termo)}`, { signal: controlador.current.signal });
      cache.current.set(chave, times);
      setResultados(times);
      setStatus("ok");
    } catch (e) {
      if (e.name === "AbortError") return;
      setResultados([]);
      setStatus("erro");
    }
  }

  function aoDigitar(e) {
    const valor = e.target.value;
    setPesquisa(valor);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => buscar(valor), DEBOUNCE_MS);
  }

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  function favoritar(nome) {
    if (!usuario) return navigate("/login");
    adicionar(nome);
  }

  const nomesBusca = new Set(resultados.map((t) => t.nome));
  const vitrine = populares.filter((t) => !nomesBusca.has(t.nome));

  return (
    <>
      <h1>⚽ Escolha seus times favoritos</h1>

      <div className="barra-pesquisa">
        <input
          type="text"
          id="pesquisa"
          placeholder="Pesquisar time..."
          autoComplete="off"
          value={pesquisa}
          onChange={aoDigitar}
          onKeyDown={(e) => e.key === "Enter" && buscar(pesquisa)}
        />
        <button type="button" className="botao-lupa" aria-label="Pesquisar" onClick={() => buscar(pesquisa)}>
          🔍
        </button>
      </div>

      <div id="area-times">
        {status !== "ocioso" && (
          <div className="secao-times">
            <h3>🔍 Resultado da busca{termoBuscado && ` por "${termoBuscado}"`}</h3>
            {status === "carregando" && <p className="msg-status">Buscando...</p>}
            {status === "erro" && <p className="msg-status">Não foi possível buscar agora. Tente novamente.</p>}
            {status === "ok" && resultados.length === 0 && <p className="msg-status">Nenhum time encontrado.</p>}
            {status === "ok" && resultados.length > 0 && (
              <div className="grade-times">
                {resultados.map((t) => (
                  <CardTime key={t.nome} time={t} destaque favoritado={favoritos.includes(t.nome)} onFavoritar={favoritar} />
                ))}
              </div>
            )}
          </div>
        )}

        {favoritos.length > 0 && (
          <div className="secao-times">
            <h3>⭐ Seus favoritos</h3>
            <div className="grade-times">
              {favoritos.map((nome) => (
                <div className="card-time favorito-fixado" key={nome}>
                  <span className="icone-favorito">⭐</span>
                  <h3>{nome}</h3>
                  <p className="status-favorito">Favoritado</p>
                  <button onClick={() => remover(nome)}>❌ Remover</button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="secao-times">
          <h3>🔥 Times em destaque</h3>
          {carregandoPopulares ? (
            <p className="msg-status">Carregando times...</p>
          ) : (
            vitrine.length > 0 && (
              <div className="grade-times">
                {vitrine.map((t) => (
                  <CardTime key={t.nome} time={t} favoritado={favoritos.includes(t.nome)} onFavoritar={favoritar} />
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </>
  );
}
