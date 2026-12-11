import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { useFavoritos } from "../favoritos.js";

export default function AreaUsuarioPage() {
  const { usuario, carregando, logout } = useAuth();
  const navigate = useNavigate();
  const { favoritos, remover } = useFavoritos();

  if (carregando) return <p>Carregando...</p>;
  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <div className="dashboard-card">
      <div className="dashboard-header">
        <div>
          <span className="user-badge">Área do Usuário</span>
          <h1 className="dashboard-title">
            Bem-vindo, <span>{usuario.nome}</span>!
          </h1>
          <p className="dashboard-subtitle">Você fez login com sucesso e agora está na sua área logada.</p>
        </div>

        <div>
          <a
            href="/"
            className="btn-logout"
            onClick={(e) => {
              e.preventDefault();
              logout();
              navigate("/");
            }}
          >
            <i className="fa-solid fa-right-from-bracket"></i>
            <span>Sair</span>
          </a>
        </div>
      </div>

      <div className="grid-cards">
        <div className="feature-card">
          <h3>Meu Perfil</h3>
          <p>Altere seus dados, preferências esportivas e senha do sistema.</p>
        </div>

        <div className="feature-card">
          <h3>⭐ Times Favoritos</h3>
          <div id="time-favorito">
            {favoritos.length === 0 ? (
              <p>Nenhum time favoritado.</p>
            ) : (
              favoritos.map((time) => (
                <div className="card-favorito" key={time}>
                  <span>{time}</span>
                  <button onClick={() => remover(time)}>Remover</button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="feature-card">
          <h3>Histórico de Atividade</h3>
          <p>Acompanhe seus comentários recentes e fóruns salvos.</p>
        </div>
      </div>
    </div>
  );
}
