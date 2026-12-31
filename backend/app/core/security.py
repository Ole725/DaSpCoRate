# /DaSpCoRate/backend/app/core/security.py

from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
import jwt

from app.core.config import settings # Importiert unsere JWT-Einstellungen


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Vergleicht ein Klartext-Passwort mit einem bcrypt-Hash (kompatibel zu bestehenden $2b$-Hashes).
    """
    if not plain_password or not hashed_password:
        return False
    password_bytes = plain_password.encode("utf-8")
    if len(password_bytes) > 72:
        return False
    try:
        return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))
    except ValueError:
        return False


def get_password_hash(password: str) -> str:
    """
    Hasht ein Klartext-Passwort direkt mit bcrypt.
    """
    password_bytes = password.encode("utf-8")
    if len(password_bytes) > 72:
        raise ValueError("Passwort darf maximal 72 Bytes (UTF-8) lang sein.")
    return bcrypt.hashpw(password_bytes, bcrypt.gensalt()).decode("utf-8")


# Funktionen für JWT (JSON Web Token)
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Erstellt ein JWT Access Token.
    """
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire}) # Ablaufzeitpunkt in das Token aufnehmen
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    """
    Dekodiert ein JWT Access Token und gibt dessen Payload zurück.
    Gibt None zurück, wenn das Token ungültig oder abgelaufen ist.
    """
    try:
        return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except jwt.PyJWTError:
        return None


# Token speziell für Passwort-Reset generieren (kurze Laufzeit)
def create_password_reset_token(email: str) -> str:
    """
    Erstellt ein Token für den Passwort-Reset, das 15 Minuten gültig ist.
    Unterscheidet sich vom Login-Token durch den 'type': 'reset' Claim.
    """
    delta = timedelta(minutes=15)
    data = {"sub": email, "type": "reset"}
    return create_access_token(data=data, expires_delta=delta)