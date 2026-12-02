import unicodedata
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session

from database import get_session
from models import Subject, User
from schemas import SubjectCreate, SubjectOut
from security import get_current_user

router = APIRouter(prefix="/api/subjects", tags=["subjects"])

DUPLICATE_MESSAGE = "Ya tienes una asignatura con ese nombre."


def _name_key(name: str) -> str:
    """Clave de comparación: sin acentos ni mayúsculas."""
    decomposed = unicodedata.normalize("NFKD", name)
    return "".join(char for char in decomposed if not unicodedata.combining(char)).casefold()


def _to_out(subject: Subject) -> SubjectOut:
    return SubjectOut.model_validate(subject, from_attributes=True)


def _name_taken(session: Session, user_id: int, name: str) -> bool:
    statement = select(Subject.name).where(Subject.user_id == user_id)
    wanted = _name_key(name)
    return any(_name_key(existing) == wanted for existing in session.execute(statement).scalars())


@router.get("", response_model=list[SubjectOut])
def list_subjects(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> list[SubjectOut]:
    statement = select(Subject).where(Subject.user_id == current_user.id)
    subjects = session.execute(statement).scalars().all()
    ordered = sorted(subjects, key=lambda subject: _name_key(subject.name))
    return [_to_out(subject) for subject in ordered]


@router.post("", response_model=SubjectOut, status_code=status.HTTP_201_CREATED)
def create_subject(
    payload: SubjectCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
) -> SubjectOut:
    if _name_taken(session, current_user.id, payload.name):
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICATE_MESSAGE)

    # models.Subject usa un default naive que sqlmodel 0.0.50 rechaza;
    # se fija aquí la marca de tiempo con zona horaria.
    subject = Subject(
        name=payload.name,
        type=payload.type,
        user_id=current_user.id,
        created_at=datetime.now(timezone.utc),
    )
    session.add(subject)

    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, DUPLICATE_MESSAGE) from None

    session.refresh(subject)
    return _to_out(subject)
