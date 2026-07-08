from __future__ import annotations

from sqlalchemy import func
from sqlalchemy.orm import Session

from config.settings import get_settings
from models.entities import CardSet, User
from services.passwords import hash_password

settings = get_settings()


class UserService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_by_id(self, user_id: int) -> User | None:
        return self.db.query(User).filter(User.id == user_id).first()

    def get_by_username(self, username: str) -> User | None:
        return self.db.query(User).filter(User.username == username).first()

    def get_by_email(self, email: str) -> User | None:
        return self.db.query(User).filter(User.email == email).first()

    def calculate_starting_balance(self) -> int:
        """Enough currency to purchase `starting_pack_count` packs at the reference pack price."""
        active_sets = self.db.query(CardSet).filter(CardSet.is_active.is_(True)).all()
        if not active_sets:
            return 0

        reference_pack_price = int(
            self.db.query(func.avg(CardSet.pack_price))
            .filter(CardSet.is_active.is_(True))
            .scalar()
            or 0
        )
        return reference_pack_price * settings.starting_pack_count

    def create_user(self, username: str, email: str, password: str) -> User:
        starting_balance = self.calculate_starting_balance()
        user = User(
            username=username,
            email=email,
            password_hash=hash_password(password),
            starting_balance=starting_balance,
            current_balance=starting_balance,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
