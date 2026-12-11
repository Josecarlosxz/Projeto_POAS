from fastapi import APIRouter

from negocio.simulador_service import obter_confrontos_iniciais as _obter_confrontos_iniciais

router = APIRouter()


# -- SIMULADOR DE CAMPEONATOS (a página é do React; aqui só fica a API)

@router.get("/api/simulador/confrontos-iniciais")
def obter_confrontos_iniciais():
    return _obter_confrontos_iniciais()