from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from config.settings import get_settings
from database.session import get_db
from models.entities import Card, CardSet, Inventory, OpeningHistory, OpeningHistoryCard, User
from schemas import (
    BuyPackRequest,
    BuyPackResponse,
    CardResponse,
    CardSetResponse,
    CollectionResponse,
    CollectionStatsResponse,
    FavoriteRequest,
    OpenPackRequest,
    OpenPackResponse,
    OpenedCardResponse,
    OpeningHistoryCardResponse,
    OpeningHistoryResponse,
    OwnedCardResponse,
    SetSummaryResponse,
)
from services.collection_service import CollectionService
from services.pack_generator import PackOpeningService

router = APIRouter()
settings = get_settings()


def get_user_id() -> int:
    return settings.default_user_id


@router.get("/sets", response_model=list[SetSummaryResponse])
def list_sets(db: Session = Depends(get_db), user_id: int = Depends(get_user_id)) -> list[SetSummaryResponse]:
    stats = CollectionService(db).get_stats(user_id)
    return [
        SetSummaryResponse(
            **CardSetResponse.model_validate(item["set"]).model_dump(),
            packs_owned=item["packs_owned"],
            completion_percentage=item["completion_percentage"],
            cards_collected=item["cards_collected"],
        )
        for item in stats["sets"]
    ]


@router.get("/cards", response_model=list[CardResponse])
def list_cards(
    set_id: Optional[int] = Query(default=None),
    rarity: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
) -> list[CardResponse]:
    query = db.query(Card)
    if set_id is not None:
        query = query.filter(Card.set_id == set_id)
    if rarity is not None:
        query = query.filter(Card.rarity == rarity)
    cards = query.order_by(Card.number).all()
    return [CardResponse.model_validate(card) for card in cards]


@router.get("/collection", response_model=CollectionResponse)
def get_collection(
    set_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_user_id),
) -> CollectionResponse:
    service = CollectionService(db)
    stats = service.get_stats(user_id)
    owned_cards = service.get_collection_cards(user_id, set_id)

    completion = 0.0
    if set_id is not None:
        completion = service.update_completion(user_id, set_id)
    elif stats["sets"]:
        completion = sum(item["completion_percentage"] for item in stats["sets"]) / len(stats["sets"])

    packs_owned = 0
    if set_id is not None:
        inventory = db.query(Inventory).filter(Inventory.user_id == user_id, Inventory.set_id == set_id).first()
        packs_owned = inventory.pack_count if inventory else 0
    else:
        packs_owned = stats["total_packs_owned"]

    return CollectionResponse(
        set_id=set_id,
        total_cards=sum(card.duplicate_count for card in owned_cards),
        unique_cards=len(owned_cards),
        completion_percentage=round(completion, 2),
        currency=stats["currency"],
        packs_owned=packs_owned,
        cards=[OwnedCardResponse.model_validate(card) for card in owned_cards],
    )


@router.get("/collection/stats", response_model=CollectionStatsResponse)
def get_collection_stats(db: Session = Depends(get_db), user_id: int = Depends(get_user_id)) -> CollectionStatsResponse:
    stats = CollectionService(db).get_stats(user_id)
    return CollectionStatsResponse(
        currency=stats["currency"],
        total_cards=stats["total_cards"],
        unique_cards=stats["unique_cards"],
        total_packs_owned=stats["total_packs_owned"],
        sets=[
            SetSummaryResponse(
                **CardSetResponse.model_validate(item["set"]).model_dump(),
                packs_owned=item["packs_owned"],
                completion_percentage=item["completion_percentage"],
                cards_collected=item["cards_collected"],
            )
            for item in stats["sets"]
        ],
    )


@router.post("/open-pack", response_model=OpenPackResponse)
def open_pack(
    payload: OpenPackRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_user_id),
) -> OpenPackResponse:
    inventory = db.query(Inventory).filter(Inventory.user_id == user_id, Inventory.set_id == payload.set_id).first()
    if inventory is None or inventory.pack_count <= 0:
        raise HTTPException(status_code=400, detail="No packs available for this set")

    inventory.pack_count -= 1

    try:
        opening, results = PackOpeningService(db).open_pack(user_id, payload.set_id, payload.seed)
    except ValueError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    CollectionService(db).update_completion(user_id, payload.set_id)
    db.commit()

    cards = [
        OpenedCardResponse(
            **CardResponse.model_validate(generated.card).model_dump(),
            slot_index=generated.slot_index,
            resolved_rarity=generated.resolved_rarity,
            is_new=is_new,
        )
        for generated, is_new in results
    ]

    return OpenPackResponse(
        opening_id=opening.id,
        set_id=payload.set_id,
        seed=opening.seed,
        cards=cards,
    )


@router.post("/buy-pack", response_model=BuyPackResponse)
def buy_pack(
    payload: BuyPackRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_user_id),
) -> BuyPackResponse:
    if payload.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")

    card_set = db.query(CardSet).filter(CardSet.id == payload.set_id, CardSet.is_active.is_(True)).first()
    if card_set is None:
        raise HTTPException(status_code=404, detail="Set not found")

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    cost = card_set.pack_price * payload.quantity
    if user.currency < cost:
        raise HTTPException(status_code=400, detail="Insufficient currency")

    inventory = db.query(Inventory).filter(Inventory.user_id == user_id, Inventory.set_id == payload.set_id).first()
    if inventory is None:
        inventory = Inventory(user_id=user_id, set_id=payload.set_id, pack_count=0)
        db.add(inventory)

    user.currency -= cost
    inventory.pack_count += payload.quantity
    db.commit()
    db.refresh(inventory)
    db.refresh(user)

    return BuyPackResponse(
        set_id=payload.set_id,
        packs_owned=inventory.pack_count,
        currency=user.currency,
        cost=cost,
    )


@router.get("/history", response_model=list[OpeningHistoryResponse])
def get_history(
    set_id: Optional[int] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_user_id),
) -> list[OpeningHistoryResponse]:
    query = (
        db.query(OpeningHistory)
        .options(joinedload(OpeningHistory.cards).joinedload(OpeningHistoryCard.card))
        .filter(OpeningHistory.user_id == user_id)
        .order_by(OpeningHistory.opened_at.desc())
    )
    if set_id is not None:
        query = query.filter(OpeningHistory.set_id == set_id)

    openings = query.limit(limit).all()
    response: list[OpeningHistoryResponse] = []
    for opening in openings:
        response.append(
            OpeningHistoryResponse(
                id=opening.id,
                set_id=opening.set_id,
                seed=opening.seed,
                opened_at=opening.opened_at,
                cards=[
                    OpeningHistoryCardResponse(
                        card=CardResponse.model_validate(history_card.card),
                        slot_index=history_card.slot_index,
                        resolved_rarity=history_card.resolved_rarity,
                    )
                    for history_card in sorted(opening.cards, key=lambda item: item.slot_index)
                ],
            )
        )
    return response


@router.post("/collection/favorite", response_model=OwnedCardResponse)
def toggle_favorite(
    payload: FavoriteRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_user_id),
) -> OwnedCardResponse:
    try:
        owned = CollectionService(db).set_favorite(user_id, payload.card_id, payload.is_favorite)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return OwnedCardResponse.model_validate(owned)
