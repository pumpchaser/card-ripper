import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from database.session import Base
from models.entities import CardSet, Inventory, User
from services.data_loader import import_card_set
from services.pack_generator import PackGeneratorService, PackOpeningService
from services.passwords import hash_password


@pytest.fixture()
def db_session():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(bind=engine)
    session = sessionmaker(bind=engine)()
    yield session
    session.close()


def seed_inferno_set(db_session):
    import_card_set(db_session, "inferno-legends")
    user = User(
        id=1,
        username="test",
        email="test@example.com",
        password_hash=hash_password("password123"),
        starting_balance=1000,
        current_balance=1000,
    )
    db_session.add(user)
    card_set = db_session.query(CardSet).filter(CardSet.slug == "inferno-legends").first()
    db_session.add(Inventory(user_id=1, set_id=card_set.id, pack_count=5))
    db_session.commit()
    return card_set


def test_pack_generation_is_deterministic(db_session):
    card_set = seed_inferno_set(db_session)
    service = PackGeneratorService(db_session)

    seed_a, cards_a = service.generate_pack(card_set.id, "deterministic-seed")
    seed_b, cards_b = service.generate_pack(card_set.id, "deterministic-seed")

    assert seed_a == seed_b
    assert [c.card.id for c in cards_a] == [c.card.id for c in cards_b]


def test_pack_has_correct_slot_count(db_session):
    card_set = seed_inferno_set(db_session)
    _, cards = PackGeneratorService(db_session).generate_pack(card_set.id, "slot-count-test")
    assert len(cards) == 10


def test_rare_slot_resolves_to_valid_rarity(db_session):
    card_set = seed_inferno_set(db_session)
    _, cards = PackGeneratorService(db_session).generate_pack(card_set.id, "rare-slot-test")
    rare_slot = cards[-1]
    valid_rarities = {"Rare", "Holo", "Ultra Rare", "Secret Rare", "God Rare"}
    assert rare_slot.resolved_rarity in valid_rarities


def test_open_pack_updates_collection(db_session):
    card_set = seed_inferno_set(db_session)
    opening, results = PackOpeningService(db_session).open_pack(1, card_set.id, "open-test-seed")
    assert opening.id is not None
    assert len(results) == 10


def test_open_pack_handles_duplicate_cards_in_same_pack(db_session):
    card_set = seed_inferno_set(db_session)

    for seed in range(50):
        PackOpeningService(db_session).open_pack(1, card_set.id, f"dup-test-{seed}")
