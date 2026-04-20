from fastapi import APIRouter, HTTPException
from ..config import settings
from ..groq_service import GroqService
from ..models import DetailedAnswerRequest
from ..prompts import DETAILED_ANSWER_PROMPT
from ..transcript_memory import transcript_memory

router = APIRouter(prefix="/chat", tags=["chat"])


def get_recent_text(chunks, window_chars: int) -> str:
    merged = "\n".join(chunk.text for chunk in chunks).strip()
    return merged[-window_chars:] if len(merged) > window_chars else merged


@router.post("/answer")
def answer(payload: DetailedAnswerRequest):
    try:
        transcript_text = get_recent_text(
            payload.transcript_chunks,
            payload.transcript_window_chars or settings.answer_window_chars,
        )

        transcript_memory.rebuild([chunk.text for chunk in payload.transcript_chunks])

        retrieved = (
            transcript_memory.retrieve(payload.user_query, k=settings.retrieval_top_k)
            if payload.retrieval_enabled
            else []
        )

        clicked_suggestion = (
            payload.clicked_suggestion.model_dump_json(indent=2)
            if payload.clicked_suggestion
            else "None"
        )

        prompt = (payload.prompt_override or DETAILED_ANSWER_PROMPT).format(
            transcript=transcript_text or "No transcript yet.",
            clicked_suggestion=clicked_suggestion,
            retrieved_context="\n\n".join(retrieved) if retrieved else "None",
            query=payload.user_query,
        )

        service = GroqService(payload.groq_api_key)
        answer_text = service.complete_text(
            prompt,
            temperature=0.1,
            max_tokens=220,
        )

        return {
            "answer": answer_text,
            "sources": retrieved,
        }

    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Detailed answer failed: {str(exc)}")