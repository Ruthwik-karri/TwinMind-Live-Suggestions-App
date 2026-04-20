from typing import List


def normalize(text: str) -> str:
    return " ".join(text.lower().split())


def score_suggestion(item: dict, transcript_text: str, previous_titles: List[str]) -> float:
    score = 0.0

    preview = item.get("preview", "")
    title = item.get("title", "")
    reason = item.get("reason", "")
    suggestion_type = item.get("type", "")

    if len(preview) > 25:
        score += 1.2
    if len(reason) > 20:
        score += 0.7
    if suggestion_type in {
        "question_to_ask",
        "talking_point",
        "answer",
        "fact_check",
        "clarification",
    }:
        score += 0.8

    normalized_previous = {normalize(t) for t in previous_titles}
    if normalize(title) not in normalized_previous:
        score += 1.0

    urgency_terms = ["risk", "decision", "blocker", "latency", "metric", "deadline", "tradeoff"]
    if any(term in (preview + " " + transcript_text).lower() for term in urgency_terms):
        score += 0.8

    action_terms = ["ask", "clarify", "confirm", "propose", "check", "mention", "say"]
    if any(term in preview.lower() for term in action_terms):
        score += 1.0

    return round(score, 2)


def pick_top_three(candidates: List[dict], transcript_text: str, previous_titles: List[str]) -> List[dict]:
    unique_items = []
    seen_titles = set()

    for item in candidates:
        title_key = normalize(item.get("title", ""))
        if not title_key or title_key in seen_titles:
            continue
        seen_titles.add(title_key)
        item["score"] = score_suggestion(item, transcript_text, previous_titles)
        unique_items.append(item)

    unique_items.sort(key=lambda x: x.get("score", 0.0), reverse=True)

    selected = []
    used_types = set()

    for item in unique_items:
        if len(selected) == 3:
            break
        if item["type"] not in used_types or len(selected) >= 2:
            selected.append(item)
            used_types.add(item["type"])

    for item in unique_items:
        if len(selected) == 3:
            break
        if item not in selected:
            selected.append(item)

    return selected[:3]