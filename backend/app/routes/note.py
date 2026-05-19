from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth.utils import get_current_user
from ..database import get_db
from ..models import Note, PermissionEnum, SharedNote, User
from ..schemas.note import (
    NoteDetailResponse,
    NoteListResponse,
    NoteQuestionRequest,
    NoteResponse,
    NoteUpdate,
)
from ..schemas.shared_note import ShareNoteRequest, SharedNoteItemResponse
from ..services.chat_service import answer_question_from_note

router = APIRouter(prefix="/notes", tags=["notes"])


@router.get("/", response_model=NoteListResponse)
def list_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    notes = (
        db.query(Note)
        .filter(Note.owner_id == current_user.id)
        .order_by(Note.created_at.desc())
        .all()
    )

    return {
        "notes": [NoteResponse.model_validate(note) for note in notes],
    }


@router.put("/{note_id}", response_model=NoteResponse)
def update_note(
    note_id: int,
    payload: NoteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )
    if note.owner_id != current_user.id:
        shared_entry = (
            db.query(SharedNote)
            .filter(
                SharedNote.note_id == note.id,
                SharedNote.shared_with_user_id == current_user.id,
            )
            .first()
        )
        if not shared_entry:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this note",
            )
        if shared_entry.permission != PermissionEnum.EDIT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You only have view access to this note",
            )

    if payload.title is None and payload.content is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No updates provided",
        )

    if payload.title is not None:
        note.title = payload.title
    if payload.content is not None:
        note.content = payload.content

    db.commit()
    db.refresh(note)

    return note


@router.post("/{note_id}/share", status_code=status.HTTP_201_CREATED)
def share_note(
    note_id: int,
    payload: ShareNoteRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )
    if note.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to share this note",
        )

    target_user = db.query(User).filter(User.email == payload.email).first()
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    if target_user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot share a note with yourself",
        )

    existing_share = (
        db.query(SharedNote)
        .filter(
            SharedNote.note_id == note.id,
            SharedNote.shared_with_user_id == target_user.id,
        )
        .first()
    )
    if existing_share:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This note is already shared with that user",
        )

    shared_note = SharedNote(
        note_id=note.id,
        shared_with_user_id=target_user.id,
        permission=payload.permission,
    )
    db.add(shared_note)
    db.commit()

    return {"message": "Note shared successfully"}


@router.post("/{note_id}/ask")
def ask_about_note(
    note_id: int,
    payload: NoteQuestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = payload.question.strip()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty",
        )

    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )

    if note.owner_id != current_user.id:
        shared_entry = (
            db.query(SharedNote)
            .filter(
                SharedNote.note_id == note.id,
                SharedNote.shared_with_user_id == current_user.id,
            )
            .first()
        )
        if not shared_entry:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this note",
            )

    answer = answer_question_from_note(note.content, question)
    return {"answer": answer}


@router.get("/shared-with-me", response_model=list[SharedNoteItemResponse])
def get_shared_notes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    shared_entries = (
        db.query(SharedNote)
        .filter(SharedNote.shared_with_user_id == current_user.id)
        .all()
    )

    shared_notes = []
    for entry in shared_entries:
        note = db.query(Note).filter(Note.id == entry.note_id).first()
        if not note:
            continue
        owner = db.query(User).filter(User.id == note.owner_id).first()
        shared_notes.append(
            {
                "note_id": note.id,
                "title": note.title,
                "content": note.content,
                "owner_email": owner.email if owner else "",
                "permission": entry.permission,
            }
        )

    return shared_notes


@router.get("/{note_id}", response_model=NoteDetailResponse)
def get_note(
    note_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Note not found",
        )
    if note.owner_id == current_user.id:
        return {
            **NoteResponse.model_validate(note).model_dump(),
            "owner_email": current_user.email,
            "permission": PermissionEnum.EDIT,
            "is_owner": True,
        }

    shared_entry = (
        db.query(SharedNote)
        .filter(
            SharedNote.note_id == note.id,
            SharedNote.shared_with_user_id == current_user.id,
        )
        .first()
    )
    if not shared_entry:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this note",
        )

    owner = db.query(User).filter(User.id == note.owner_id).first()

    return {
        **NoteResponse.model_validate(note).model_dump(),
        "owner_email": owner.email if owner else "",
        "permission": shared_entry.permission,
        "is_owner": False,
    }
