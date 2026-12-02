"""Datos de demostración para Modus.

El seed es idempotente: se puede ejecutar varias veces y siempre deja el mismo
estado (usuario demo, 3 asignaturas y 6 tareas). Se usa ``python seed.py`` desde
la carpeta ``Backend``.
"""

from datetime import date, time, timedelta

from sqlmodel import Session, select

from database import create_db_and_tables, engine
from models import BlockType, Difficulty, ScheduleBlock, Subject, SubjectType, Task, User
from security import hash_password, verify_password

DEMO_EMAIL = "demo@modus.edu"
DEMO_PASSWORD = "demo1234"

DEMO_SUBJECTS = (
    {"name": "Cálculo I", "type": SubjectType.numerical},
    {"name": "Programación Web", "type": SubjectType.practical},
    {"name": "Historia de la Cultura", "type": SubjectType.theoretical},
)

DEMO_TASKS = (
    {
        "title": "Taller 3 de límites",
        "subject": "Cálculo I",
        "days": -3,
        "difficulty": Difficulty.high,
    },
    {
        "title": "Quiz de derivadas",
        "subject": "Cálculo I",
        "days": 0,
        "difficulty": Difficulty.medium,
    },
    {
        "title": "Proyecto final del sitio web",
        "subject": "Programación Web",
        "days": 5,
        "difficulty": Difficulty.high,
    },
    {
        "title": "Práctica 4: formularios accesibles",
        "subject": "Programación Web",
        "days": 7,
        "difficulty": Difficulty.low,
    },
    {
        "title": "Lectura del capítulo 4",
        "subject": "Historia de la Cultura",
        "days": 2,
        "difficulty": Difficulty.low,
    },
    {
        "title": "Ensayo sobre la Ilustración",
        "subject": "Historia de la Cultura",
        "days": 10,
        "difficulty": Difficulty.medium,
    },
)

DEMO_SCHEDULE = (
    {
        "title": "Cálculo I",
        "day": 0,
        "start_time": time(8, 0),
        "end_time": time(10, 0),
        "type": BlockType.lesson,
        "location": "Aula B-204",
    },
    {
        "title": "Programación Web",
        "day": 1,
        "start_time": time(14, 0),
        "end_time": time(17, 0),
        "type": BlockType.lesson,
        "location": "Laboratorio 3",
    },
    {
        "title": "Pasantía Dev Web",
        "day": 2,
        "start_time": time(9, 0),
        "end_time": time(13, 0),
        "type": BlockType.work,
        "location": "Remoto",
    },
    {
        "title": "Historia de la Cultura",
        "day": 3,
        "start_time": time(10, 0),
        "end_time": time(12, 0),
        "type": BlockType.lesson,
        "location": "Aula A-101",
    },
)


def _get_or_create_user(session: Session) -> tuple[User, bool]:
    user = session.exec(select(User).where(User.email == DEMO_EMAIL)).first()
    if user is not None:
        # Garantiza que las credenciales demo siempre funcionen.
        if not verify_password(DEMO_PASSWORD, user.password_hash):
            user.password_hash = hash_password(DEMO_PASSWORD)
            session.add(user)
            session.commit()
            session.refresh(user)
        return user, False

    user = User(
        email=DEMO_EMAIL,
        password_hash=hash_password(DEMO_PASSWORD),
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user, True


def seed_session(session: Session) -> dict:
    """Siembra los datos demo y devuelve cuántos registros creó."""
    user, user_created = _get_or_create_user(session)

    subjects: dict[str, Subject] = {}
    subjects_created = 0
    for data in DEMO_SUBJECTS:
        subject = session.exec(
            select(Subject).where(
                Subject.user_id == user.id, Subject.name == data["name"]
            )
        ).first()
        if subject is None:
            subject = Subject(
                name=data["name"],
                type=data["type"],
                user_id=user.id,
            )
            session.add(subject)
            session.commit()
            session.refresh(subject)
            subjects_created += 1
        subjects[subject.name] = subject

    today = date.today()
    tasks_created = 0
    for data in DEMO_TASKS:
        task = session.exec(
            select(Task).where(Task.user_id == user.id, Task.title == data["title"])
        ).first()
        if task is not None:
            continue
        subject = subjects[data["subject"]]
        session.add(
            Task(
                title=data["title"],
                due_date=today + timedelta(days=data["days"]),
                difficulty=data["difficulty"],
                subject_id=subject.id,
                user_id=user.id,
            )
        )
        session.commit()
        tasks_created += 1

    blocks_created = 0
    for data in DEMO_SCHEDULE:
        existing = session.exec(
            select(ScheduleBlock).where(
                ScheduleBlock.user_id == user.id,
                ScheduleBlock.title == data["title"],
                ScheduleBlock.day == data["day"],
                ScheduleBlock.start_time == data["start_time"],
            )
        ).first()
        if existing is not None:
            continue

        session.add(
            ScheduleBlock(
                user_id=user.id,
                title=data["title"],
                day=data["day"],
                start_time=data["start_time"],
                end_time=data["end_time"],
                type=data["type"],
                location=data["location"],
            )
        )
        session.commit()
        blocks_created += 1

    return {
        "user_created": user_created,
        "subjects_created": subjects_created,
        "tasks_created": tasks_created,
        "blocks_created": blocks_created,
    }


def main() -> None:
    create_db_and_tables()
    with Session(engine) as session:
        summary = seed_session(session)
    print(f"Usuario demo: {DEMO_EMAIL} / {DEMO_PASSWORD}")
    print(f"Asignaturas creadas: {summary['subjects_created']}")
    print(f"Tareas creadas: {summary['tasks_created']}")
    print(f"Bloques de horario creados: {summary['blocks_created']}")


if __name__ == "__main__":
    main()
