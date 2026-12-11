import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, normalizarNoticia } from "../api.js";
import NoticiaCard from "../components/NoticiaCard.jsx";

export default function BuscaPage() {
  const [params] = useSearchParams();
  const termo = (params.get("q") || "").trim();
  const [noticias, setNoticias] = useState(null);
  const [erro, setErro] = useState(false);

  useEffect(() => {
    if (!termo) return;
    let ativo = true;
    setNoticias(null);
    setErro(false);
    api(`/api/buscar-noticias?q=${encodeURIComponent(termo)}`, {}, "Erro ao buscar notícias")
      .then((d) => ativo && setNoticias((d || []).map(normalizarNoticia)))
      .catch(() => ativo && setErro(true));
    return () => {
      ativo = false;
    };
  }, [termo]);

  return (
    <>
      <h1 className="titulo-noticias">Resultados da busca{termo && ` por "${termo}"`}</h1>
      {!termo && <p>Digite um termo na barra de pesquisa.</p>}
      {termo && erro && <p>Erro ao buscar notícias.</p>}
      {termo && !erro && !noticias && <p>🔎 Buscando...</p>}
      {noticias && noticias.length === 0 && <p>Nenhuma notícia encontrada para "{termo}".</p>}
      {noticias && noticias.length > 0 && (
        <div id="feed-noticias">
          {noticias.map((n, i) => (
            <NoticiaCard key={n.link || i} noticia={n} />
          ))}
        </div>
      )}
    </>
  );
}
