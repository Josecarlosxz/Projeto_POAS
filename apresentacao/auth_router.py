from fastapi import APIRouter, Depends, Form, HTTPException, status
from sqlmodel import Session

from acesso_dados.database import get_session
from dados.models import Usuario, TokenResponse
from negocio.auth_service import create_access_token, get_current_user
from negocio.cadastro_service import registrar_usuario, autenticar_usuario

router = APIRouter()


@router.post("/api/cadastro", status_code=status.HTTP_201_CREATED)
def api_cadastrar_usuario(
    nome: str = Form(...),
    email: str = Form(...),
    senha: str = Form(...),
    session: Session = Depends(get_session),
):
    """Cria o usuário e devolve JSON (201). O login é feito depois em /api/login."""
    novo_usuario = registrar_usuario(session, nome, email, senha)
    if novo_usuario is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Este email já está cadastrado!")

    return {"id": novo_usuario.id, "nome": novo_usuario.nome, "email": novo_usuario.email}


@router.post("/api/login", response_model=TokenResponse)
def api_login(
    email: str = Form(...),
    senha: str = Form(...),
    session: Session = Depends(get_session),
):
    usuario = autenticar_usuario(session, email, senha)
    if not usuario:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Email ou senha incorretos")

    return TokenResponse(access_token=create_access_token(subject=usuario.email))


@router.get("/api/me")
def api_me(current_user: Usuario = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "nome": current_user.nome,
        "email": current_user.email,
        "criado_em": current_user.criado_em,
    }