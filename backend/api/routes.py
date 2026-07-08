from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from api.deps import get_current_user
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
from services.pack_service import PackService

router = APIRouter()


@router.get("/sets", response_model=list[SetSummaryResponse])
def list_sets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[SetSummaryResponse]:
    stats = CollectionService(db).get_stats(current_user.id)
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
    _: User = Depends(get_current_user),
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
    current_user: User = Depends(get_current_user),
) -> CollectionResponse:
    service = CollectionService(db)
    stats = service.get_stats(current_user.id)
    owned_cards = service.get_collection_cards(current_user.id, set_id)

    completion = 0.0
    if set_id is not None:
        completion = service.update_completion(current_user.id, set_id)
    elif stats["sets"]:
        completion = sum(item["completion_percentage"] for item in stats["sets"]) / len(stats["sets"])

    packs_owned = 0
    if set_id is not None:
        inventory = (
            db.query(Inventory)
            .filter(Inventory.user_id == current_user.id, Inventory.set_id == set_id)
            .first()
        )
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
def get_collection_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CollectionStatsResponse:
    stats = CollectionService(db).get_stats(current_user.id)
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
    current_user: User = Depends(get_current_user),
) -> OpenPackResponse:
    pack_service = PackService(db)
    try:
        opening, results, balance = pack_service.open_pack(current_user, payload.set_id, payload.seed)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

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
        currency=balance,
    )


@router.post("/buy-pack", response_model=BuyPackResponse)
def buy_pack(
    payload: BuyPackRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> BuyPackResponse:
    pack_service = PackService(db)
    try:
        inventory, cost = pack_service.buy_pack(current_user, payload.set_id, payload.quantity)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    db.refresh(current_user)
    return BuyPackResponse(
        set_id=payload.set_id,
        packs_owned=inventory.pack_count,
        currency=current_user.current_balance,
        cost=cost,
    )


@router.get("/history", response_model=list[OpeningHistoryResponse])
def get_history(
    set_id: Optional[int] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[OpeningHistoryResponse]:
    query = (
        db.query(OpeningHistory)
        .options(joinedload(OpeningHistory.cards).joinedload(OpeningHistoryCard.card))
        .filter(OpeningHistory.user_id == current_user.id)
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
    current_user: User = Depends(get_current_user),
) -> OwnedCardResponse:
    try:
        owned = CollectionService(db).set_favorite(
            current_user.id, payload.card_id, payload.is_favorite
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    return OwnedCardResponse.model_validate(owned)
