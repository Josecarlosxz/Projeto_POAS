import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(!!getToken());

  const carregarUsuario = useCallback(async () => {
    if (!getToken()) {
      setUsuario(null);
      setCarregando(false);
      return;
    }
    try {
      setUsuario(await api("/api/me"));
    } catch {
      setToken(null); // token expirado/inválido
      setUsuario(null);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarUsuario();
  }, [carregarUsuario]);

  async function login(email, senha) {
    const dados = await api("/api/login", { method: "POST", form: { email, senha } }, "Email ou senha incorretos");
    setToken(dados.access_token);
    await carregarUsuario();
  }

  async function cadastrar(nome, email, senha) {
    // /api/cadastro responde 201 com JSON; erros (ex.: e-mail repetido) vêm em "detail".
    await api("/api/cadastro", { method: "POST", form: { nome, email, senha } }, "Erro ao cadastrar. Tente novamente.");
  }

  function logout() {
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, cadastrar, logout }}>{children}</AuthContext.Provider>
  );
}