from fastapi import APIRouter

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