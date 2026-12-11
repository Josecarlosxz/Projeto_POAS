import { useEffect, useState } from "react";
import { api, normalizarNoticia } from "../api.js";
import NoticiaCard from "../components/NoticiaCard.jsx";

const ESPORTES = {
  futebol: { endpoint: "/api/noticias", titulo: "Últimas notícias do futebol", classeTitulo: "titulo-noticias" },
  basquete: { endpoint: "/api/basquete", titulo: "🏀 Notícias de Basquete" },
  ufc: { endpoint: "/api/ufc", titulo: "🥊 Notícias do UFC" },
  nfl: { endpoint: "/api/futebol-americano", titulo: "🏈 Notícias da NFL" },
  formula1: { endpoint: "/api/formula1", titulo: "🏎️ Notícias da Fórmula 1" },
};

export default function NoticiasPage({ esporte }) {
  const cfg = ESPORTES[esporte];
  const [noticias, setNoticias] = useState(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let ativo = true;
    setNoticias(null);
    setErro(false);

    const carregar = async () => {
      try {
        const dados = await api(cfg.endpoint, {}, "Erro ao carregar notícias");
        if (ativo) setNoticias(Array.isArray(dados) ? dados.map(normalizarNoticia) : []);
      } catch {
        if (ativo) setErro(true);
      }
    };

    carregar();
    const timer = setInterval(carregar, 60000); // atualiza a cada 60 s, como a versão original
    return () => {
      ativo = false;
      clearInterval(timer);
    };
  }, [cfg.endpoint]);

  return (
    <>
      {esporte === "futebol" ? (
        <div className="home-container">
          <section className="secao-noticias">
            <div className="secao-header">
              <h2>{cfg.titulo}</h2>
            </div>
            <Feed noticias={noticias} erro={erro} />
          </section>
        </div>
      ) : (
        <>
          <h1>{cfg.titulo}</h1>
          <Feed noticias={noticias} erro={erro} />
        </>
      )}
    </>
  );
}

function Feed({ noticias, erro }) {
  if (erro && !noticias) return <p>Não foi possível carregar as notícias agora.</p>;
  if (!noticias) return <p>Carregando notícias...</p>;
  if (noticias.length === 0) return <p>Nenhuma notícia encontrada.</p>;
  return (
    <div id="feed-noticias">
      {noticias.map((n, i) => (
        <NoticiaCard key={n.link || i} noticia={n} />
      ))}
    </div>
  );
}
