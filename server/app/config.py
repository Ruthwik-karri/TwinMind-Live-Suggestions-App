from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "TwinMind Premium App"
    api_prefix: str = "/api"
    embedding_model: str = "sentence-transformers/all-mpnet-base-v2"
    suggestion_window_chars: int = 4500
    answer_window_chars: int = 12000
    retrieval_top_k: int = 4
    auto_refresh_seconds: int = 30

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
