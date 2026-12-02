"""Pruebas del contrato de asignaturas (docs/api-contract.md)."""

import pytest

pytestmark = pytest.mark.contrato


def _crear(client, headers, name: str, type_: str = "theoretical"):
    return client.post(
        "/api/subjects", json={"name": name, "type": type_}, headers=headers
    )


def test_lista_vacia(client, auth_headers):
    response = client.get("/api/subjects", headers=auth_headers)

    assert response.status_code == 200
    assert response.json() == []


def test_crear_asignatura(client, auth_headers):
    response = _crear(client, auth_headers, "Cálculo I", "numerical")

    assert response.status_code == 201
    data = response.json()
    assert isinstance(data["id"], int)
    assert data["name"] == "Cálculo I"
    assert data["type"] == "numerical"
    assert "created_at" in data


def test_lista_ordenada_por_nombre(client, auth_headers):
    for name in ["Zoologia", "Biologia", "Matematicas"]:
        assert _crear(client, auth_headers, name).status_code == 201

    response = client.get("/api/subjects", headers=auth_headers)

    assert response.status_code == 200
    names = [subject["name"] for subject in response.json()]
    assert names == ["Biologia", "Matematicas", "Zoologia"]


def test_no_permite_nombre_duplicado(client, auth_headers):
    assert _crear(client, auth_headers, "Cálculo I", "numerical").status_code == 201

    response = _crear(client, auth_headers, "Cálculo I", "practical")

    assert response.status_code == 409
    assert response.json()["detail"] == "Ya tienes una asignatura con ese nombre."


@pytest.mark.parametrize("name", ["A", "x" * 81])
def test_valida_longitud_del_nombre(client, auth_headers, name):
    response = _crear(client, auth_headers, name)

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "El nombre debe tener entre 2 y 80 caracteres."
    )


def test_rechaza_tipo_invalido(client, auth_headers):
    response = _crear(client, auth_headers, "Cálculo I", "mixto")

    assert response.status_code == 422
    assert isinstance(response.json()["detail"], str)


def test_aislamiento_entre_usuarios(client, register_user):
    ana = register_user(email="ana@uni.edu")
    luis = register_user(email="luis@uni.edu")
    assert _crear(client, ana["headers"], "Cálculo I").status_code == 201

    lista_luis = client.get("/api/subjects", headers=luis["headers"])
    mismo_nombre = _crear(client, luis["headers"], "Cálculo I")

    assert lista_luis.status_code == 200
    assert lista_luis.json() == []
    assert mismo_nombre.status_code == 201


def test_requiere_autenticacion(client):
    assert client.get("/api/subjects").status_code == 401
    response = client.post(
        "/api/subjects", json={"name": "Cálculo I", "type": "numerical"}
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Sesión no válida o expirada."
