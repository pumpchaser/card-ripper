from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from jwt.exceptions import PyJWTError
from sqlalchemy.orm import Session

from config.settings import get_settings
from models.entities import User
from services.passwords import hash_password, verify_password
from services.user_service import UserService

settings = get_settings()


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.user_service = UserService(db)

    @staticmethod
    def hash_password(password: str) -> str:
        return hash_password(password)

    @staticmethod
    def verify_password(plain_password: str, password_hash: str) -> bool:
        return verify_password(plain_password, password_hash)

    def create_access_token(self, user_id: int) -> str:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
        payload = {"sub": str(user_id), "exp": expire}
        return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)

    def decode_token(self, token: str) -> Optional[int]:
        try:
            payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
            user_id = payload.get("sub")
            if user_id is None:
                return None
            return int(user_id)
        except (PyJWTError, ValueError):
            return None

    def register(self, username: str, email: str, password: str) -> tuple[User, str]:
        if self.user_service.get_by_username(username):
            raise ValueError("Username already taken")
        if self.user_service.get_by_email(email):
            raise ValueError("Email already registered")

        user = self.user_service.create_user(username, email, password)
        token = self.create_access_token(user.id)
        return user, token

    def login(self, username: str, password: str) -> tuple[User, str]:
        user = self.user_service.get_by_username(username)
        if user is None or not verify_password(password, user.password_hash):
            raise ValueError("Invalid username or password")

        token = self.create_access_token(user.id)
        return user, token

    def get_user_from_token(self, token: str) -> Optional[User]:
        user_id = self.decode_token(token)
        if user_id is None:
            return None
        return self.user_service.get_by_id(user_id)
