"""Pruebas del contrato de tareas y de la regla de prioridad."""

import pytest

pytestmark = pytest.mark.contrato


@pytest.fixture()
def subject_id(client, auth_headers):
    response = client.post(
        "/api/subjects",
        json={"name": "Cálculo I", "type": "numerical"},
        headers=auth_headers,
    )
    assert response.status_code == 201, response.text
    return response.json()["id"]


def _crear(
    client,
    headers,
    subject_id,
    due_date,
    title="Taller 3",
    difficulty="high",
):
    return client.post(
        "/api/tasks",
        json={
            "title": title,
            "subject_id": subject_id,
            "due_date": due_date,
            "difficulty": difficulty,
        },
        headers=headers,
    )


def _titulos(response):
    return [task["title"] for task in response.json()]


def test_crear_tarea_devuelve_dias_y_asignatura(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(3), "Taller 3", "high")

    assert response.status_code == 201
    data = response.json()
    assert isinstance(data["id"], int)
    assert data["title"] == "Taller 3"
    assert data["due_date"] == fecha(3)
    assert data["difficulty"] == "high"
    assert data["days_left"] == 3
    assert data["is_overdue"] is False
    assert data["subject"] == {
        "id": subject_id,
        "name": "Cálculo I",
        "type": "numerical",
    }


@pytest.mark.parametrize("campo", ["title", "subject_id", "due_date", "difficulty"])
def test_rechaza_campos_obligatorios(
    client, auth_headers, subject_id, fecha, campo
):
    payload = {
        "title": "Taller 3",
        "subject_id": subject_id,
        "due_date": fecha(3),
        "difficulty": "high",
    }
    payload.pop(campo)

    response = client.post("/api/tasks", json=payload, headers=auth_headers)

    assert response.status_code == 422
    assert response.json()["detail"] == "Completa todos los campos obligatorios."


def test_rechaza_titulo_vacio(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(3), "   ")

    assert response.status_code == 422
    assert response.json()["detail"] == "El título de la tarea es obligatorio."


def test_rechaza_titulo_demasiado_largo(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(3), "x" * 121)

    assert response.status_code == 422
    assert response.json()["detail"] == (
        "El título no puede superar los 120 caracteres."
    )


def test_rechaza_fecha_con_formato_invalido(client, auth_headers, subject_id):
    response = _crear(client, auth_headers, subject_id, "05/12/2026")

    assert response.status_code == 422
    assert isinstance(response.json()["detail"], str)


def test_rechaza_dificultad_invalida(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(3), "Taller 3", "urgente")

    assert response.status_code == 422
    assert isinstance(response.json()["detail"], str)


def test_rechaza_asignatura_inexistente(client, auth_headers, fecha):
    response = _crear(client, auth_headers, 9999, fecha(3))

    assert response.status_code == 404
    assert response.json()["detail"] == "La asignatura no existe."


def test_rechaza_asignatura_de_otro_usuario(client, register_user, fecha):
    ana = register_user(email="ana@uni.edu")
    luis = register_user(email="luis@uni.edu")
    subject = client.post(
        "/api/subjects",
        json={"name": "Cálculo I", "type": "numerical"},
        headers=ana["headers"],
    ).json()

    response = _crear(client, luis["headers"], subject["id"], fecha(3))

    assert response.status_code == 404
    assert response.json()["detail"] == "La asignatura no existe."


def test_prioridad_ordena_por_fecha_y_luego_dificultad(
    client, auth_headers, subject_id, fecha
):
    # Se crean en desorden para comprobar que ordena la API.
    assert _crear(client, auth_headers, subject_id, fecha(3), "C", "medium").status_code == 201
    assert _crear(client, auth_headers, subject_id, fecha(1), "B", "low").status_code == 201
    assert _crear(client, auth_headers, subject_id, fecha(1), "A", "high").status_code == 201

    response = client.get("/api/tasks/prioritized", headers=auth_headers)

    assert response.status_code == 200
    assert _titulos(response) == ["A", "B", "C"]


def test_prioridad_desempata_por_dificultad(client, auth_headers, subject_id, fecha):
    for title, difficulty in [
        ("Tarea baja", "low"),
        ("Tarea alta", "high"),
        ("Tarea media", "medium"),
    ]:
        assert _crear(
            client, auth_headers, subject_id, fecha(2), title, difficulty
        ).status_code == 201

    response = client.get("/api/tasks/prioritized", headers=auth_headers)

    assert _titulos(response) == ["Tarea alta", "Tarea media", "Tarea baja"]


def test_marca_tarea_vencida(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(-2))

    assert response.status_code == 201
    data = response.json()
    assert data["days_left"] == -2
    assert data["is_overdue"] is True


def test_tarea_que_vence_hoy_no_esta_vencida(client, auth_headers, subject_id, fecha):
    response = _crear(client, auth_headers, subject_id, fecha(0))

    assert response.status_code == 201
    data = response.json()
    assert data["days_left"] == 0
    assert data["is_overdue"] is False


def test_prioridad_filtra_por_asignatura(client, auth_headers, subject_id, fecha):
    otra = client.post(
        "/api/subjects",
        json={"name": "Historia", "type": "theoretical"},
        headers=auth_headers,
    ).json()
    assert _crear(client, auth_headers, subject_id, fecha(1), "De cálculo").status_code == 201
    assert _crear(client, auth_headers, otra["id"], fecha(2), "De historia").status_code == 201

    response = client.get(
        f"/api/tasks/prioritized?subject_id={subject_id}", headers=auth_headers
    )

    assert response.status_code == 200
    assert _titulos(response) == ["De cálculo"]
    assert all(task["subject"]["id"] == subject_id for task in response.json())


def test_aislamiento_entre_usuarios(client, register_user, fecha):
    ana = register_user(email="ana@uni.edu")
    luis = register_user(email="luis@uni.edu")
    subject = client.post(
        "/api/subjects",
        json={"name": "Cálculo I", "type": "numerical"},
        headers=ana["headers"],
    ).json()
    assert _crear(client, ana["headers"], subject["id"], fecha(1)).status_code == 201

    response = client.get("/api/tasks/prioritized", headers=luis["headers"])

    assert response.status_code == 200
    assert response.json() == []


def test_requiere_autenticacion(client, fecha):
    assert client.get("/api/tasks/prioritized").status_code == 401
    response = client.post(
        "/api/tasks",
        json={
            "title": "Taller 3",
            "subject_id": 1,
            "due_date": fecha(3),
            "difficulty": "high",
        },
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Sesión no válida o expirada."

def test_detalle_de_tarea(client, auth_headers, subject_id, fecha):
    creada = _crear(client, auth_headers, subject_id, fecha(3)).json()

    response = client.get(f"/api/tasks/{creada['id']}", headers=auth_headers)

    assert response.status_code == 200
    assert response.json()["title"] == "Taller 3"
    assert response.json()["subject"]["id"] == subject_id


def test_detalle_de_tarea_ajena_da_404(client, register_user, fecha):
    ana = register_user(email="ana@uni.edu")
    luis = register_user(email="luis@uni.edu")
    subject = client.post(
        "/api/subjects",
        json={"name": "Cálculo I", "type": "numerical"},
        headers=ana["headers"],
    ).json()
    tarea = _crear(client, ana["headers"], subject["id"], fecha(3)).json()

    response = client.get(f"/api/tasks/{tarea['id']}", headers=luis["headers"])

    assert response.status_code == 404
    assert response.json()["detail"] == "La tarea no existe."
