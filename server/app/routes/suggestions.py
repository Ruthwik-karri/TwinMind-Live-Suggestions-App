import uuid
from datetime import datetime
from fastapi import APIRouter, HTTPException
from ..config import settings
from ..groq_service import GroqService
from ..models import SuggestionRequest
from ..prompts import LIVE_SUGGESTIONS_PROMPT
from ..ranking import pick_top_three
from ..transcript_memory import transcript_memory
from ..websocket_manager import manager

router = APIRouter(prefix="/suggestions", tags=["suggestions"])


def get_recent_text(chunks, window_chars: int) -> str:
    merged = "\n".join(chunk.text for chunk in chunks).strip()
    return merged[-window_chars:] if len(merged) > window_chars else merged


@router.post("")
async def generate_suggestions(payload: SuggestionRequest):
    try:
        transcript_text = get_recent_text(
            payload.transcript_chunks,
            payload.transcript_window_chars or settings.suggestion_window_chars,
        )

        print("Transcript text:", transcript_text)

        if not transcript_text.strip():
            raise ValueError("Transcript is empty")

        retrieved = []
        if payload.retrieval_enabled:
            try:
                transcript_memory.rebuild([chunk.text for chunk in payload.transcript_chunks])
                retrieved = transcript_memory.retrieve(
                    "important claims, questions, decisions, blockers, metrics, risks, and next responses",
                    k=settings.retrieval_top_k,
                )
            except Exception as retrieval_error:
                print("Retrieval disabled due to error:", str(retrieval_error))
                retrieved = []

        previous_titles = []
        for batch in payload.previous_batches[-3:]:
            previous_titles.extend([item.title for item in batch.suggestions])

        prompt = (payload.prompt_override or LIVE_SUGGESTIONS_PROMPT).format(
            transcript=transcript_text or "No transcript yet.",
            retrieved_context="\n\n".join(retrieved) if retrieved else "None",
            recent_titles="\n".join(previous_titles) if previous_titles else "None",
        )

        print("Suggestions prompt built successfully")

        service = GroqService(payload.groq_api_key)
        result = service.complete_json(prompt)

        print("Raw model result:", result)

        candidates = result.get("suggestions", [])
        if not isinstance(candidates, list) or len(candidates) == 0:
            raise ValueError("Model returned empty or invalid suggestions list")

        valid_candidates = []
        for item in candidates:
            if not isinstance(item, dict):
                continue
            if not item.get("type") or not item.get("title") or not item.get("preview"):
                continue
            if item["type"] not in {
                "question_to_ask",
                "talking_point",
                "answer",
                "fact_check",
                "clarification",
            }:
                continue
            valid_candidates.append(item)

        if len(valid_candidates) == 0:
            raise ValueError("No valid suggestions after filtering")

        selected = pick_top_three(valid_candidates, transcript_text, previous_titles)

        if len(selected) < 3:
            fallback_types = ["question_to_ask", "talking_point", "clarification"]
            while len(selected) < 3:
                selected.append(
                    {
                        "type": fallback_types[len(selected) % len(fallback_types)],
                        "title": f"Follow-up point {len(selected) + 1}",
                        "preview": "Ask for a concrete clarification or next step based on the latest statement.",
                        "reason": "Fallback suggestion because the model returned too few valid items.",
                        "score": 0.1,
                    }
                )

        now = datetime.utcnow().isoformat() + "Z"
        batch = {
            "id": str(uuid.uuid4()),
            "created_at": now,
            "suggestions": [
                {
                    "id": str(uuid.uuid4()),
                    "type": item["type"],
                    "title": item["title"],
                    "preview": item["preview"],
                    "reason": item.get("reason", "Relevant now."),
                    "created_at": now,
                    "score": item.get("score", 0.0),
                }
                for item in selected[:3]
            ],
        }

        try:
            await manager.broadcast_json({"type": "suggestion_batch", "data": batch})
        except Exception as ws_error:
            print("WebSocket broadcast failed:", str(ws_error))

        print("Suggestions batch created:", batch)
        return {"batch": batch}

    except Exception as exc:
        print("Suggestion generation failed:", str(exc))
        raise HTTPException(status_code=500, detail=f"Suggestion generation failed: {str(exc)}")