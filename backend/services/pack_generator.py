from __future__ import annotations

import secrets
from dataclasses import dataclass

from sqlalchemy.orm import Session

from models.entities import Card, OpeningHistory, OpeningHistoryCard, OwnedCard, PackConfiguration
from schemas import PackSlotConfig
from services.rng import SeededRNG


@dataclass
class GeneratedCard:
    card: Card
    slot_index: int
    resolved_rarity: str


class PackGeneratorService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def generate_pack(self, set_id: int, seed: str | None = None) -> tuple[str, list[GeneratedCard]]:
        pack_config = (
            self.db.query(PackConfiguration)
            .filter(PackConfiguration.set_id == set_id, PackConfiguration.is_active.is_(True))
            .first()
        )
        if pack_config is None:
            raise ValueError(f"No pack configuration found for set {set_id}")

        resolved_seed = seed or secrets.token_hex(16)
        rng = SeededRNG(resolved_seed)
        slots = [PackSlotConfig(**slot) for slot in pack_config.config["slots"]]

        cards_by_rarity = self._group_cards_by_rarity(set_id)
        generated: list[GeneratedCard] = []
        slot_index = 0

        for slot in slots:
            for _ in range(slot.count):
                resolved_rarity = slot.rarity
                if slot.table:
                    resolved_rarity = rng.pick_weighted(slot.table)

                pool = cards_by_rarity.get(resolved_rarity, [])
                if not pool:
                    raise ValueError(
                        f"No cards available for rarity '{resolved_rarity}' in set {set_id}"
                    )

                weights = [card.pull_weight for card in pool]
                selected = rng.pick_from_pool(pool, weights)
                generated.append(
                    GeneratedCard(card=selected, slot_index=slot_index, resolved_rarity=resolved_rarity)
                )
                slot_index += 1

        return resolved_seed, generated

    def _group_cards_by_rarity(self, set_id: int) -> dict[str, list[Card]]:
        cards = self.db.query(Card).filter(Card.set_id == set_id).all()
        grouped: dict[str, list[Card]] = {}
        for card in cards:
            grouped.setdefault(card.rarity, []).append(card)
        return grouped


class PackOpeningService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.generator = PackGeneratorService(db)

    def open_pack(self, user_id: int, set_id: int, seed: str | None = None) -> tuple[OpeningHistory, list[tuple[GeneratedCard, bool]]]:
        resolved_seed, generated_cards = self.generator.generate_pack(set_id, seed)

        pack_config = (
            self.db.query(PackConfiguration)
            .filter(PackConfiguration.set_id == set_id, PackConfiguration.is_active.is_(True))
            .first()
        )

        opening = OpeningHistory(
            user_id=user_id,
            set_id=set_id,
            pack_config_id=pack_config.id if pack_config else None,
            seed=resolved_seed,
        )
        self.db.add(opening)
        self.db.flush()

        results: list[tuple[GeneratedCard, bool]] = []
        for generated in generated_cards:
            is_new = self._add_card_to_collection(user_id, generated.card.id)
            self.db.add(
                OpeningHistoryCard(
                    opening_id=opening.id,
                    card_id=generated.card.id,
                    slot_index=generated.slot_index,
                    resolved_rarity=generated.resolved_rarity,
                )
            )
            results.append((generated, is_new))

        self.db.commit()
        self.db.refresh(opening)
        return opening, results

    def _add_card_to_collection(self, user_id: int, card_id: int) -> bool:
        owned = (
            self.db.query(OwnedCard)
            .filter(OwnedCard.user_id == user_id, OwnedCard.card_id == card_id)
            .first()
        )
        if owned is None:
            self.db.add(OwnedCard(user_id=user_id, card_id=card_id, duplicate_count=1))
            self.db.flush()
            return True

        owned.duplicate_count += 1
        return False
