"""Pruebas del seed de datos demo (siempre se ejecutan, sin API)."""

from datetime import UTC, date, datetime

from sqlmodel import select

from models import BlockType, Difficulty, ScheduleBlock, Subject, SubjectType, Task, User
from security import hash_password, verify_password
from seed import DEMO_EMAIL, DEMO_PASSWORD, seed_session


def _contar(session, model) -> int:
    return len(session.exec(select(model)).all())


def test_seed_crea_datos_demo(db_session):
    resumen = seed_session(db_session)

    assert resumen == {
        "user_created": True,
        "subjects_created": 3,
        "tasks_created": 6,
        "blocks_created": 4,
    }

    user = db_session.exec(select(User).where(User.email == DEMO_EMAIL)).one()
    assert verify_password(DEMO_PASSWORD, user.password_hash)

    subjects = db_session.exec(select(Subject).where(Subject.user_id == user.id)).all()
    assert len(subjects) == 3
    assert {subject.type for subject in subjects} == {
        SubjectType.numerical,
        SubjectType.practical,
        SubjectType.theoretical,
    }

    tasks = db_session.exec(select(Task).where(Task.user_id == user.id)).all()
    assert len(tasks) == 6
    assert {task.difficulty for task in tasks} == {
        Difficulty.low,
        Difficulty.medium,
        Difficulty.high,
    }
    assert all(task.subject_id in {subject.id for subject in subjects} for task in tasks)

    blocks = db_session.exec(
        select(ScheduleBlock).where(ScheduleBlock.user_id == user.id)
    ).all()
    assert len(blocks) == 4
    assert {block.type for block in blocks} == {BlockType.lesson, BlockType.work}

    hoy = date.today()
    assert any(task.due_date < hoy for task in tasks)
    assert any(task.due_date == hoy for task in tasks)
    assert any(task.due_date > hoy for task in tasks)


def test_seed_es_idempotente(db_session):
    seed_session(db_session)

    segundo = seed_session(db_session)

    assert segundo == {
        "user_created": False,
        "subjects_created": 0,
        "tasks_created": 0,
        "blocks_created": 0,
    }
    assert _contar(db_session, User) == 1
    assert _contar(db_session, Subject) == 3
    assert _contar(db_session, Task) == 6
    assert _contar(db_session, ScheduleBlock) == 4


def test_seed_restaura_la_contrasena_demo(db_session):
    user = User(
        email=DEMO_EMAIL,
        password_hash=hash_password("otra-clave"),
        created_at=datetime.now(UTC),
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    resumen = seed_session(db_session)

    assert resumen["user_created"] is False
    db_session.refresh(user)
    assert verify_password(DEMO_PASSWORD, user.password_hash)
