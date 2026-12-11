"""Repository de partidas/lutas e cards: único lugar que fala com a sessão do banco
para esses modelos (a camada de negócio só chama as funções daqui)."""
from typing import List, Optional

from sqlmodel import Session, select

from dados.models import Card, Partida


# --- leitura ---------------------------------------------------------------

def obter_partida(session: Session, partida_id: int) -> Optional[Partida]:
    return session.get(Partida, partida_id)


def obter_card(session: Session, card_id: int) -> Optional[Card]:
    return session.get(Card, card_id)


def listar_partidas(
    session: Session,
    campeonato_id: int,
    *,
    fase: Optional[str] = None,
    somente_temporada: bool = False,
    somente_finalizadas: bool = False,
    ordenar: bool = False,
) -> List[Partida]:
    """Partidas de um campeonato.

    fase: filtra por fase ("grupos", "playoffs"...).
    somente_temporada: só jogos sem fase (temporada regular / pontos corridos).
    somente_finalizadas: só jogos com resultado lançado.
    ordenar: ordena por rodada e id.
    """
    consulta = select(Partida).where(Partida.campeonato_id == campeonato_id)
    if fase is not None:
        consulta = consulta.where(Partida.fase == fase)
    if somente_temporada:
        consulta = consulta.where(Partida.fase == None)  # noqa: E711
    if somente_finalizadas:
        consulta = consulta.where(Partida.finalizada == True)  # noqa: E712
    if ordenar:
        consulta = consulta.order_by(Partida.rodada, Partida.id)
    return session.exec(consulta).all()


def listar_lutas_do_card(session: Session, card_id: int) -> List[Partida]:
    return session.exec(select(Partida).where(Partida.card_id == card_id)).all()


def buscar_luta_titulo_pendente(session: Session, campeonato_id: int, categoria: str) -> Optional[Partida]:
    return session.exec(
        select(Partida).where(
            Partida.campeonato_id == campeonato_id,
            Partida.categoria == categoria,
            Partida.fase == "titulo",
            Partida.finalizada == False,  # noqa: E712
        )
    ).first()


def listar_cards_do_campeonato(session: Session, campeonato_id: int) -> List[Card]:
    return session.exec(
        select(Card).where(Card.campeonato_id == campeonato_id).order_by(Card.id)
    ).all()


# --- escrita ---------------------------------------------------------------

def adicionar(session: Session, objeto) -> None:
    session.add(objeto)


def adicionar_varios(session: Session, objetos) -> None:
    session.add_all(objetos)


def remover(session: Session, objeto) -> None:
    session.delete(objeto)


def confirmar(session: Session) -> None:
    session.commit()


def recarregar(session: Session, objeto) -> None:
    session.refresh(objeto)