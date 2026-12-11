from contextlib import asynccontextmanager
from pathlib import Path
import traceback

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from apresentacao import (
    paginas_router,
    auth_router,
    noticias_router,
    videos_router,
    times_router,
    campeonatos_router,
    simulador_router,
)

# Build do React (cd frontend && npm run build). Se existir, o FastAPI passa a servir o SPA.
FRONTEND_DIST = Path(__file__).parent / "frontend" / "dist"
USAR_REACT = (FRONTEND_DIST / "index.html").exists()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(lifespan=lifespan)

# A pasta static só é necessária para a versão antiga (templates Jinja); o React não usa.
if Path("static").is_dir():
    app.mount("/static", StaticFiles(directory="static"), name="static")

@app.exception_handler(Exception)
async def validation_exception_handler(request: Request, exc: Exception):
    return PlainTextResponse(str(traceback.format_exc()), status_code=500)

# As páginas Jinja só entram quando NÃO há build do React (assim "/" é do React).
if not USAR_REACT:
    app.include_router(paginas_router.router)
app.include_router(auth_router.router)
app.include_router(noticias_router.router)
app.include_router(videos_router.router)
app.include_router(times_router.router)
app.include_router(campeonatos_router.router)
app.include_router(simulador_router.router)

if USAR_REACT:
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
