import json
from groq import Groq

WHISPER_MODEL = "whisper-large-v3"
MAIN_MODEL = "openai/gpt-oss-120b"


class GroqService:
    def __init__(self, api_key: str):
        self.client = Groq(api_key=api_key)

    def transcribe(self, file_path: str) -> str:
        with open(file_path, "rb") as file:
            response = self.client.audio.transcriptions.create(
                file=file,
                model=WHISPER_MODEL,
                response_format="verbose_json",
                temperature=0,
                language="en",
            )

        if hasattr(response, "text"):
            return response.text.strip()
        if isinstance(response, dict):
            return response.get("text", "").strip()
        return ""

    def complete_text(self, prompt: str, temperature: float = 0.2, max_tokens: int = 1400) -> str:
        response = self.client.chat.completions.create(
            model=MAIN_MODEL,
            temperature=temperature,
            max_tokens=max_tokens,
            messages=[
                {"role": "system", "content": "You are a fast, reliable live meeting copilot."},
                {"role": "user", "content": prompt},
            ],
        )
        return response.choices[0].message.content.strip()

    def complete_json(self, prompt: str, temperature: float = 0.2, max_tokens: int = 1600) -> dict:
        text = self.complete_text(prompt, temperature=temperature, max_tokens=max_tokens).strip()

        if text.startswith("```json"):
            text = text.replace("```json", "", 1).rsplit("```", 1)[0].strip()
        elif text.startswith("```"):
            text = text.replace("```", "", 1).rsplit("```", 1)[0].strip()

        return json.loads(text)