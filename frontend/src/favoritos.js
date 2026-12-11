import { useCallback, useEffect, useState } from "react";

const CHAVE = "timesFavoritos";

function ler() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || [];
  } catch {
    return [];
  }
}

// Favoritos ficam no localStorage (igual à versão original).
export function useFavoritos() {
  const [favoritos, setFavoritos] = useState(ler);

  useEffect(() => {
    const sync = () => setFavoritos(ler());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const salvar = useCallback((lista) => {
    localStorage.setItem(CHAVE, JSON.stringify(lista));
    setFavoritos(lista);
  }, []);

  const adicionar = (nome) => favoritos.includes(nome) || salvar([...favoritos, nome]);
  const remover = (nome) => salvar(favoritos.filter((f) => f !== nome));

  return { favoritos, adicionar, remover };
}
