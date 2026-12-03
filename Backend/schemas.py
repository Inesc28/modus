import re
from datetime import date, datetime, time

from pydantic import BaseModel, Field, field_serializer, field_validator, model_validator

from models import BlockType, Difficulty, SubjectType

EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class UserOut(BaseModel):
    id: int
    email: str
    created_at: datetime


class UserRegister(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        normalized = value.strip().lower()
        if not EMAIL_PATTERN.match(normalized):
            raise ValueError("El correo no es válido.")
        return normalized

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("La contraseña es demasiado larga.")
        return value


class UserLogin(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class SubjectCreate(BaseModel):
    name: str
    type: SubjectType

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        normalized = " ".join(value.split())
        if not 2 <= len(normalized) <= 80:
            raise ValueError("El nombre debe tener entre 2 y 80 caracteres.")
        return normalized


class SubjectOut(BaseModel):
    id: int
    name: str
    type: SubjectType
    created_at: datetime


class TaskCreate(BaseModel):
    title: str
    subject_id: int
    due_date: date
    difficulty: Difficulty

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        normalized = " ".join(value.split())
        if not normalized:
            raise ValueError("El título de la tarea es obligatorio.")
        if len(normalized) > 120:
            raise ValueError("El título no puede superar los 120 caracteres.")
        return normalized


class SubjectSummary(BaseModel):
    id: int
    name: str
    type: SubjectType


class TaskOut(BaseModel):
    id: int
    title: str
    due_date: date
    difficulty: Difficulty
    days_left: int
    is_overdue: bool
    subject: SubjectSummary


class ScheduleBlockBase(BaseModel):
    day: int = Field(ge=0, le=6)
    start_time: time
    end_time: time
    type: BlockType
    title: str
    location: str | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        normalized = " ".join(value.split())
        if not normalized:
            raise ValueError("El nombre del bloque es obligatorio.")
        if len(normalized) > 120:
            raise ValueError("El nombre no puede superar los 120 caracteres.")
        return normalized

    @field_validator("location")
    @classmethod
    def validate_location(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = " ".join(value.split())
        if len(normalized) > 120:
            raise ValueError("El lugar no puede superar los 120 caracteres.")
        return normalized or None

    @model_validator(mode="after")
    def validate_range(self):
        if self.end_time <= self.start_time:
            raise ValueError("La hora de fin debe ser posterior a la hora de inicio.")
        return self


class ScheduleBlockCreate(ScheduleBlockBase):
    pass


class ScheduleBlockUpdate(ScheduleBlockBase):
    pass


class ScheduleBlockOut(ScheduleBlockBase):
    id: int

    @field_serializer("start_time", "end_time")
    def serialize_time(self, value: time) -> str:
        return value.strftime("%H:%M")


class ScheduleSummary(BaseModel):
    free_hours: float
    busy_hours: float
    class_hours: float
    work_hours: float
    other_hours: float
    window_start: str
    window_end: str
