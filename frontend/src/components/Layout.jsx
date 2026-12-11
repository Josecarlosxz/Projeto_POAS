import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

const PAGINAS_SEM_PESQUISA = ["/videos", "/times", "/simulador", "/campeonatos", "/cadastro", "/login"];

function BarraPesquisa() {
  const navigate = useNavigate();
  const [termo, setTermo] = useState("");

  function pesquisar(e) {
    e?.preventDefault();
    const t = termo.trim();
    if (t) navigate(`/busca?q=${encodeURIComponent(t)}`);
  }

  return (
    <form id="barra-pesquisa" onSubmit={pesquisar}>
      <input
        type="search"
        id="campo-pesquisa"
        placeholder="Buscar noticias..."
        value={termo}
        onChange={(e) => setTermo(e.target.value)}
        required
      />
      <button id="btn-pesquisa" type="submit">
        <span>Pesquisar</span>
      </button>
    </form>
  );
}

function MenuUsuario({ usuario, logout }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fora = (e) => ref.current && !ref.current.contains(e.target) && setAberto(false);
    const esc = (e) => e.key === "Escape" && setAberto(false);
    document.addEventListener("click", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", fora);
      document.removeEventListener("keydown", esc);
    };
  }, []);

  return (
    <div className="user-menu-container" ref={ref}>
      <button className="btn-user" aria-expanded={aberto} onClick={() => setAberto((a) => !a)}>
        <i className="fa-solid fa-user-circle"></i>
        <span>
          Olá, <strong>{usuario.nome}</strong>
        </span>
        <i className="fa-solid fa-chevron-down" style={{ fontSize: 10, marginLeft: 4 }}></i>
      </button>

      <div className={`dropdown-menu ${aberto ? "" : "hidden"}`}>
        <div className="dropdown-header">
          <p>Olá</p>
          <p>{usuario.nome}</p>
        </div>
        <div className="dropdown-item-usuario">
          <i className="fa-solid fa-user-gear"></i>
          <Link to="/usuario" onClick={() => setAberto(false)}>
            Minha conta
          </Link>
        </div>
        <a
          href="/"
          className="dropdown-item-logout"
          onClick={(e) => {
            e.preventDefault();
            logout();
            navigate("/");
          }}
        >
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Sair / Logout</span>
        </a>
      </div>
    </div>
  );
}

export default function Layout() {
  const { usuario, logout } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const mostrarPesquisa = !PAGINAS_SEM_PESQUISA.includes(pathname);

  return (
    <>
      <div className="top-bar">
        <div className="top-bar-links">
          <Link to="/">FUTEBOL</Link>
          <Link to="/basquete">BASQUETE</Link>
          <Link to="/ufc">UFC</Link>
          <Link to="/nfl">NFL</Link>
          <Link to="/formula1">FORMULA1</Link>
        </div>
        <div className="live-badge">
          <i className="fa-solid fa-circle live-dot"></i> AO VIVO
        </div>
      </div>

      <header className="main-header">
        <div className="header-container">
          <div className="logo">
            <Link to="/">
              <img src="/images/IFScore.png" alt="Logo IFScore" className="logo-img" />
            </Link>
          </div>

          <nav className="nav-links">
            <NavLink to="/" end>
              Início
            </NavLink>
            <NavLink to="/videos">Vídeos</NavLink>
            <NavLink to="/times">Times</NavLink>
            <NavLink to="/campeonatos">Campeonatos</NavLink>
          </nav>

          {mostrarPesquisa ? <BarraPesquisa key={pathname} /> : <div id="barra-pesquisa" style={{ display: "none" }} />}

          <div className="header-actions">
            {usuario ? (
              <MenuUsuario usuario={usuario} logout={logout} />
            ) : (
              <>
                <Link to="/login" className="btn-entrar">
                  Entrar
                </Link>
                <Link to="/cadastro" className="btn-cadastrar">
                  Cadastre-se
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="main-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="brand-logo">IFScore</span>
            <p>
              O seu portal definitivo sobre todas as modalidades esportivas. Cobertura completa e bastidores do mundo da
              bola.
            </p>
          </div>
          <div className="footer-links">
            <h4>Links Úteis</h4>
            <ul>
              <li>
                <Link to="/">Página Inicial</Link>
              </li>
              <li>
                <Link to="/login">Acessar Conta</Link>
              </li>
              <li>
                <Link to="/cadastro">Cadastre-se</Link>
              </li>
            </ul>
          </div>
          <div className="footer-social">
            <h4>Redes Sociais</h4>
            <div className="social-icons">
              <a href="#"><i className="fa-brands fa-instagram"></i></a>
              <a href="#"><i className="fa-brands fa-x-twitter"></i></a>
              <a href="#"><i className="fa-brands fa-youtube"></i></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">&copy; 2026 IFScore Esportes. Todos os direitos reservados.</div>
      </footer>
    </>
  );
}
