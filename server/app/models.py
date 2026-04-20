from typing import List, Literal, Optional
from pydantic import BaseModel, Field

SuggestionType = Literal[
    "question_to_ask",
    "talking_point",
    "answer",
    "fact_check",
    "clarification",
]


class TranscriptChunk(BaseModel):
    id: str
    text: str
    created_at: str
    source: str = "mic"


class SuggestionItem(BaseModel):
    id: str
    type: SuggestionType
    title: str
    preview: str
    reason: str
    created_at: str
    score: float = 0.0


class SuggestionBatch(BaseModel):
    id: str
    created_at: str
    suggestions: List[SuggestionItem] = Field(default_factory=list)


class ChatMessage(BaseModel):
    id: str
    role: Literal["user", "assistant"]
    text: str
    created_at: str
    meta: Optional[dict] = None


class SuggestionRequest(BaseModel):
    groq_api_key: str
    transcript_chunks: List[TranscriptChunk]
    prompt_override: Optional[str] = None
    transcript_window_chars: Optional[int] = None
    retrieval_enabled: bool = True
    previous_batches: List[SuggestionBatch] = Field(default_factory=list)


class DetailedAnswerRequest(BaseModel):
    groq_api_key: str
    transcript_chunks: List[TranscriptChunk]
    user_query: str
    clicked_suggestion: Optional[SuggestionItem] = None
    prompt_override: Optional[str] = None
    transcript_window_chars: Optional[int] = None
    retrieval_enabled: bool = True


class SessionExport(BaseModel):
    exported_at: str
    transcript_chunks: List[TranscriptChunk]
    suggestion_batches: List[SuggestionBatch]
    chat_history: List[ChatMessage]
    settings: dict