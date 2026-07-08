from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from models.entities import CardSet, Inventory, User
from services.collection_service import CollectionService
from services.pack_generator import GeneratedCard, PackOpeningService


class PackService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.opening_service = PackOpeningService(db)
        self.collection_service = CollectionService(db)

    def buy_pack(self, user: User, set_id: int, quantity: int) -> tuple[Inventory, int]:
        if quantity < 1:
            raise ValueError("Quantity must be at least 1")

        card_set = self._get_active_set(set_id)
        cost = card_set.pack_price * quantity

        if user.current_balance < cost:
            raise ValueError("Insufficient currency")

        inventory = self._get_or_create_inventory(user.id, set_id)
        user.current_balance -= cost
        inventory.pack_count += quantity

        self.db.commit()
        self.db.refresh(inventory)
        self.db.refresh(user)
        return inventory, cost

    def open_pack(
        self, user: User, set_id: int, seed: Optional[str] = None
    ) -> tuple[object, list[tuple[GeneratedCard, bool]], int]:
        card_set = self._get_active_set(set_id)
        inventory = (
            self.db.query(Inventory)
            .filter(Inventory.user_id == user.id, Inventory.set_id == set_id)
            .first()
        )

        if inventory is not None and inventory.pack_count > 0:
            inventory.pack_count -= 1
        elif user.current_balance >= card_set.pack_price:
            user.current_balance -= card_set.pack_price
        else:
            raise ValueError("No packs available and insufficient currency")

        try:
            opening, results = self.opening_service.open_pack(user.id, set_id, seed)
        except ValueError:
            self.db.rollback()
            raise

        self.collection_service.update_completion(user.id, set_id)
        self.db.commit()
        self.db.refresh(user)
        return opening, results, user.current_balance

    def _get_active_set(self, set_id: int) -> CardSet:
        card_set = (
            self.db.query(CardSet)
            .filter(CardSet.id == set_id, CardSet.is_active.is_(True))
            .first()
        )
        if card_set is None:
            raise ValueError("Set not found")
        return card_set

    def _get_or_create_inventory(self, user_id: int, set_id: int) -> Inventory:
        inventory = (
            self.db.query(Inventory)
            .filter(Inventory.user_id == user_id, Inventory.set_id == set_id)
            .first()
        )
        if inventory is None:
            inventory = Inventory(user_id=user_id, set_id=set_id, pack_count=0)
            self.db.add(inventory)
            self.db.flush()
        return inventory
