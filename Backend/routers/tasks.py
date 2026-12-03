from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import case
from sqlmodel import Session, select

from database import get_session
from models import Difficulty, Subject, Task, User
from schemas import SubjectSummary, TaskCreate, TaskOut
from security import get_current_user

router = APIRouter(prefix="/api/tasks", tags=["tasks"])

# Desempate de prioridad cuando dos tareas vencen el mismo día.
DIFFICULTY_ORDER = case(
    (Task.difficulty == Difficulty.high, 0),
    (Task.difficulty == Difficulty.medium, 1),
    else_=2,
)


def get_owned_subject(session: Session, subject_id: int, user_id: int) -> Subject:
    subject = session.get(Subject, subject_id)
    if subject is None or subject.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="La asignatura no existe.",
        )
    return subject


def to_task_out(task: Task, subject: Subject) -> TaskOut:
    days_left = (task.due_date - date.today()).days

    return TaskOut(
        id=task.id,
        title=task.title,
        due_date=task.due_date,
        difficulty=task.difficulty,
        days_left=days_left,
        is_overdue=days_left < 0,
        subject=SubjectSummary(id=subject.id, name=subject.name, type=subject.type),
    )


@router.post("", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    payload: TaskCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> TaskOut:
    subject = get_owned_subject(session, payload.subject_id, current_user.id)

    task = Task(
        title=payload.title,
        due_date=payload.due_date,
        difficulty=payload.difficulty,
        subject_id=subject.id,
        user_id=current_user.id,
    )
    session.add(task)
    session.commit()
    session.refresh(task)

    return to_task_out(task, subject)


@router.get("/prioritized", response_model=list[TaskOut])
def list_prioritized_tasks(
    subject_id: int | None = None,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[TaskOut]:
    if subject_id is not None:
        get_owned_subject(session, subject_id, current_user.id)

    statement = select(Task, Subject).join(Subject, Task.subject_id == Subject.id)

    if subject_id is not None:
        statement = statement.where(Task.subject_id == subject_id)

    statement = statement.where(Task.user_id == current_user.id).order_by(
        Task.due_date.asc(),
        DIFFICULTY_ORDER.asc(),
        Task.id.asc(),
    )

    rows = session.exec(statement).all()
    return [to_task_out(task, subject) for task, subject in rows]


@router.get("/{task_id}", response_model=TaskOut)
def get_task(
    task_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> TaskOut:
    statement = (
        select(Task, Subject)
        .join(Subject, Task.subject_id == Subject.id)
        .where(Task.id == task_id, Task.user_id == current_user.id)
    )
    row = session.exec(statement).first()

    if row is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "La tarea no existe.")

    task, subject = row
    return to_task_out(task, subject)
