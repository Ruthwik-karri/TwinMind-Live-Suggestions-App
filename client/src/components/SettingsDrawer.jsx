import React from "react";

export default function SettingsDrawer({ isOpen, settings, setSettings, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="drawer-overlay">
      <div className="drawer-card">
        <div className="drawer-header">
          <h2>Settings</h2>
          <button className="ghost-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <label>Live suggestion prompt</label>
        <textarea
          className="textarea"
          value={settings.liveSuggestionPrompt}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, liveSuggestionPrompt: e.target.value }))
          }
        />

        <label>Detailed answer prompt</label>
        <textarea
          className="textarea"
          value={settings.detailedAnswerPrompt}
          onChange={(e) =>
            setSettings((prev) => ({ ...prev, detailedAnswerPrompt: e.target.value }))
          }
        />

        <label>Suggestion context window</label>
        <input
          className="input"
          type="number"
          value={settings.suggestionContextWindow}
          onChange={(e) =>
            setSettings((prev) => ({
              ...prev,
              suggestionContextWindow: Number(e.target.value),
            }))
          }
        />

        <label>Answer context window</label>
        <input
          className="input"
          type="number"
          value={settings.answerContextWindow}
          onChange={(e) =>
            setSettings((prev) => ({
              ...prev,
              answerContextWindow: Number(e.target.value),
            }))
          }
        />

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={settings.retrievalEnabled}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                retrievalEnabled: e.target.checked,
              }))
            }
          />
          Enable FAISS transcript retrieval
        </label>
      </div>
    </div>
  );
}