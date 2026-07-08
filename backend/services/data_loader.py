from __future__ import annotations

from __future__ import annotations

import json
from pathlib import Path

from sqlalchemy.orm import Session

from config.settings import CARD_DATA_DIR, PACK_CONFIG_DIR, get_settings
from models.entities import Card, CardSet, PackConfiguration, User
from schemas import PackSlotConfig

settings = get_settings()


def load_json_file(path: Path) -> dict:
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def import_card_set(db: Session, set_slug: str) -> CardSet:
    card_file = CARD_DATA_DIR / f"{set_slug}.json"
    pack_file = PACK_CONFIG_DIR / f"{set_slug}.json"

    if not card_file.exists():
        raise FileNotFoundError(f"Card data not found: {card_file}")
    if not pack_file.exists():
        raise FileNotFoundError(f"Pack config not found: {pack_file}")

    card_data = load_json_file(card_file)
    pack_data = load_json_file(pack_file)

    card_set = db.query(CardSet).filter(CardSet.slug == set_slug).first()
    if card_set is None:
        card_set = CardSet(
            slug=set_slug,
            name=card_data["setName"],
            description=card_data.get("description"),
            artwork_url=card_data.get("artworkUrl"),
            total_cards=len(card_data["cards"]),
            pack_price=card_data.get("packPrice", 100),
            is_active=True,
        )
        db.add(card_set)
        db.flush()
    else:
        card_set.name = card_data["setName"]
        card_set.description = card_data.get("description")
        card_set.artwork_url = card_data.get("artworkUrl")
        card_set.total_cards = len(card_data["cards"])
        card_set.pack_price = card_data.get("packPrice", 100)

    existing_cards = {card.number: card for card in db.query(Card).filter(Card.set_id == card_set.id).all()}
    seen_numbers: set[str] = set()

    for entry in card_data["cards"]:
        number = entry["number"]
        seen_numbers.add(number)
        card = existing_cards.get(number)
        if card is None:
            card = Card(set_id=card_set.id, number=number)
            db.add(card)

        card.name = entry["name"]
        card.rarity = entry["rarity"]
        card.card_type = entry.get("type", "Creature")
        card.artwork_url = entry.get("image", entry.get("artworkUrl", ""))
        card.foil_type = entry.get("foilType", "none")
        card.flavor_text = entry.get("flavorText")
        card.pull_weight = float(entry.get("pullWeight", 1.0))
        card.tags = entry.get("tags", [])

    for number, card in existing_cards.items():
        if number not in seen_numbers:
            db.delete(card)

    pack_config = (
        db.query(PackConfiguration)
        .filter(PackConfiguration.set_id == card_set.id, PackConfiguration.pack_name == pack_data["packName"])
        .first()
    )
    slots = [slot.model_dump() for slot in [PackSlotConfig(**slot) for slot in pack_data["slots"]]]
    if pack_config is None:
        pack_config = PackConfiguration(
            set_id=card_set.id,
            pack_name=pack_data["packName"],
            config={"packName": pack_data["packName"], "slots": slots},
            is_active=True,
        )
        db.add(pack_config)
    else:
        pack_config.config = {"packName": pack_data["packName"], "slots": slots}

    db.commit()
    db.refresh(card_set)
    return card_set


def import_all_sets(db: Session) -> list[CardSet]:
    imported: list[CardSet] = []
    for card_file in sorted(CARD_DATA_DIR.glob("*.json")):
        imported.append(import_card_set(db, card_file.stem))
    return imported


def ensure_default_user(db: Session) -> User:
    user = db.query(User).filter(User.id == settings.default_user_id).first()
    if user is None:
        user = User(
            id=settings.default_user_id,
            username="demo",
            currency=settings.default_currency,
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    return user
