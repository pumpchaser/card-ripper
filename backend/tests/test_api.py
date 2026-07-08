import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database.session import Base, get_db
from models import entities  # noqa: F401
from services.data_loader import import_all_sets
from tests.factory import create_app


@pytest.fixture()
def auth_client():
    engine = create_engine(
        "sqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    session_factory = sessionmaker(bind=engine)

    def override_get_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app = create_app()
    app.dependency_overrides[get_db] = override_get_db

    db = session_factory()
    import_all_sets(db)
    db.close()

    with TestClient(app) as client:
        yield client


def _register_and_auth(client: TestClient) -> dict[str, str]:
    response = client.post(
        "/auth/register",
        json={"username": "tester", "email": "tester@example.com", "password": "password123"},
    )
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_get_sets(auth_client):
    headers = _register_and_auth(auth_client)
    response = auth_client.get("/sets", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 2
    assert "packs_owned" in data[0]


def test_get_cards(auth_client):
    headers = _register_and_auth(auth_client)
    response = auth_client.get("/cards", headers=headers)
    assert response.status_code == 200
    assert len(response.json()) > 0


def test_buy_and_open_pack(auth_client):
    headers = _register_and_auth(auth_client)
    sets = auth_client.get("/sets", headers=headers).json()
    set_id = sets[0]["id"]

    buy = auth_client.post("/buy-pack", json={"set_id": set_id, "quantity": 1}, headers=headers)
    assert buy.status_code == 200
    assert buy.json()["packs_owned"] >= 1

    open_resp = auth_client.post(
        "/open-pack", json={"set_id": set_id, "seed": "api-test-seed"}, headers=headers
    )
    assert open_resp.status_code == 200
    data = open_resp.json()
    assert len(data["cards"]) == 10
    assert data["seed"] == "api-test-seed"


def test_collection_stats(auth_client):
    headers = _register_and_auth(auth_client)
    response = auth_client.get("/collection/stats", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "currency" in data
    assert data["unique_cards"] == 0


def test_open_pack_deterministic(auth_client):
    headers = _register_and_auth(auth_client)
    sets = auth_client.get("/sets", headers=headers).json()
    set_id = sets[0]["id"]

    for _ in range(3):
        auth_client.post("/buy-pack", json={"set_id": set_id, "quantity": 1}, headers=headers)

    first = auth_client.post(
        "/open-pack", json={"set_id": set_id, "seed": "repeat-seed"}, headers=headers
    ).json()
    auth_client.post("/buy-pack", json={"set_id": set_id, "quantity": 1}, headers=headers)
    second = auth_client.post(
        "/open-pack", json={"set_id": set_id, "seed": "repeat-seed"}, headers=headers
    ).json()

    assert [c["id"] for c in first["cards"]] == [c["id"] for c in second["cards"]]
