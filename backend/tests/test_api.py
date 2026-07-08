import pytest
from fastapi.testclient import TestClient

from database.session import Base, SessionLocal, engine
from main import app
from models.entities import CardSet, Inventory, User
from services.data_loader import import_all_sets


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        import_all_sets(db)
        user = User(id=1, username="test", currency=1000)
        db.add(user)
        db.commit()
        for card_set in db.query(CardSet).all():
            db.add(Inventory(user_id=1, set_id=card_set.id, pack_count=3))
        db.commit()
    finally:
        db.close()

    with TestClient(app) as test_client:
        yield test_client


def test_get_sets(client):
    response = client.get("/sets")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 2
    assert "name" in data[0]
    assert "packs_owned" in data[0]


def test_get_cards(client):
    response = client.get("/cards")
    assert response.status_code == 200
    assert len(response.json()) > 0


def test_buy_and_open_pack(client):
    sets = client.get("/sets").json()
    set_id = sets[0]["id"]
    price = sets[0]["pack_price"]

    buy = client.post("/buy-pack", json={"set_id": set_id, "quantity": 1})
    assert buy.status_code == 200
    assert buy.json()["packs_owned"] >= 1

    open_resp = client.post("/open-pack", json={"set_id": set_id, "seed": "api-test-seed"})
    assert open_resp.status_code == 200
    data = open_resp.json()
    assert len(data["cards"]) == 10
    assert data["seed"] == "api-test-seed"


def test_collection_stats(client):
    response = client.get("/collection/stats")
    assert response.status_code == 200
    data = response.json()
    assert "currency" in data
    assert "unique_cards" in data


def test_open_pack_deterministic(client):
    sets = client.get("/sets").json()
    set_id = sets[0]["id"]

    for _ in range(3):
        client.post("/buy-pack", json={"set_id": set_id, "quantity": 1})

    first = client.post("/open-pack", json={"set_id": set_id, "seed": "repeat-seed"}).json()
    client.post("/buy-pack", json={"set_id": set_id, "quantity": 1})
    second = client.post("/open-pack", json={"set_id": set_id, "seed": "repeat-seed"}).json()

    assert [c["id"] for c in first["cards"]] == [c["id"] for c in second["cards"]]
