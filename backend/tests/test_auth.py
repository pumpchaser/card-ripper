import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from database.session import Base, get_db
from models import entities  # noqa: F401
from models.entities import CardSet, OwnedCard, OpeningHistory
from services.data_loader import import_all_sets
from services.user_service import UserService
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
        yield client, session_factory


def register_user(client: TestClient, username: str, email: str, password: str = "password123"):
    return client.post(
        "/auth/register",
        json={"username": username, "email": email, "password": password},
    )


def auth_headers(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_registration_success(auth_client):
    client, _ = auth_client
    response = register_user(client, "player1", "player1@example.com")
    assert response.status_code == 201
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["username"] == "player1"
    assert data["user"]["email"] == "player1@example.com"


def test_duplicate_username_rejected(auth_client):
    client, _ = auth_client
    register_user(client, "player1", "one@example.com")
    response = register_user(client, "player1", "two@example.com")
    assert response.status_code == 400
    assert "Username" in response.json()["detail"]


def test_duplicate_email_rejected(auth_client):
    client, _ = auth_client
    register_user(client, "player1", "same@example.com")
    response = register_user(client, "player2", "same@example.com")
    assert response.status_code == 400
    assert "Email" in response.json()["detail"]


def test_login_success(auth_client):
    client, _ = auth_client
    register_user(client, "player1", "player1@example.com")
    response = client.post("/auth/login", json={"username": "player1", "password": "password123"})
    assert response.status_code == 200
    assert response.json()["access_token"]


def test_login_failure(auth_client):
    client, _ = auth_client
    register_user(client, "player1", "player1@example.com")
    response = client.post("/auth/login", json={"username": "player1", "password": "wrongpassword"})
    assert response.status_code == 401


def test_jwt_validation_and_me(auth_client):
    client, _ = auth_client
    token = register_user(client, "player1", "player1@example.com").json()["access_token"]
    me = client.get("/auth/me", headers=auth_headers(token))
    assert me.status_code == 200
    assert me.json()["username"] == "player1"


def test_protected_endpoint_requires_auth(auth_client):
    client, _ = auth_client
    response = client.get("/collection")
    assert response.status_code == 401


def test_starting_balance_equals_five_packs(auth_client):
    client, session_factory = auth_client
    response = register_user(client, "richplayer", "rich@example.com")
    user = response.json()["user"]

    db = session_factory()
    expected = UserService(db).calculate_starting_balance()
    db.close()

    assert user["starting_balance"] == expected
    assert user["current_balance"] == expected
    assert expected > 0


def test_new_user_has_zero_cards_and_history(auth_client):
    client, session_factory = auth_client
    token = register_user(client, "fresh", "fresh@example.com").json()["access_token"]
    headers = auth_headers(token)

    collection = client.get("/collection", headers=headers).json()
    history = client.get("/history", headers=headers).json()

    assert collection["unique_cards"] == 0
    assert collection["total_cards"] == 0
    assert collection["cards"] == []
    assert history == []

    db = session_factory()
    user_id = client.get("/auth/me", headers=headers).json()["id"]
    assert db.query(OwnedCard).filter(OwnedCard.user_id == user_id).count() == 0
    assert db.query(OpeningHistory).filter(OpeningHistory.user_id == user_id).count() == 0
    db.close()


def test_collection_isolation_between_users(auth_client):
    client, _ = auth_client
    token_a = register_user(client, "alice", "alice@example.com").json()["access_token"]
    token_b = register_user(client, "bob", "bob@example.com").json()["access_token"]

    sets = client.get("/sets", headers=auth_headers(token_a)).json()
    set_id = sets[0]["id"]

    buy = client.post("/buy-pack", json={"set_id": set_id, "quantity": 1}, headers=auth_headers(token_a))
    assert buy.status_code == 200
    open_resp = client.post("/open-pack", json={"set_id": set_id}, headers=auth_headers(token_a))
    assert open_resp.status_code == 200

    alice_collection = client.get("/collection", headers=auth_headers(token_a)).json()
    bob_collection = client.get("/collection", headers=auth_headers(token_b)).json()

    assert alice_collection["unique_cards"] > 0
    assert bob_collection["unique_cards"] == 0
    assert bob_collection["total_cards"] == 0


def test_buy_and_open_pack_with_auth(auth_client):
    client, _ = auth_client
    token = register_user(client, "packer", "packer@example.com").json()["access_token"]
    headers = auth_headers(token)

    sets = client.get("/sets", headers=headers).json()
    set_id = sets[0]["id"]

    buy = client.post("/buy-pack", json={"set_id": set_id, "quantity": 1}, headers=headers)
    assert buy.status_code == 200

    open_resp = client.post("/open-pack", json={"set_id": set_id, "seed": "auth-test-seed"}, headers=headers)
    assert open_resp.status_code == 200
    data = open_resp.json()
    assert len(data["cards"]) == 10
    assert "currency" in data
