import { useEffect, useState } from "react";
import { api } from "./api.js";
import { useAuth } from "./AuthContext.jsx";

export function useFavoritos() {
  const { usuario } = useAuth();
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    setFavoritos([]);
    if (!usuario) return;
    api("/api/me/times").then(setFavoritos).catch(() => setFavoritos([]));
  }, [usuario]);

  const adicionar = (nome) =>
    api("/api/me/times", { method: "POST", form: { nome } })
      .then(setFavoritos)
      .catch((e) => alert(e.message));

  const remover = (nome) =>
    api(`/api/me/times?nome=${encodeURIComponent(nome)}`, { method: "DELETE" })
      .then(setFavoritos)
      .catch((e) => alert(e.message));

  return { favoritos, adicionar, remover };
}