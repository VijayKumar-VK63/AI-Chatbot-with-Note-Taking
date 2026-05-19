from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ChatBase(BaseModel):
    finalized: bool = False


class ChatCreate(ChatBase):
    user_id: int


class ChatResponse(ChatBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime
