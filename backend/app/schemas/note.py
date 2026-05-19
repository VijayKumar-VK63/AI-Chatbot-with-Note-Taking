from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from .shared_note import PermissionEnum


class NoteBase(BaseModel):
    title: str
    content: str


class NoteCreate(NoteBase):
    owner_id: int


class NoteUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1)
    content: Optional[str] = Field(default=None, min_length=1)


class NoteResponse(NoteBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime


class NoteListResponse(BaseModel):
    notes: list[NoteResponse]


class NoteDetailResponse(NoteResponse):
    owner_email: EmailStr
    permission: PermissionEnum
    is_owner: bool


class NoteQuestionRequest(BaseModel):
    question: str = Field(min_length=1)
