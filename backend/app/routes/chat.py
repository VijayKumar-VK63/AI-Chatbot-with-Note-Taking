from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth.utils import get_current_user
from ..database import get_db
from ..models import Chat, Message, Note, User
from ..schemas.message import ChatMessageExchange, ChatResponse, MessageCreate, MessageResponse
from ..schemas.note import NoteResponse
from ..services.chat_service import generate_note_from_conversation, get_gemini_reply

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/create", status_code=status.HTTP_201_CREATED)
def create_chat(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chat = Chat(user_id=current_user.id, finalized=False)
    db.add(chat)
    db.commit()
    db.refresh(chat)

    return {"chat_id": chat.id, "message": "Chat created successfully"}


@router.post("/{chat_id}/message", response_model=ChatMessageExchange)
def send_message(
    chat_id: int,
    payload: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    content = payload.content.strip()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message content cannot be empty",
        )

    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    if chat.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this chat",
        )

    user_message = Message(chat_id=chat.id, role="user", content=content)
    db.add(user_message)
    db.commit()

    messages = (
        db.query(Message)
        .filter(Message.chat_id == chat.id)
        .order_by(Message.created_at.asc())
        .all()
    )

    history = []
    for message in messages:
        role = "model" if message.role == "assistant" else "user"
        history.append({"role": role, "parts": [message.content]})

    assistant_reply = get_gemini_reply(history)

    assistant_message = Message(
        chat_id=chat.id,
        role="assistant",
        content=assistant_reply,
    )
    db.add(assistant_message)
    db.commit()

    return {
        "user_message": content,
        "assistant_message": assistant_reply,
    }


@router.get("/{chat_id}", response_model=ChatResponse)
def get_chat_history(
    chat_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    if chat.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this chat",
        )

    messages = (
        db.query(Message)
        .filter(Message.chat_id == chat.id)
        .order_by(Message.created_at.asc())
        .all()
    )

    return {
        "chat_id": chat.id,
        "messages": [MessageResponse.model_validate(message) for message in messages],
    }


@router.post("/{chat_id}/finalize", response_model=NoteResponse)
def finalize_chat(
    chat_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    chat = db.query(Chat).filter(Chat.id == chat_id).first()
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found",
        )
    if chat.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this chat",
        )
    if chat.finalized:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Chat is already finalized",
        )

    messages = (
        db.query(Message)
        .filter(Message.chat_id == chat.id)
        .order_by(Message.created_at.asc())
        .all()
    )
    if not messages:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot finalize an empty chat",
        )

    conversation_lines = []
    for message in messages:
        speaker = "Assistant" if message.role == "assistant" else "User"
        conversation_lines.append(f"{speaker}: {message.content}")
    conversation_text = "\n".join(conversation_lines)

    note_data = generate_note_from_conversation(conversation_text)
    key_points = note_data["key_points"]
    key_points_block = "\n".join([f"- {point}" for point in key_points])
    content = f"Summary:\n{note_data['summary']}\n\nKey Points:\n{key_points_block}"

    note = Note(
        owner_id=current_user.id,
        title=note_data["title"],
        content=content,
    )
    db.add(note)
    chat.finalized = True
    db.commit()
    db.refresh(note)

    return note
