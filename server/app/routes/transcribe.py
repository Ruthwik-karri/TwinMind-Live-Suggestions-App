import os
import tempfile
import uuid
from datetime import datetime
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from ..groq_service import GroqService
from ..websocket_manager import manager

router = APIRouter(prefix="/transcribe", tags=["transcribe"])


@router.post("")
async def transcribe_audio(
    groq_api_key: str = Form(...),
    audio: UploadFile = File(...),
):
    print("Received audio:", audio.filename)

    suffix = os.path.splitext(audio.filename or "chunk.webm")[1] or ".webm"
    temp_path = None

    try:
        content = await audio.read()
        print("Audio size:", len(content))

        if len(content) < 2000:
            print("Audio too small, skipping")
            return {
                "id": str(uuid.uuid4()),
                "text": "",
                "created_at": datetime.utcnow().isoformat() + "Z",
                "source": "mic",
            }

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(content)
            temp_path = tmp.name

        service = GroqService(groq_api_key)

        try:
            text = service.transcribe(temp_path)
        except Exception as exc:
            error_text = str(exc)
            print("Transcription error:", error_text)

            if "Audio file is too short" in error_text:
                return {
                    "id": str(uuid.uuid4()),
                    "text": "",
                    "created_at": datetime.utcnow().isoformat() + "Z",
                    "source": "mic",
                }

            raise

        print("Transcription result:", text)

        payload = {
            "id": str(uuid.uuid4()),
            "text": text.strip() if text else "",
            "created_at": datetime.utcnow().isoformat() + "Z",
            "source": "mic",
        }

        try:
            await manager.broadcast_json({"type": "transcript_chunk", "data": payload})
        except Exception as ws_error:
            print("WebSocket broadcast failed:", str(ws_error))

        return payload

    except Exception as exc:
        print("Transcribe route error:", str(exc))
        raise HTTPException(status_code=500, detail=str(exc))

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)