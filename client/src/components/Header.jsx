import React from "react";

export default function Header({ onOpenSettings, onOpenApiModal }) {
  return (
    <div className="topbar">
      <div>
        <h1>TwinMind — Live Suggestions Web App</h1>
        <p>3-column layout · Transcript · Live Suggestions · Chat</p>
      </div>

      <div className="topbar-actions">
        <button className="ghost-btn" onClick={onOpenApiModal}>
          API Key
        </button>
        <button className="primary-btn" onClick={onOpenSettings}>
          Settings
        </button>
      </div>
    </div>
  );
}