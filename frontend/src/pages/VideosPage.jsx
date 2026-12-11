import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function VideosPage() {
  const [iniciais, setIniciais] = useState([]);
  const [videos, setVideos] = useState([]);
  const [termo, setTermo] = useState("");
  const [status, setStatus] = useState("carregando"); // carregando | ok | buscando | vazio | erro
  const [termoBuscado, setTermoBuscado] = useState("");

  useEffect(() => {
    api("/api/videos/futebol", {}, "Erro ao carregar vídeos")
      .then((v) => {
        setIniciais(v);
        setVideos(v);
        setStatus("ok");
      })
      .catch(() => setStatus("erro"));
  }, []);

  async function pesquisar() {
    const t = termo.trim();
    if (!t) {
      setVideos(iniciais); // vazio: volta aos vídeos iniciais
      setStatus("ok");
      return;
    }
    setTermoBuscado(t);
    setStatus("buscando");
    try {
      const resultados = await api(`/api/buscar-videos?q=${encodeURIComponent(t)}`, {}, "Erro na busca de vídeos");
      setVideos(resultados);
      setStatus(resultados.length === 0 ? "vazio" : "ok");
    } catch {
      setStatus("erro");
    }
  }

  return (
    <>
      <h1>🎥 Vídeos</h1>

      <div id="barra-pesquisa-videos">
        <input
          type="text"
          id="campo-pesquisa-videos"
          placeholder="Buscar vídeos..."
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && pesquisar()}
        />
        <button id="btn-pesquisa-videos" onClick={pesquisar}>
          🔍
        </button>
      </div>

      <div id="feed-videos">
        {status === "carregando" && <p>Carregando vídeos...</p>}
        {status === "buscando" && <p>🔎 Pesquisando no YouTube...</p>}
        {status === "vazio" && <p>Nenhum vídeo encontrado para "{termoBuscado}".</p>}
        {status === "erro" && <p>❌ Erro ao carregar vídeos.</p>}
        {status === "ok" &&
          videos.map((v) => (
            <div className="video-card" key={v.id}>
              <img src={v.thumbnail} alt={v.titulo} />
              <h3>{v.titulo}</h3>
              <p>{v.canal}</p>
              <a href={`https://youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer">
                Assistir vídeo →
              </a>
            </div>
          ))}
      </div>
    </>
  );
}
