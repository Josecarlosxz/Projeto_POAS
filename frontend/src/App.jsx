import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import NoticiasPage from "./pages/NoticiasPage.jsx";
import BuscaPage from "./pages/BuscaPage.jsx";
import VideosPage from "./pages/VideosPage.jsx";
import TimesPage from "./pages/TimesPage.jsx";
import CampeonatosPage from "./pages/CampeonatosPage.jsx";
import CampeonatoDetalhePage from "./pages/CampeonatoDetalhePage.jsx";
import SimuladorPage from "./pages/SimuladorPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import CadastroPage from "./pages/CadastroPage.jsx";
import AreaUsuarioPage from "./pages/AreaUsuarioPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<NoticiasPage esporte="futebol" />} />
        <Route path="basquete" element={<NoticiasPage esporte="basquete" />} />
        <Route path="ufc" element={<NoticiasPage esporte="ufc" />} />
        <Route path="nfl" element={<NoticiasPage esporte="nfl" />} />
        <Route path="formula1" element={<NoticiasPage esporte="formula1" />} />
        <Route path="busca" element={<BuscaPage />} />
        <Route path="videos" element={<VideosPage />} />
        <Route path="times" element={<TimesPage />} />
        <Route path="campeonatos" element={<CampeonatosPage />} />
        <Route path="campeonatos/:id" element={<CampeonatoDetalhePage />} />
        <Route path="simulador" element={<SimuladorPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="cadastro" element={<CadastroPage />} />
        <Route path="usuario" element={<AreaUsuarioPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
