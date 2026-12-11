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
    // /api/cadastro responde com um redirect 303; não precisamos segui-lo.
    const resposta = await fetch("/api/cadastro", {
      method: "POST",
      redirect: "manual",
      body: new URLSearchParams({ nome, email, senha }),
    });
    if (resposta.status === 400) throw new Error("Este email já está cadastrado!");
    if (resposta.type !== "opaqueredirect" && !resposta.ok) throw new Error("Erro ao cadastrar. Tente novamente.");
  }

  function logout() {
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, cadastrar, logout }}>{children}</AuthContext.Provider>
  );
}
