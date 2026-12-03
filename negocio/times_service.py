import threading
import time
from concurrent.futures import ThreadPoolExecutor

import requests
from requests.adapters import HTTPAdapter

# --- API TIMES ---

BASE_URL = "https://www.thesportsdb.com/api/v1/json/123"

# (timeout de conexão, timeout de leitura) -> nunca fica pendurado esperando
TIMEOUT = (3, 6)

TTL_BUSCA = 60 * 60            # 1 hora
TTL_POPULARES = 6 * 60 * 60    # 6 horas

# Ligas usadas para montar a vitrine de times populares
LIGAS_POPULARES = [
    "Brazilian Serie A",
    "English Premier League",
    "Spanish La Liga",
    "Italian Serie A",
    "German Bundesliga",
    "French Ligue 1",
]

# Sessão única: reaproveita a conexão HTTPS (keep-alive) em vez de
# refazer o handshake TLS a cada busca. Isso sozinho já economiza bastante tempo.
_sessao = requests.Session()
_sessao.mount("https://", HTTPAdapter(pool_connections=10, pool_maxsize=10))

_cache = {}
_lock = threading.Lock()


def _cache_get(chave):
    with _lock:
        item = _cache.get(chave)
    if item is None:
        return None
    expira_em, valor = item
    if expira_em < time.time():
        return None
    return valor


def _cache_set(chave, valor, ttl):
    with _lock:
        _cache[chave] = (time.time() + ttl, valor)


def _formatar(t: dict) -> dict:
    escudo = t.get("strBadge") or ""
    # TheSportsDB aceita sufixos de tamanho (/tiny, /small, /medium):
    # a imagem original é pesada, a "small" carrega bem mais rápido.
    if escudo and not escudo.endswith(("/tiny", "/small", "/medium")):
        escudo += "/small"

    return {
        "nome": t.get("strTeam") or "",
        "pais": t.get("strCountry") or "",
        "liga": t.get("strLeague") or "",
        "escudo": escudo,
    }


def _get_json(endpoint: str, params: dict) -> dict:
    resposta = _sessao.get(f"{BASE_URL}/{endpoint}", params=params, timeout=TIMEOUT)
    resposta.raise_for_status()
    return resposta.json()


def buscar_times(nome: str):
    nome = nome.strip().lower()

    if len(nome) < 2:
        return []

    chave = f"busca:{nome}"
    em_cache = _cache_get(chave)
    if em_cache is not None:
        return em_cache

    try:
        dados = _get_json("searchteams.php", {"t": nome})
    except (requests.RequestException, ValueError):
        # Falha de rede/API: devolve vazio, mas NÃO guarda no cache
        return []

    times = [_formatar(t) for t in (dados.get("teams") or [])]

    _cache_set(chave, times, TTL_BUSCA)
    return times


def _times_da_liga(liga: str):
    try:
        dados = _get_json("search_all_teams.php", {"l": liga})
    except (requests.RequestException, ValueError):
        return []
    return [_formatar(t) for t in (dados.get("teams") or [])]


def carregar_populares():
    """Times exibidos na página sem precisar pesquisar."""
    chave = "populares"
    em_cache = _cache_get(chave)
    if em_cache is not None:
        return em_cache

    # Busca as ligas em paralelo
    with ThreadPoolExecutor(max_workers=len(LIGAS_POPULARES)) as pool:
        resultados = list(pool.map(_times_da_liga, LIGAS_POPULARES))

    # Intercala as ligas (1 de cada por vez) para a vitrine ficar variada
    times = []
    for i in range(max((len(r) for r in resultados), default=0)):
        for r in resultados:
            if i < len(r):
                times.append(r[i])

    # Só guarda no cache se deu certo
    if times:
        _cache_set(chave, times, TTL_POPULARES)

    return times


def aquecer_cache():
    """Chamada em segundo plano ao iniciar o servidor: a 1ª visita já encontra tudo pronto."""
    try:
        carregar_populares()
    except Exception:
        pass