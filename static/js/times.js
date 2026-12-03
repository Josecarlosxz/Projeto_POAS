const pesquisa = document.getElementById("pesquisa");
const botaoBusca = document.getElementById("botao-busca");
const listaTimes = document.getElementById("area-times");
const secaoBusca = document.getElementById("secao-busca");
const secaoFavoritos = document.getElementById("secao-favoritos");
const secaoPopulares = document.getElementById("secao-populares");

const DEBOUNCE_MS = 350;

let populares = [];
let carregandoPopulares = true;

let resultadosBusca = [];
let statusBusca = "ocioso"; // ocioso | carregando | ok | erro
let termoBuscado = "";

const cacheBusca = new Map(); // cache no navegador: repetir uma busca é instantâneo
let controladorBusca = null;
let timerDebounce = null;

// ---------- utilidades ----------

function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function lerFavoritos() {
    try {
        return JSON.parse(localStorage.getItem("timesFavoritos")) || [];
    } catch {
        return [];
    }
}

function salvarFavoritos(lista) {
    localStorage.setItem("timesFavoritos", JSON.stringify(lista));
}

// ---------- renderização ----------

function cardTime(time, destaque = false) {
    const jaFavoritado = lerFavoritos().includes(time.nome);
    const classes = ["card-time"];
    if (destaque) classes.push("destaque");
    else if (jaFavoritado) classes.push("favoritado");

    return `
    <div class="${classes.join(" ")}">
        ${time.escudo ? `<img src="${esc(time.escudo)}" alt="${esc(time.nome)}" loading="lazy">` : ""}
        <h3>${esc(time.nome)}</h3>
        <p>${esc(time.liga)}</p>
        <p>${esc(time.pais)}</p>
        ${jaFavoritado
            ? `<span class="tag-favoritado">⭐ Já favoritado</span>`
            : `<button data-acao="favoritar" data-nome="${esc(time.nome)}">⭐ Favoritar</button>`
        }
    </div>`;
}

function renderBusca() {
    if (statusBusca === "ocioso") {
        secaoBusca.innerHTML = "";
        return;
    }

    let html = `<h3>🔍 Resultado da busca${termoBuscado ? ` por "${esc(termoBuscado)}"` : ""}</h3>`;

    if (statusBusca === "carregando") {
        html += `<p class="msg-status">Buscando...</p>`;
    } else if (statusBusca === "erro") {
        html += `<p class="msg-status">Não foi possível buscar agora. Tente novamente.</p>`;
    } else if (resultadosBusca.length === 0) {
        html += `<p class="msg-status">Nenhum time encontrado.</p>`;
    } else {
        html += `<div class="grade-times">${resultadosBusca.map(t => cardTime(t, true)).join("")}</div>`;
    }

    secaoBusca.innerHTML = html;
}

function renderFavoritos() {
    const favoritos = lerFavoritos();

    if (favoritos.length === 0) {
        secaoFavoritos.innerHTML = "";
        return;
    }

    const cards = favoritos.map(nome => `
        <div class="card-time favorito-fixado">
            <span class="icone-favorito">⭐</span>
            <h3>${esc(nome)}</h3>
            <p class="status-favorito">Favoritado</p>
            <button data-acao="remover" data-nome="${esc(nome)}">❌ Remover</button>
        </div>`).join("");

    secaoFavoritos.innerHTML = `
        <h3>⭐ Seus favoritos</h3>
        <div class="grade-times">${cards}</div>`;
}

function renderPopulares() {
    if (carregandoPopulares) {
        secaoPopulares.innerHTML = `<h3>🔥 Times em destaque</h3><p class="msg-status">Carregando times...</p>`;
        return;
    }

    // não repete na vitrine o que já aparece em destaque na busca
    const nomesBusca = new Set(resultadosBusca.map(t => t.nome));
    const lista = populares.filter(t => !nomesBusca.has(t.nome));

    if (lista.length === 0) {
        secaoPopulares.innerHTML = "";
        return;
    }

    secaoPopulares.innerHTML = `
        <h3>🔥 Times em destaque</h3>
        <div class="grade-times">${lista.map(t => cardTime(t)).join("")}</div>`;
}

function renderTudo() {
    renderBusca();
    renderFavoritos();
    renderPopulares();
}

// ---------- busca ----------

async function buscar() {
    clearTimeout(timerDebounce);

    const termo = pesquisa.value.trim();
    termoBuscado = termo;

    if (termo.length < 2) {
        if (controladorBusca) controladorBusca.abort();
        resultadosBusca = [];
        statusBusca = "ocioso";
        renderTudo();
        return;
    }

    const chave = termo.toLowerCase();

    if (cacheBusca.has(chave)) {
        resultadosBusca = cacheBusca.get(chave);
        statusBusca = "ok";
        renderTudo();
        return;
    }

    // cancela a busca anterior que ainda estava em andamento
    if (controladorBusca) controladorBusca.abort();
    controladorBusca = new AbortController();

    statusBusca = "carregando";
    renderBusca();

    try {
        const resposta = await fetch(`/api/times/${encodeURIComponent(termo)}`, {
            signal: controladorBusca.signal,
        });
        if (!resposta.ok) throw new Error("Falha na busca");

        const times = await resposta.json();
        cacheBusca.set(chave, times);

        resultadosBusca = times;
        statusBusca = "ok";
    } catch (erro) {
        if (erro.name === "AbortError") return; // foi substituída por uma busca mais nova
        resultadosBusca = [];
        statusBusca = "erro";
    }

    renderTudo();
}

pesquisa.addEventListener("input", () => {
    clearTimeout(timerDebounce);
    timerDebounce = setTimeout(buscar, DEBOUNCE_MS);
});

pesquisa.addEventListener("keydown", (e) => {
    if (e.key === "Enter") buscar();
});

botaoBusca.addEventListener("click", buscar);

// ---------- favoritos (delegação de eventos) ----------

function favoritar(nome) {
    if (!USUARIO_LOGADO) {
        window.location.href = "/login-page";
        return;
    }

    const favoritos = lerFavoritos();
    if (!favoritos.includes(nome)) favoritos.push(nome);
    salvarFavoritos(favoritos);

    renderTudo();
}

function removerFavorito(nome) {
    salvarFavoritos(lerFavoritos().filter(f => f !== nome));
    renderTudo();
}

listaTimes.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-acao]");
    if (!botao) return;

    const nome = botao.dataset.nome;
    if (botao.dataset.acao === "favoritar") favoritar(nome);
    if (botao.dataset.acao === "remover") removerFavorito(nome);
});

// ---------- carga inicial ----------

async function carregarPopulares() {
    try {
        const resposta = await fetch("/api/times-populares");
        populares = resposta.ok ? await resposta.json() : [];
    } catch {
        populares = [];
    }
    carregandoPopulares = false;
    renderTudo();
}

renderTudo();
carregarPopulares();