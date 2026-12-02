"""Pruebas de las utilidades de seguridad (siempre se ejecutan, sin API)."""

import jwt

from security import (
    ALGORITHM,
    SECRET_KEY,
    create_access_token,
    hash_password,
    verify_password,
)


def test_hash_no_guarda_la_contrasena_en_claro():
    password = "demo1234"

    password_hash = hash_password(password)

    assert password != password_hash
    assert verify_password(password, password_hash)
    assert not verify_password("otra-clave", password_hash)


def test_hash_es_distinto_en_cada_llamada():
    assert hash_password("demo1234") != hash_password("demo1234")


def test_verify_password_tolera_hash_corrupto():
    assert verify_password("demo1234", "no-es-un-hash") is False


def test_token_incluye_el_id_del_usuario():
    token = create_access_token(42)

    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

    assert payload["sub"] == "42"
    assert "exp" in payload
