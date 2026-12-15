from sqlmodel import Session, select

from dados.models import TimeFavorito


def listar_favoritos(session: Session, usuario_id: int) -> list[str]:
    consulta = (
        select(TimeFavorito.time_nome)
        .where(TimeFavorito.usuario_id == usuario_id)
        .order_by(TimeFavorito.id)
    )
    return list(session.exec(consulta).all())


def _buscar(session: Session, usuario_id: int, nome: str):
    return session.exec(
        select(TimeFavorito).where(
            TimeFavorito.usuario_id == usuario_id, TimeFavorito.time_nome == nome
        )
    ).first()


def adicionar_favorito(session: Session, usuario_id: int, nome: str) -> None:
    if not _buscar(session, usuario_id, nome):
        session.add(TimeFavorito(usuario_id=usuario_id, time_nome=nome))
        session.commit()


def remover_favorito(session: Session, usuario_id: int, nome: str) -> None:
    favorito = _buscar(session, usuario_id, nome)
    if favorito:
        session.delete(favorito)
        session.commit()