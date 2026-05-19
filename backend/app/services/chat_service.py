import json
import time
import warnings
from typing import Any

from fastapi import HTTPException, status

warnings.filterwarnings(
    "ignore",
    message="You are using a Python version 3.9.*",
    category=FutureWarning,
    module=r"google\..*",
)

from google import genai

from ..config import settings

MAX_MESSAGE_CHARS = 1800
MAX_CONVERSATION_CHARS = 14000


def _client():
    return genai.Client(api_key=settings.GEMINI_API_KEY)


def _trim_text(text: str, limit: int = MAX_MESSAGE_CHARS) -> str:
    cleaned = " ".join(text.split())
    if len(cleaned) <= limit:
        return cleaned
    return f"{cleaned[:limit].rstrip()}..."


def _conversation_text(history: list[dict], max_message_chars: int = MAX_MESSAGE_CHARS) -> str:
    lines = []
    for message in history:
        role = "Assistant" if message.get("role") == "model" else "User"
        parts = message.get("parts") or []
        text = " ".join(str(part).strip() for part in parts if str(part).strip())
        if text:
            lines.append(f"{role}: {_trim_text(text, max_message_chars)}")

    conversation = "\n".join(lines)
    if len(conversation) <= MAX_CONVERSATION_CHARS:
        return conversation
    return conversation[-MAX_CONVERSATION_CHARS:]


def _parse_json_response(text: str) -> dict:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`").strip()
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:].strip()
    return json.loads(cleaned)


def _raise_gemini_error(exc: Exception) -> None:
    message = str(exc)
    if "RESOURCE_EXHAUSTED" in message or "429" in message:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Gemini quota is temporarily exhausted. Please wait a minute and try again.",
        ) from exc
    if "UNAVAILABLE" in message or "503" in message:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini is temporarily unavailable. Please try again shortly.",
        ) from exc
    if "NOT_FOUND" in message or "404" in message:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Configured Gemini model is unavailable: {settings.GEMINI_MODEL}",
        ) from exc
    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail="Gemini API request failed",
    ) from exc


def _generate_content(**kwargs: Any):
    last_error = None
    for attempt in range(3):
        try:
            client = _client()
            return client.models.generate_content(**kwargs)
        except Exception as exc:
            last_error = exc
            message = str(exc)
            is_transient = any(
                marker in message
                for marker in ("getaddrinfo failed", "ConnectError", "UNAVAILABLE", "503")
            )
            if not is_transient or attempt == 2:
                break
            time.sleep(1.5 * (attempt + 1))

    _raise_gemini_error(last_error or RuntimeError("Gemini API request failed"))


def _response_text(response: Any) -> str:
    texts = []
    for candidate in getattr(response, "candidates", []) or []:
        content = getattr(candidate, "content", None)
        for part in getattr(content, "parts", []) or []:
            text = getattr(part, "text", None)
            if text:
                texts.append(text)

    if texts:
        return "\n".join(texts).strip()

    return (getattr(response, "text", "") or "").strip()


def get_gemini_reply(history: list[dict]) -> str:
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured",
        )

    try:
        prompt = (
            "You are a helpful note-taking chat assistant. "
            "Respond with clean Markdown: short paragraphs, concise bullet lists when useful, "
            "and no unnecessary preamble. Keep the answer focused and easy to turn into notes.\n\n"
            f"Conversation:\n{_conversation_text(history)}"
        )
        response = _generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "temperature": 0.4,
                "max_output_tokens": 900,
            },
        )
    except Exception as exc:
        _raise_gemini_error(exc)

    response_text = _response_text(response) if response else ""
    if not response_text:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned an empty response",
        )

    return response_text


def generate_note_from_conversation(conversation_text: str) -> dict:
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured",
        )

    prompt = (
        "Convert this conversation into concise notes.\n\n"
        "Generate:\n"
        "1. A short title\n"
        "2. A clean summary\n"
        "3. Important key points\n\n"
        "Return JSON with keys: title, summary, key_points (array of strings).\n\n"
        f"Conversation:\n{_trim_text(conversation_text, MAX_CONVERSATION_CHARS)}"
    )

    try:
        response = _generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "temperature": 0.2,
                "max_output_tokens": 700,
            },
        )
    except Exception as exc:
        _raise_gemini_error(exc)

    response_text = _response_text(response) if response else ""
    if not response_text:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned an empty response",
        )

    try:
        data = _parse_json_response(response_text)
    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned invalid JSON",
        ) from exc

    title = str(data.get("title", "")).strip()
    summary = str(data.get("summary", "")).strip()
    key_points = data.get("key_points", [])
    if not isinstance(key_points, list):
        key_points = []

    if not title or not summary:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned incomplete note data",
        )

    return {
        "title": title,
        "summary": summary,
        "key_points": [str(point).strip() for point in key_points if str(point).strip()],
    }


def answer_question_from_note(note_content: str, question: str) -> str:
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured",
        )

    prompt = (
        "Answer only using this note.\n\n"
        f"Note:\n{note_content}\n\n"
        f"Question: {question}"
    )

    try:
        response = _generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "temperature": 0.3,
                "max_output_tokens": 700,
            },
        )
    except Exception as exc:
        _raise_gemini_error(exc)

    response_text = _response_text(response) if response else ""
    if not response_text:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Gemini API returned an empty response",
        )

    return response_text
