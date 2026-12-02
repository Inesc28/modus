"""Pruebas del contrato de autenticación (docs/api-contract.md)."""

import pytest

pytestmark = pytest.mark.contrato


def test_register_devuelve_token_y_usuario(client):
    response = client.post(
        "/api/auth/register",
        json={"email": "Ana@Uni.EDU", "password": "12345678"},
    )

    assert response.status_code == 201
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["email"] == "ana@uni.edu"
    assert isinstance(data["user"]["id"], int)
    assert "created_at" in data["user"]


@pytest.mark.parametrize(
    "email",
    ["ana-uni.edu", "ana@uni", "@uni.edu", "ana @uni.edu"],
)
def test_register_rechaza_correo_invalido(client, email):
    response = client.post(
        "/api/auth/register", json={"email": email, "password": "12345678"}
    )

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert isinstance(detail, str)
    assert detail == "El correo no es válido."


def test_register_rechaza_contrasena_corta(client):
    response = client.post(
        "/api/auth/register", json={"email": "ana@uni.edu", "password": "1234567"}
    )

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "La contraseña debe tener al menos 8 caracteres."
    )


def test_register_rechaza_campos_obligatorios(client):
    response = client.post("/api/auth/register", json={})

    assert response.status_code == 422
    assert response.json()["detail"] == "Completa todos los campos obligatorios."


def test_register_no_permite_correo_duplicado(client, register_user):
    register_user(email="ana@uni.edu")

    response = client.post(
        "/api/auth/register",
        json={"email": "ANA@uni.edu", "password": "87654321"},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Este correo ya está registrado."


def test_login_devuelve_token_valido(client, register_user):
    user = register_user(email="ana@uni.edu", password="12345678")

    response = client.post(
        "/api/auth/login",
        json={"email": "ana@uni.edu", "password": "12345678"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["user"]["id"] == user["user"]["id"]

    me = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {data['access_token']}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == "ana@uni.edu"


def test_login_rechaza_contrasena_incorrecta(client, register_user):
    register_user(email="ana@uni.edu", password="12345678")

    response = client.post(
        "/api/auth/login",
        json={"email": "ana@uni.edu", "password": "incorrecta"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Credenciales inválidas."


def test_login_rechaza_correo_desconocido(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "nadie@uni.edu", "password": "12345678"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Credenciales inválidas."


def test_me_requiere_token(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401
    assert response.json()["detail"] == "Sesión no válida o expirada."


def test_me_rechaza_token_invalido(client):
    response = client.get(
        "/api/auth/me", headers={"Authorization": "Bearer token-invalido"}
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Sesión no válida o expirada."


def test_me_devuelve_el_usuario_autenticado(client, register_user):
    user = register_user(email="ana@uni.edu")

    response = client.get("/api/auth/me", headers=user["headers"])

    assert response.status_code == 200
    data = response.json()
    assert data["id"] == user["user"]["id"]
    assert data["email"] == "ana@uni.edu"
    assert "created_at" in data
