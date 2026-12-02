from datetime import date, datetime, time, timezone
from enum import Enum
from typing import Optional

from sqlalchemy import UniqueConstraint
from sqlmodel import Field, SQLModel


class Difficulty(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class SubjectType(str, Enum):
    theoretical = "theoretical"
    practical = "practical"
    numerical = "numerical"


class BlockType(str, Enum):
    lesson = "class"
    work = "work"
    other = "other"


def current_time() -> datetime:
    return datetime.now(timezone.utc)


class User(SQLModel, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True, max_length=255)
    password_hash: str
    created_at: datetime = Field(default_factory=current_time)


class Subject(SQLModel, table=True):
    __tablename__ = "subjects"
    __table_args__ = (UniqueConstraint("user_id", "name"),)

    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(max_length=80)
    type: SubjectType
    user_id: int = Field(foreign_key="users.id", index=True)
    created_at: datetime = Field(default_factory=current_time)


class Task(SQLModel, table=True):
    __tablename__ = "tasks"

    id: Optional[int] = Field(default=None, primary_key=True)
    title: str = Field(max_length=120)
    due_date: date
    difficulty: Difficulty
    subject_id: int = Field(foreign_key="subjects.id", index=True)
    user_id: int = Field(foreign_key="users.id", index=True)
    created_at: datetime = Field(default_factory=current_time)


class ScheduleBlock(SQLModel, table=True):
    __tablename__ = "schedule_blocks"

    id: Optional[int] = Field(default=None, primary_key=True)
    day: int = Field(index=True)
    start_time: time
    end_time: time
    type: BlockType
    title: str = Field(max_length=120)
    location: Optional[str] = Field(default=None, max_length=120)
    user_id: int = Field(foreign_key="users.id", index=True)
    created_at: datetime = Field(default_factory=current_time)
