import React, { useEffect, useRef, useState } from "react";

export default function ChatPanel({ chatHistory, onSendChat, loading }) {
  const [value, setValue] = useState("");
  const chatRef = useRef(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const submit = () => {
    if (!value.trim()) return;
    onSendChat(value.trim());
    setValue("");
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <span>3. CHAT (DETAILED ANSWERS)</span>
        <span>SESSION-ONLY</span>
      </div>

      <div className="helper-card">
        Clicking a suggestion opens a more detailed answer here. Users can also type direct
        questions. One continuous chat per session.
      </div>

      <div className="chat-box" ref={chatRef}>
        {chatHistory.length === 0 && <div className="muted">No chat yet.</div>}

        {chatHistory.map((msg) => (
          <div className={`chat-message ${msg.role}`} key={msg.id}>
            <div className="chat-role">{msg.role.toUpperCase()}</div>
            <div className="chat-text">{msg.text}</div>
          </div>
        ))}

        {loading && <div className="muted">Thinking...</div>}
      </div>

      <div className="chat-input-row">
        <input
          className="input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask anything..."
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button className="primary-btn" onClick={submit}>
          Send
        </button>
      </div>
    </div>
  );
}