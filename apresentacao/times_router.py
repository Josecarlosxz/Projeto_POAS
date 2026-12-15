from fastapi import APIRouter, Depends, Form
from sqlmodel import Session

from acesso_dados.database import get_session
from acesso_dados.time_repository import listar_favoritos, adicionar_favorito, remover_favorito
from dados.models import Usuario
from negocio.auth_service import get_current_user

from negocio.times_service import (
    buscar_times as _buscar_times,
    carregar_populares as _carregar_populares,
)

router = APIRouter()

# --- API TIMES ---

@router.get("/api/times-populares")
def times_populares():
    return _carregar_populares()


@router.get("/api/times/{nome}")
def buscar_times(nome: str):
    return _buscar_times(nome)

@router.get("/api/me/times")
def meus_times(session: Session = Depends(get_session), usuario: Usuario = Depends(get_current_user)):
    return listar_favoritos(session, usuario.id)


@router.post("/api/me/times")
def favoritar_time(
    nome: str = Form(...),
    session: Session = Depends(get_session),
    usuario: Usuario = Depends(get_current_user),
):
    adicionar_favorito(session, usuario.id, nome)
    return listar_favoritos(session, usuario.id)


@router.delete("/api/me/times")
def desfavoritar_time(
    nome: str,
    session: Session = Depends(get_session),
    usuario: Usuario = Depends(get_current_user),
):
    remover_favorito(session, usuario.id, nome)
    return listar_favoritos(session, usuario.id)