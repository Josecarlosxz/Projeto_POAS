import { Component } from "react";

// Evita a "tela em branco": se algum componente quebrar, mostra o erro e um botão para recarregar.
export default class ErrorBoundary extends Component {
  state = { erro: null };

  static getDerivedStateFromError(erro) {
    return { erro };
  }

  componentDidCatch(erro, info) {
    console.error("Erro de renderização:", erro, info?.componentStack);
  }

  render() {
    if (!this.state.erro) return this.props.children;
    return (
      <div style={{ padding: 40, color: "#fff", fontFamily: "sans-serif" }}>
        <h2>Algo deu errado ao carregar esta página.</h2>
        <pre style={{ whiteSpace: "pre-wrap", color: "#ff8a8a" }}>{String(this.state.erro?.message || this.state.erro)}</pre>
        <button onClick={() => window.location.assign("/")}>Voltar ao início</button>
      </div>
    );
  }
}
