from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class CardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    set_id: int
    name: str
    number: str
    rarity: str
    card_type: str
    artwork_url: str
    foil_type: str
    flavor_text: Optional[str] = None
    pull_weight: float
    tags: list[str] = Field(default_factory=list)


class CardSetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    description: Optional[str] = None
    artwork_url: Optional[str] = None
    total_cards: int
    pack_price: int
    is_active: bool


class SetSummaryResponse(CardSetResponse):
    packs_owned: int = 0
    completion_percentage: float = 0.0
    cards_collected: int = 0


class PackSlotConfig(BaseModel):
    rarity: str
    count: int
    table: Optional[dict[str, float]] = None


class PackConfigResponse(BaseModel):
    id: int
    set_id: int
    pack_name: str
    slots: list[PackSlotConfig]


class OpenPackRequest(BaseModel):
    set_id: int
    seed: Optional[str] = None


class BuyPackRequest(BaseModel):
    set_id: int
    quantity: int = 1


class OpenedCardResponse(CardResponse):
    slot_index: int
    resolved_rarity: str
    is_new: bool = False


class OpenPackResponse(BaseModel):
    opening_id: int
    set_id: int
    seed: str
    cards: list[OpenedCardResponse]
    currency: int


class BuyPackResponse(BaseModel):
    set_id: int
    packs_owned: int
    currency: int
    cost: int


class OwnedCardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    card_id: int
    duplicate_count: int
    is_favorite: bool
    first_acquired_at: datetime
    last_acquired_at: datetime
    card: CardResponse


class CollectionResponse(BaseModel):
    set_id: Optional[int] = None
    total_cards: int
    unique_cards: int
    completion_percentage: float
    currency: int
    packs_owned: int
    cards: list[OwnedCardResponse]


class CollectionStatsResponse(BaseModel):
    currency: int
    total_cards: int
    unique_cards: int
    total_packs_owned: int
    sets: list[SetSummaryResponse]


class OpeningHistoryCardResponse(BaseModel):
    card: CardResponse
    slot_index: int
    resolved_rarity: str


class OpeningHistoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    set_id: int
    seed: str
    opened_at: datetime
    cards: list[OpeningHistoryCardResponse]


class FavoriteRequest(BaseModel):
    card_id: int
    is_favorite: bool


class RegisterRequest(BaseModel):
    username: str = Field(min_length=3, max_length=64)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str
    starting_balance: int
    current_balance: int
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
