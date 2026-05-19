from sqlalchemy import Column, DateTime, Integer, String, func
from sqlalchemy.orm import relationship

from ..database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # A user can own many chats and notes, and can receive shared notes.
    chats = relationship("Chat", back_populates="user", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="owner", cascade="all, delete-orphan")
    shared_notes = relationship(
        "SharedNote",
        back_populates="shared_user",
        cascade="all, delete-orphan",
        foreign_keys="SharedNote.shared_with_user_id",
    )
