from enum import Enum

from sqlalchemy import Column, Enum as SQLEnum, ForeignKey, Integer
from sqlalchemy.orm import relationship

from ..database import Base


class PermissionEnum(str, Enum):
    VIEW = "view"
    EDIT = "edit"


class SharedNote(Base):
    __tablename__ = "shared_notes"

    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    shared_with_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    permission = Column(
        SQLEnum(PermissionEnum, name="permission_enum"),
        default=PermissionEnum.VIEW,
        nullable=False,
    )
    # A share connects a note to a user with a permission level.
    note = relationship("Note", back_populates="shared_with")
    shared_user = relationship(
        "User",
        back_populates="shared_notes",
        foreign_keys=[shared_with_user_id],
    )
