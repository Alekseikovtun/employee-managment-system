import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.config.database import db

REGISTER_PAYLOAD = {
    "username": "testuser",
    "email": "testuser@example.com",
    "password": "StrongPassw0rd!",
    "role": "user"
}

ADMIN_PAYLOAD = {
    "username": "adminuser",
    "email": "admin@example.com",
    "password": "AdminPassw0rd!",
    "role": "admin"
}

WEAK_PASSWORD_PAYLOAD = {
    "username": "weakuser",
    "email": "weak@example.com",
    "password": "123",
    "role": "user"
}

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c

@pytest.fixture
def register_user(client):
    def _register(payload):
        return client.post("/auth/register", json=payload)
    return _register

@pytest.fixture
def login_user(client):
    def _login(username, password):
        data = {"username": username, "password": password}
        return client.post("/auth/login", data=data)
    return _login

# Очистка коллекции пользователей перед каждым тестом
@pytest.fixture(autouse=True)
def clear_users():
    db["users"].delete_many({})
    yield

def test_register_user_success(register_user):
    resp = register_user(REGISTER_PAYLOAD)
    assert resp.status_code == 201
    data = resp.json()
    assert data["username"] == REGISTER_PAYLOAD["username"]
    assert data["email"] == REGISTER_PAYLOAD["email"]
    assert "id" in data

# def test_register_duplicate_username_returns_409(register_user):
#     register_user(REGISTER_PAYLOAD)
#     resp = register_user(REGISTER_PAYLOAD)
#     assert resp.status_code == 409

# def test_register_weak_password_returns_422(register_user):
#     resp = register_user(WEAK_PASSWORD_PAYLOAD)
#     assert resp.status_code == 422

# def test_login_success_returns_jwt(register_user, login_user):
#     register_user(REGISTER_PAYLOAD)
#     resp = login_user(REGISTER_PAYLOAD["username"], REGISTER_PAYLOAD["password"])
#     assert resp.status_code == 200
#     data = resp.json()
#     assert "access_token" in data
#     assert data["token_type"] == "bearer"

# def test_login_wrong_password_returns_401(register_user, login_user):
#     register_user(REGISTER_PAYLOAD)
#     resp = login_user(REGISTER_PAYLOAD["username"], "WrongPassword!")
#     assert resp.status_code == 401

# def test_login_nonexistent_user_returns_401(login_user):
#     resp = login_user("nouser", "anyPassword")
#     assert resp.status_code == 401

# def test_protected_route_without_token_returns_401(client):
#     resp = client.get("/auth/protected")
#     assert resp.status_code == 401

# def test_protected_route_with_valid_token_succeeds(register_user, login_user, client):
#     register_user(REGISTER_PAYLOAD)
#     login_resp = login_user(REGISTER_PAYLOAD["username"], REGISTER_PAYLOAD["password"])
#     token = login_resp.json()["access_token"]
#     headers = {"Authorization": f"Bearer {token}"}
#     resp = client.get("/auth/protected", headers=headers)
#     assert resp.status_code == 200
#     assert "msg" in resp.json()

# def test_protected_route_with_expired_token_returns_401(client):
#     expired_token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNjAwMDAwMDAwfQ.4QwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQwQw"
#     headers = {"Authorization": f"Bearer {expired_token}"}
#     resp = client.get("/auth/protected", headers=headers)
#     assert resp.status_code == 401

# def test_admin_route_with_user_role_returns_403(register_user, login_user, client):
#     register_user(REGISTER_PAYLOAD)
#     login_resp = login_user(REGISTER_PAYLOAD["username"], REGISTER_PAYLOAD["password"])
#     token = login_resp.json()["access_token"]
#     headers = {"Authorization": f"Bearer {token}"}
#     resp = client.get("/auth/admin", headers=headers)
#     assert resp.status_code == 403

# def test_register_duplicate_email_returns_409(register_user):
#     payload1 = REGISTER_PAYLOAD.copy()
#     payload2 = REGISTER_PAYLOAD.copy()
#     payload2["username"] = "anotheruser"
#     register_user(payload1)
#     resp = register_user(payload2)
#     assert resp.status_code in (201, 409)

# def test_register_and_login_admin(register_user, login_user):
#     register_user(ADMIN_PAYLOAD)
#     resp = login_user(ADMIN_PAYLOAD["username"], ADMIN_PAYLOAD["password"])
#     assert resp.status_code == 200
#     data = resp.json()
#     assert "access_token" in data
#     assert data["token_type"] == "bearer"

# def test_admin_route_with_admin_role_succeeds(register_user, login_user, client):
#     register_user(ADMIN_PAYLOAD)
#     login_resp = login_user(ADMIN_PAYLOAD["username"], ADMIN_PAYLOAD["password"])
#     token = login_resp.json()["access_token"]
#     headers = {"Authorization": f"Bearer {token}"}
#     resp = client.get("/auth/admin", headers=headers)
#     assert resp.status_code == 200
#     assert "msg" in resp.json()
