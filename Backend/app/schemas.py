from datetime import date, time

from pydantic import BaseModel, ConfigDict, Field

from app.models import ActivityFrequency, ActivityStatus


EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"


class RegisterSchema(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: str = Field(max_length=150, pattern=EMAIL_PATTERN)
    password: str = Field(min_length=6, max_length=128)


class LoginSchema(BaseModel):
    email: str = Field(min_length=1, max_length=150)
    password: str = Field(min_length=1, max_length=128)


class ActivityCreateSchema(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None
    frequency: ActivityFrequency
    due_date: date | None = None
    due_time: time | None = None
    category: str = Field(default="Pessoal", min_length=1, max_length=50)


class ActivityUpdateSchema(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=1, max_length=150)
    description: str | None = None
    frequency: ActivityFrequency | None = None
    status: ActivityStatus | None = None
    due_date: date | None = None
    due_time: time | None = None
    category: str | None = Field(default=None, min_length=1, max_length=50)
