import os

from fastapi.security import OAuth2PasswordBearer

# --- JWT config ---
# Em produção defina IFSCORE_SECRET_KEY no ambiente. O valor padrão serve só para desenvolvimento.
SECRET_KEY = os.getenv("IFSCORE_SECRET_KEY", "change_me_super_secret")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/login")

# --- API KEYS ---
API_KEY = os.getenv("NEWS_API_KEY", "d5c981928b0548918cd5f360ffb63759")
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "AIzaSyBNSESwTKK4l2qNDGjYtZSB35aGD_DkOEU")