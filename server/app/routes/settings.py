from fastapi import APIRouter
from ..config import settings
from ..prompts import LIVE_SUGGESTIONS_PROMPT, DETAILED_ANSWER_PROMPT

router = APIRouter(prefix="/settings", tags=["settings"])


@router.get("")
def get_defaults():
    return {
        "models": {
            "transcription": "whisper-large-v3",
            "main": "openai/gpt-oss-120b",
            "embeddings": settings.embedding_model,
        },
        "default_suggestion_prompt": LIVE_SUGGESTIONS_PROMPT,
        "default_detailed_answer_prompt": DETAILED_ANSWER_PROMPT,
        "default_suggestion_context_window_chars": settings.suggestion_window_chars,
        "default_answer_context_window_chars": settings.answer_window_chars,
        "retrieval_enabled": True,
        "auto_refresh_seconds": settings.auto_refresh_seconds,
    }