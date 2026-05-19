from enum import Enum

from pydantic import BaseModel, ConfigDict, EmailStr


class PermissionEnum(str, Enum):
    VIEW = "view"
    EDIT = "edit"


class SharedNoteBase(BaseModel):
    note_id: int
    shared_with_user_id: int
    permission: PermissionEnum


class SharedNoteCreate(SharedNoteBase):
    pass


class SharedNoteResponse(SharedNoteBase):
    model_config = ConfigDict(from_attributes=True)

    id: int


class ShareNoteRequest(BaseModel):
    email: EmailStr
    permission: PermissionEnum


class SharedNoteItemResponse(BaseModel):
    note_id: int
    title: str
    content: str
    owner_email: EmailStr
    permission: PermissionEnum
