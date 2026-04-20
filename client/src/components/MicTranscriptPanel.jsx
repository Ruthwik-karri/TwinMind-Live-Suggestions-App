import React, { useEffect, useRef } from "react";

export default function MicTranscriptPanel({
  isRecording,
  transcriptChunks,
  onToggleRecording,
  status,
}) {
  const transcriptRef = useRef(null);

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcriptChunks]);

  return (
    <div className="panel">
      <div className="panel-header">
        <span>1. MIC & TRANSCRIPT</span>
        <span>{status}</span>
      </div>

      <div className="mic-row">
        <button className={`mic-btn ${isRecording ? "recording" : ""}`} onClick={onToggleRecording}>
          ●
        </button>
        <div>{isRecording ? "Recording... Click to stop." : "Stopped. Click to resume."}</div>
      </div>

      <div className="helper-card">
        Transcript appends every ~30 seconds while recording, auto-scrolls, and becomes the source
        for live suggestions.
      </div>

      <div className="transcript-box" ref={transcriptRef}>
        {transcriptChunks.length === 0 ? (
          <div className="muted">No transcript yet.</div>
        ) : (
          transcriptChunks.map((chunk) => (
            <div className="transcript-line" key={chunk.id}>
              <span className="time">{new Date(chunk.created_at).toLocaleTimeString()}</span>
              <span>{chunk.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}