from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database.session import Base


class CardSet(Base):
    __tablename__ = "sets"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    artwork_url: Mapped[Optional[str]] = mapped_column(String(512))
    total_cards: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    pack_price: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    cards: Mapped[list["Card"]] = relationship(back_populates="card_set", cascade="all, delete-orphan")
    pack_configurations: Mapped[list["PackConfiguration"]] = relationship(
        back_populates="card_set", cascade="all, delete-orphan"
    )
    inventories: Mapped[list["Inventory"]] = relationship(back_populates="card_set")
    collections: Mapped[list["Collection"]] = relationship(back_populates="card_set")


class Card(Base):
    __tablename__ = "cards"
    __table_args__ = (UniqueConstraint("set_id", "number", name="uq_cards_set_number"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    set_id: Mapped[int] = mapped_column(ForeignKey("sets.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    number: Mapped[str] = mapped_column(String(16), nullable=False)
    rarity: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    card_type: Mapped[str] = mapped_column(String(64), nullable=False)
    artwork_url: Mapped[str] = mapped_column(String(512), nullable=False)
    foil_type: Mapped[str] = mapped_column(String(32), default="none", nullable=False)
    flavor_text: Mapped[Optional[str]] = mapped_column(Text)
    pull_weight: Mapped[float] = mapped_column(nullable=False, default=1.0)
    tags: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)

    card_set: Mapped["CardSet"] = relationship(back_populates="cards")
    owned_cards: Mapped[list["OwnedCard"]] = relationship(back_populates="card")


class PackConfiguration(Base):
    __tablename__ = "pack_configurations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    set_id: Mapped[int] = mapped_column(ForeignKey("sets.id", ondelete="CASCADE"), nullable=False, index=True)
    pack_name: Mapped[str] = mapped_column(String(128), nullable=False)
    config: Mapped[dict] = mapped_column(JSON, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    card_set: Mapped["CardSet"] = relationship(back_populates="pack_configurations")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    starting_balance: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    current_balance: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    collections: Mapped[list["Collection"]] = relationship(back_populates="user")
    inventories: Mapped[list["Inventory"]] = relationship(back_populates="user")
    owned_cards: Mapped[list["OwnedCard"]] = relationship(back_populates="user")
    opening_histories: Mapped[list["OpeningHistory"]] = relationship(back_populates="user")


class Collection(Base):
    __tablename__ = "collections"
    __table_args__ = (UniqueConstraint("user_id", "set_id", name="uq_collections_user_set"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    set_id: Mapped[int] = mapped_column(ForeignKey("sets.id", ondelete="CASCADE"), nullable=False, index=True)
    completion_percentage: Mapped[float] = mapped_column(default=0.0, nullable=False)
    favorite_card_ids: Mapped[list[int]] = mapped_column(JSON, default=list, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="collections")
    card_set: Mapped["CardSet"] = relationship(back_populates="collections")


class Inventory(Base):
    __tablename__ = "inventory"
    __table_args__ = (UniqueConstraint("user_id", "set_id", name="uq_inventory_user_set"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    set_id: Mapped[int] = mapped_column(ForeignKey("sets.id", ondelete="CASCADE"), nullable=False, index=True)
    pack_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    user: Mapped["User"] = relationship(back_populates="inventories")
    card_set: Mapped["CardSet"] = relationship(back_populates="inventories")


class OwnedCard(Base):
    __tablename__ = "owned_cards"
    __table_args__ = (UniqueConstraint("user_id", "card_id", name="uq_owned_cards_user_card"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    card_id: Mapped[int] = mapped_column(ForeignKey("cards.id", ondelete="CASCADE"), nullable=False, index=True)
    duplicate_count: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_favorite: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    first_acquired_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    last_acquired_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship(back_populates="owned_cards")
    card: Mapped["Card"] = relationship(back_populates="owned_cards")


class OpeningHistory(Base):
    __tablename__ = "opening_history"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    set_id: Mapped[int] = mapped_column(ForeignKey("sets.id", ondelete="CASCADE"), nullable=False, index=True)
    pack_config_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("pack_configurations.id", ondelete="SET NULL"), nullable=True
    )
    seed: Mapped[str] = mapped_column(String(64), nullable=False)
    opened_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="opening_histories")
    cards: Mapped[list["OpeningHistoryCard"]] = relationship(
        back_populates="opening", cascade="all, delete-orphan"
    )


class OpeningHistoryCard(Base):
    __tablename__ = "opening_history_cards"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    opening_id: Mapped[int] = mapped_column(
        ForeignKey("opening_history.id", ondelete="CASCADE"), nullable=False, index=True
    )
    card_id: Mapped[int] = mapped_column(ForeignKey("cards.id", ondelete="CASCADE"), nullable=False)
    slot_index: Mapped[int] = mapped_column(Integer, nullable=False)
    resolved_rarity: Mapped[str] = mapped_column(String(32), nullable=False)

    opening: Mapped["OpeningHistory"] = relationship(back_populates="cards")
    card: Mapped["Card"] = relationship()
