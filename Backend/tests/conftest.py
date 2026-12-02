"""Configuración compartida de las pruebas de Modus.

Las pruebas usan un SQLite en memoria y sustituyen la dependencia
``get_session`` para no tocar ``mvp.db``. Mientras la API siga en Fase 0
(los routers responden 501), los módulos marcados con ``contrato`` se omiten
con un motivo explícito; al integrar las ramas S1, S2 y S3 se ejecutan solos.
"""

import sys
from contextlib import asynccontextmanager, contextmanager
from datetime import date, timedelta
from functools import lru_cache
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.pool import StaticPool
from sqlmodel import Session, SQLModel, create_engine

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from database import get_session  # noqa: E402
from main import app as fastapi_app  # noqa: E402

CONTRACT_SKIP_REASON = (
    "Endpoints en Fase 0 (501); se ejecutan al integrar S1, S2 y S3."
)


def pytest_configure(config: pytest.Config) -> None:
    config.addinivalue_line(
        "markers",
        "contrato: prueba que valida docs/api-contract.md y requiere la API implementada.",
    )


@asynccontextmanager
async def _sin_lifespan(app):
    """Evita que las pruebas creen ``mvp.db`` en el directorio del backend."""
    yield


def _nuevo_engine():
    return create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )


@contextmanager
def _api_con(engine):
    """Sustituye ``get_session`` y el lifespan mientras dure el contexto."""

    def override_get_session():
        with Session(engine) as session:
            yield session

    lifespan_original = fastapi_app.router.lifespan_context
    fastapi_app.dependency_overrides[get_session] = override_get_session
    fastapi_app.router.lifespan_context = _sin_lifespan
    try:
        yield
    finally:
        fastapi_app.router.lifespan_context = lifespan_original
        fastapi_app.dependency_overrides.clear()


@lru_cache(maxsize=1)
def api_pendiente() -> bool:
    """Detecta si la API todavía está en Fase 0 (routers con 501)."""
    engine = _nuevo_engine()
    SQLModel.metadata.create_all(engine)
    try:
        with _api_con(engine), TestClient(fastapi_app) as client:
            respuesta = client.post(
                "/api/auth/register",
                json={"email": "probe@modus.edu", "password": "probe1234"},
            )
    finally:
        engine.dispose()
    return respuesta.status_code == 501


def pytest_collection_modifyitems(config: pytest.Config, items) -> None:
    if not api_pendiente():
        return
    skip = pytest.mark.skip(reason=CONTRACT_SKIP_REASON)
    for item in items:
        if "contrato" in item.keywords:
            item.add_marker(skip)


@pytest.fixture()
def db_engine():
    engine = _nuevo_engine()
    SQLModel.metadata.create_all(engine)
    yield engine
    SQLModel.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture()
def db_session(db_engine):
    with Session(db_engine) as session:
        yield session


@pytest.fixture()
def client(db_engine):
    with _api_con(db_engine), TestClient(fastapi_app) as test_client:
        yield test_client


@pytest.fixture()
def register_user(client):
    """Registra un usuario vía contrato y devuelve token y cabeceras."""

    def _register(email: str = "ana@uni.edu", password: str = "12345678"):
        response = client.post(
            "/api/auth/register", json={"email": email, "password": password}
        )
        assert response.status_code == 201, response.text
        payload = response.json()
        token = payload["access_token"]
        return {
            "email": email,
            "password": password,
            "token": token,
            "user": payload["user"],
            "headers": {"Authorization": f"Bearer {token}"},
        }

    return _register


@pytest.fixture()
def auth_headers(register_user):
    return register_user()["headers"]


@pytest.fixture()
def fecha():
    """Fechas relativas a hoy para no depender de la fecha de ejecución."""

    def _fecha(dias: int) -> str:
        return (date.today() + timedelta(days=dias)).isoformat()

    return _fecha
