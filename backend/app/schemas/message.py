from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MessageBase(BaseModel):
    role: str
    content: str


class MessageCreate(BaseModel):
    content: str


class MessageResponse(MessageBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chat_id: int
    created_at: datetime


class ChatResponse(BaseModel):
    chat_id: int
    messages: list[MessageResponse]


class ChatMessageExchange(BaseModel):
    user_message: str
    assistant_message: str
