import React, { useEffect, useState } from "react";

export default function ApiKeyModal({ isOpen, initialValue, onSave, onClose }) {
  const [value, setValue] = useState(initialValue || "");

  useEffect(() => {
    setValue(initialValue || "");
  }, [initialValue]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2>Groq API Key</h2>
        <p>Paste your own Groq API key. It stays only in this browser session.</p>

        <input
          className="input"
          type="password"
          placeholder="gsk_..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />

        <div className="modal-actions">
          <button className="ghost-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-btn" onClick={() => onSave(value)}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}