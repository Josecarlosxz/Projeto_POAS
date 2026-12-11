// Moldura split-screen compartilhada por Login e Cadastro.
export default function AuthShell({ boasVindas, imagem, titulo, subtitulo, children }) {
  return (
    <div className="auth-split-container">
      <div className="auth-welcome-side">
        <div className="welcome-content">
          <h1 className="welcome-text">{boasVindas}</h1>
          <div className="brand-logo-display">
            <span className="brand-if">iF</span>
            <span className="brand-score">Score</span>
          </div>
          <img src={imagem} alt="iFScore" className="welcome-illustration" />
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <h2 className="auth-title">{titulo}</h2>
          <p className="auth-subtitle">{subtitulo}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Campo({ rotulo, icone, ...props }) {
  return (
    <div className="auth-group">
      <label className="auth-label">{rotulo}</label>
      <div className="auth-input-wrapper">
        <span className="auth-icon">
          <i className={`fa-solid ${icone}`}></i>
        </span>
        <input required className="auth-input" {...props} />
      </div>
    </div>
  );
}
