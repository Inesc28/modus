"""Pruebas del horario semanal y del cálculo de horas libres."""

import pytest

pytestmark = pytest.mark.contrato


def _crear(client, headers, **overrides):
    payload = {
        "day": 1,
        "start_time": "08:00",
        "end_time": "10:00",
        "type": "class",
        "title": "Cálculo I",
        "location": "Aula B-204",
    }
    payload.update(overrides)
    return client.post("/api/schedule", json=payload, headers=headers)


def test_crear_y_listar_bloques(client, auth_headers):
    response = _crear(client, auth_headers)

    assert response.status_code == 201
    data = response.json()
    assert data["start_time"] == "08:00"
    assert data["type"] == "class"

    listed = client.get("/api/schedule", headers=auth_headers)
    assert listed.status_code == 200
    assert len(listed.json()) == 1


def test_rechaza_solapamiento(client, auth_headers):
    assert _crear(client, auth_headers).status_code == 201

    response = _crear(client, auth_headers, start_time="09:00", end_time="11:00")

    assert response.status_code == 409
    assert response.json()["detail"] == "Ese bloque se solapa con otro de tu horario."


def test_permite_bloques_contiguos(client, auth_headers):
    assert _crear(client, auth_headers).status_code == 201

    response = _crear(client, auth_headers, start_time="10:00", end_time="12:00")

    assert response.status_code == 201


def test_rechaza_rango_invertido(client, auth_headers):
    response = _crear(client, auth_headers, start_time="12:00", end_time="10:00")

    assert response.status_code == 422
    assert "posterior" in response.json()["detail"]


def test_actualizar_y_eliminar_bloque(client, auth_headers):
    created = _crear(client, auth_headers).json()

    updated = client.put(
        f"/api/schedule/{created['id']}",
        json={
            "day": 1,
            "start_time": "08:00",
            "end_time": "11:00",
            "type": "work",
            "title": "Pasantía",
            "location": "Remoto",
        },
        headers=auth_headers,
    )

    assert updated.status_code == 200
    assert updated.json()["type"] == "work"

    deleted = client.delete(f"/api/schedule/{created['id']}", headers=auth_headers)
    assert deleted.status_code == 204
    assert client.get("/api/schedule", headers=auth_headers).json() == []


def test_aislamiento_entre_usuarios(client, register_user):
    ana = register_user(email="ana@uni.edu")
    luis = register_user(email="luis@uni.edu")
    created = _crear(client, ana["headers"]).json()

    assert client.get("/api/schedule", headers=luis["headers"]).json() == []
    assert (
        client.delete(
            f"/api/schedule/{created['id']}", headers=luis["headers"]
        ).status_code
        == 404
    )


def test_resumen_de_horas_libres(client, auth_headers):
    assert (
        _crear(client, auth_headers, start_time="08:00", end_time="10:00").status_code
        == 201
    )
    assert (
        _crear(
            client,
            auth_headers,
            start_time="14:00",
            end_time="18:00",
            type="work",
            title="Pasantía",
        ).status_code
        == 201
    )

    summary = client.get("/api/schedule/summary", headers=auth_headers)

    assert summary.status_code == 200
    data = summary.json()
    assert data["busy_hours"] == 6.0
    assert data["class_hours"] == 2.0
    assert data["work_hours"] == 4.0
    assert data["free_hours"] == 99.0
    assert data["window_start"] == "07:00"
    assert data["window_end"] == "22:00"


def test_bloque_fuera_de_la_ventana_no_descuenta(client, auth_headers):
    assert (
        _crear(client, auth_headers, start_time="22:00", end_time="23:00").status_code
        == 201
    )

    summary = client.get("/api/schedule/summary", headers=auth_headers).json()

    assert summary["busy_hours"] == 0.0


def test_requiere_autenticacion(client):
    assert client.get("/api/schedule").status_code == 401
    assert client.get("/api/schedule/summary").status_code == 401
