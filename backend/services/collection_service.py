from __future__ import annotations

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from models.entities import Card, CardSet, Collection, Inventory, OwnedCard, User


class CollectionService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_or_create_collection(self, user_id: int, set_id: int) -> Collection:
        collection = (
            self.db.query(Collection)
            .filter(Collection.user_id == user_id, Collection.set_id == set_id)
            .first()
        )
        if collection is None:
            collection = Collection(user_id=user_id, set_id=set_id, completion_percentage=0.0)
            self.db.add(collection)
            self.db.flush()
        return collection

    def update_completion(self, user_id: int, set_id: int) -> float:
        total_cards = self.db.query(Card).filter(Card.set_id == set_id).count()
        unique_owned = (
            self.db.query(OwnedCard)
            .join(Card, OwnedCard.card_id == Card.id)
            .filter(OwnedCard.user_id == user_id, Card.set_id == set_id)
            .count()
        )

        percentage = (unique_owned / total_cards * 100) if total_cards else 0.0
        collection = self.get_or_create_collection(user_id, set_id)
        collection.completion_percentage = round(percentage, 2)
        self.db.commit()
        return collection.completion_percentage

    def get_collection_cards(self, user_id: int, set_id: int | None = None) -> list[OwnedCard]:
        query = (
            self.db.query(OwnedCard)
            .options(joinedload(OwnedCard.card))
            .filter(OwnedCard.user_id == user_id)
        )
        if set_id is not None:
            query = query.join(Card).filter(Card.set_id == set_id)
        return query.order_by(OwnedCard.last_acquired_at.desc()).all()

    def get_stats(self, user_id: int) -> dict:
        user = self.db.query(User).filter(User.id == user_id).first()
        if user is None:
            raise ValueError(f"User {user_id} not found")

        owned_cards = self.get_collection_cards(user_id)
        unique_cards = len(owned_cards)
        total_cards = sum(card.duplicate_count for card in owned_cards)
        total_packs = (
            self.db.query(func.coalesce(func.sum(Inventory.pack_count), 0))
            .filter(Inventory.user_id == user_id)
            .scalar()
        )

        sets = self.db.query(CardSet).filter(CardSet.is_active.is_(True)).order_by(CardSet.name).all()
        set_summaries = []
        for card_set in sets:
            packs_owned = (
                self.db.query(Inventory)
                .filter(Inventory.user_id == user_id, Inventory.set_id == card_set.id)
                .first()
            )
            collection = (
                self.db.query(Collection)
                .filter(Collection.user_id == user_id, Collection.set_id == card_set.id)
                .first()
            )
            cards_collected = (
                self.db.query(OwnedCard)
                .join(Card)
                .filter(OwnedCard.user_id == user_id, Card.set_id == card_set.id)
                .count()
            )
            set_summaries.append(
                {
                    "set": card_set,
                    "packs_owned": packs_owned.pack_count if packs_owned else 0,
                    "completion_percentage": collection.completion_percentage if collection else 0.0,
                    "cards_collected": cards_collected,
                }
            )

        return {
            "currency": user.current_balance,
            "total_cards": total_cards,
            "unique_cards": unique_cards,
            "total_packs_owned": int(total_packs or 0),
            "sets": set_summaries,
        }

    def set_favorite(self, user_id: int, card_id: int, is_favorite: bool) -> OwnedCard:
        owned = (
            self.db.query(OwnedCard)
            .options(joinedload(OwnedCard.card))
            .filter(OwnedCard.user_id == user_id, OwnedCard.card_id == card_id)
            .first()
        )
        if owned is None:
            raise ValueError("Card not in collection")

        owned.is_favorite = is_favorite
        self.db.commit()
        self.db.refresh(owned)
        return owned
