export default function NoticiaCard({ noticia }) {
  return (
    <article className="card-noticia">
      <img src={noticia.imagem} alt="" />
      <div className="info">
        <span className="fonte">{noticia.fonte}</span>
        <h2>{noticia.titulo}</h2>
        <p>{noticia.descricao}</p>
        <a href={noticia.link} target="_blank" rel="noopener noreferrer">
          Ler matéria →
        </a>
      </div>
    </article>
  );
}
