import React from "react";

const LABELS = {
  question_to_ask: "QUESTION TO ASK",
  talking_point: "TALKING POINT",
  answer: "ANSWER",
  fact_check: "FACT-CHECK",
  clarification: "CLARIFICATION",
};

export default function SuggestionsPanel({
  suggestionBatches,
  onReload,
  onSuggestionClick,
  countdown,
  loading,
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <span>2. LIVE SUGGESTIONS</span>
        <span>{loading ? "LOADING" : `${suggestionBatches.length} BATCH`}</span>
      </div>

      <div className="suggestions-toolbar">
        <button className="ghost-btn" onClick={onReload}>
          ↻ Reload suggestions
        </button>
        <span className="muted">auto-refresh in {countdown}s</span>
      </div>

      <div className="helper-card">
        Each refresh creates exactly 3 fresh suggestions from recent transcript context. New batch
        goes to the top and older batches stay below.
      </div>

      <div className="batch-list">
        {suggestionBatches.length === 0 && <div className="muted">No suggestions yet.</div>}

        {suggestionBatches.map((batch, batchIndex) => (
          <div className="batch-block" key={batch.id}>
            {batch.suggestions.map((item) => (
              <button className="suggestion-card" key={item.id} onClick={() => onSuggestionClick(item)}>
                <div className={`tag ${item.type}`}>{LABELS[item.type] || item.type}</div>
                <div className="suggestion-title">{item.title}</div>
                <div className="suggestion-preview">{item.preview}</div>
                <div className="score-line">score: {item.score ?? 0}</div>
              </button>
            ))}

            <div className="batch-footer">
              — BATCH {suggestionBatches.length - batchIndex} ·{" "}
              {new Date(batch.created_at).toLocaleTimeString()} —
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}