from fastapi import Depends, HTTPException
from sqlmodel import Session

from acesso_dados.database import get_session
from dados.models import Campeonato, Card, Partida, Usuario
from negocio.auth_service import get_current_user


def _checar_dono(session: Session, campeonato_id: int, usuario: Usuario) -> None:
    campeonato = session.get(Campeonato, campeonato_id)
    # 404 para não revelar que o campeonato de outra pessoa existe
    if not campeonato or campeonato.criador_id != usuario.id:
        raise HTTPException(status_code=404, detail="Campeonato não encontrado")


def dono_campeonato(campeonato_id: int, session: Session = Depends(get_session),
                    usuario: Usuario = Depends(get_current_user)):
    _checar_dono(session, campeonato_id, usuario)


def dono_partida(partida_id: int, session: Session = Depends(get_session),
                 usuario: Usuario = Depends(get_current_user)):
    partida = session.get(Partida, partida_id)
    if not partida:
        raise HTTPException(status_code=404, detail="Partida não encontrada")
    _checar_dono(session, partida.campeonato_id, usuario)


def dono_card(card_id: int, session: Session = Depends(get_session),
              usuario: Usuario = Depends(get_current_user)):
    card = session.get(Card, card_id)
    if not card:
        raise HTTPException(status_code=404, detail="Card não encontrado")
    _checar_dono(session, card.campeonato_id, usuario)