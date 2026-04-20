import React from "react";

export default function ExportButton({ onExport }) {
  return (
    <button className="ghost-btn" onClick={onExport}>
      Export Session
    </button>
  );
}