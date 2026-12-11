import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import AuthShell, { Campo } from "../components/AuthShell.jsx";

export default function LoginPage() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  async function enviar(e) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await login(email, senha);
      navigate("/");
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AuthShell
      boasVindas="Boas vindas a:"
      imagem="/images/cleveland2016.webp"
      titulo="Login"
      subtitulo="Insira seus dados para entrar na comunidade"
    >
      <form onSubmit={enviar} className="auth-body">
        <Campo rotulo="Email:" icone="fa-envelope" type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Campo rotulo="Senha:" icone="fa-lock" type="password" placeholder="••••••••" value={senha} onChange={(e) => setSenha(e.target.value)} />

        {erro && <p role="alert" style={{ color: "#ff6b6b", margin: "0 0 12px" }}>{erro}</p>}

        <button type="submit" className="btn-auth-submit" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>

        <div className="auth-divider">
          <span>ou</span>
        </div>

        <p className="auth-footer-text">
          Não tem uma conta? <Link to="/cadastro">Cadastre-se aqui</Link>
        </p>
      </form>
    </AuthShell>
  );
}
