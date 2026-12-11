import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from apresentacao import (
    auth_router,
    noticias_router,
    videos_router,
    times_router,
    campeonatos_router,
    simulador_router,
)

logger = logging.getLogger("ifscore")

# Build do React (cd frontend && npm run build). O FastAPI serve o SPA a partir dele.
FRONTEND_DIST = Path(__file__).parent / "frontend" / "dist"


@asynccontextmanager
async def lifespan(app: FastAPI):
    # O schema do banco é criado/atualizado só pelo Alembic: `alembic upgrade head`.
    yield


app = FastAPI(lifespan=lifespan)


@app.exception_handler(Exception)
async def erro_inesperado(request: Request, exc: Exception):
    """Erro 500: o traceback vai para o log do servidor; o cliente recebe só uma mensagem genérica."""
    logger.exception("Erro não tratado em %s %s", request.method, request.url.path)
    return JSONResponse(status_code=500, content={"detail": "Erro interno do servidor. Tente novamente mais tarde."})


app.include_router(auth_router.router)
app.include_router(noticias_router.router)
app.include_router(videos_router.router)
app.include_router(times_router.router)
app.include_router(campeonatos_router.router)
app.include_router(simulador_router.router)

if (FRONTEND_DIST / "index.html").exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="react-assets")

    # Fallback do SPA: qualquer rota que não seja /api devolve o index.html (React Router cuida do resto).
    @app.get("/{caminho:path}", include_in_schema=False)
    def spa(caminho: str):
        if caminho.startswith("api/"):
            return PlainTextResponse("Not Found", status_code=404)
        arquivo = (FRONTEND_DIST / caminho).resolve()
        if caminho and arquivo.is_file() and FRONTEND_DIST.resolve() in arquivo.parents:
            return FileResponse(arquivo)
        return FileResponse(FRONTEND_DIST / "index.html")