import React, { useEffect, useRef, useState } from "react";
import {
  fetchDefaults,
  transcribeChunk,
  generateSuggestions,
  getDetailedAnswer,
  exportSession,
} from "./api";
import Header from "./components/Header";
import ApiKeyModal from "./components/ApiKeyModal";
import SettingsDrawer from "./components/SettingsDrawer";
import MicTranscriptPanel from "./components/MicTranscriptPanel";
import SuggestionsPanel from "./components/SuggestionsPanel";
import ChatPanel from "./components/ChatPanel";
import ExportButton from "./components/ExportButton";

const CHUNK_MS = 5000;

const uuid = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

export default function App() {
  const [apiKey, setApiKey] = useState(sessionStorage.getItem("groq_api_key") || "");
  const [showApiModal, setShowApiModal] = useState(!sessionStorage.getItem("groq_api_key"));
  const [showSettings, setShowSettings] = useState(false);

  const [settings, setSettings] = useState({
    liveSuggestionPrompt: "",
    detailedAnswerPrompt: "",
    suggestionContextWindow: 4500,
    answerContextWindow: 5000,
    retrievalEnabled: false,
    autoRefreshSeconds: 30,
  });

  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState("IDLE");
  const [transcriptChunks, setTranscriptChunks] = useState([]);
  const [suggestionBatches, setSuggestionBatches] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [countdown, setCountdown] = useState(30);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const refreshTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);

  useEffect(() => {
    fetchDefaults()
      .then((defaults) => {
        setSettings({
          liveSuggestionPrompt: defaults.default_suggestion_prompt,
          detailedAnswerPrompt: defaults.default_detailed_answer_prompt,
          suggestionContextWindow: defaults.default_suggestion_context_window_chars,
          answerContextWindow: 5000,
          retrievalEnabled: false,
          autoRefreshSeconds: defaults.auto_refresh_seconds || 30,
        });
        setCountdown(defaults.auto_refresh_seconds || 30);
      })
      .catch((error) => {
        console.error("Failed to load defaults:", error);
      });
  }, []);

  const clearTimers = () => {
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
  };

  const saveApiKey = (value) => {
    sessionStorage.setItem("groq_api_key", value);
    setApiKey(value);
    setShowApiModal(false);
  };

  const startCountdown = () => {
    setCountdown(settings.autoRefreshSeconds);

    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? settings.autoRefreshSeconds : prev - 1));
    }, 1000);
  };

  const addChatMessage = (role, text, meta = null) => {
    setChatHistory((prev) => [
      ...prev,
      {
        id: uuid(),
        role,
        text,
        created_at: nowIso(),
        meta,
      },
    ]);
  };

  const getSupportedMimeType = () => {
    const mimeTypes = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      ""
    ];

    for (const mimeType of mimeTypes) {
      if (!mimeType || MediaRecorder.isTypeSupported(mimeType)) {
        return mimeType;
      }
    }

    return "";
  };

  const uploadAudioChunk = async (blob) => {
    if (!blob || blob.size < 2000 || !apiKey) return;

    try {
      const result = await transcribeChunk({ groqApiKey: apiKey, audioBlob: blob });

      if (result?.text?.trim()) {
        setTranscriptChunks((prev) => [...prev, result]);
      }
    } catch (error) {
      console.error("Transcription error:", error);
      setStatus("TRANSCRIBE ERROR");
    }
  };

  const handleSuggestionRefresh = async () => {
    if (!apiKey) {
      setShowApiModal(true);
      return;
    }

    if (transcriptChunks.length === 0) {
      console.warn("No transcript yet. Speak something first.");
      return;
    }

    try {
      setLoadingSuggestions(true);

      const response = await generateSuggestions({
        groq_api_key: apiKey,
        transcript_chunks: transcriptChunks,
        prompt_override: settings.liveSuggestionPrompt,
        transcript_window_chars: settings.suggestionContextWindow,
        retrieval_enabled: false,
        previous_batches: suggestionBatches,
      });

      if (response?.batch) {
        setSuggestionBatches((prev) => [response.batch, ...prev]);
      }

      setCountdown(settings.autoRefreshSeconds);
    } catch (error) {
      console.error("Suggestion refresh error:", error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const startRecording = async () => {
    if (!apiKey) {
      setShowApiModal(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      mediaStreamRef.current = stream;

      const mimeType = getSupportedMimeType();
      const recorderOptions = mimeType ? { mimeType } : {};
      const recorder = new MediaRecorder(stream, recorderOptions);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = async (event) => {
        if (event.data && event.data.size > 0) {
          await uploadAudioChunk(event.data);
        }
      };

      recorder.onerror = (event) => {
        console.error("MediaRecorder error:", event);
        setStatus("MIC ERROR");
      };

      recorder.start(CHUNK_MS);

      setIsRecording(true);
      setStatus("LIVE");

      refreshTimerRef.current = setInterval(
        handleSuggestionRefresh,
        settings.autoRefreshSeconds * 1000
      );

      startCountdown();
    } catch (error) {
      console.error("Mic access error:", error);
      setStatus("MIC DENIED");
    }
  };

  const stopRecording = async () => {
    clearTimers();

    const recorder = mediaRecorderRef.current;
    const stream = mediaStreamRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    setIsRecording(false);
    setStatus("IDLE");
  };

  const toggleRecording = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleSuggestionClick = async (suggestion) => {
    addChatMessage("user", suggestion.preview, { suggestion });

    try {
      setLoadingChat(true);

      const data = await getDetailedAnswer({
        groq_api_key: apiKey,
        transcript_chunks: transcriptChunks,
        user_query: suggestion.title,
        clicked_suggestion: suggestion,
        prompt_override: settings.detailedAnswerPrompt,
        transcript_window_chars: settings.answerContextWindow,
        retrieval_enabled: false,
      });

      addChatMessage("assistant", data.answer, { sources: data.sources });
    } catch (error) {
      console.error("Detailed answer error:", error);
      addChatMessage("assistant", "Sorry, I could not generate a detailed answer.");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendChat = async (query) => {
    addChatMessage("user", query);

    try {
      setLoadingChat(true);

      const data = await getDetailedAnswer({
        groq_api_key: apiKey,
        transcript_chunks: transcriptChunks,
        user_query: query,
        prompt_override: settings.detailedAnswerPrompt,
        transcript_window_chars: settings.answerContextWindow,
        retrieval_enabled: false,
      });

      addChatMessage("assistant", data.answer, { sources: data.sources });
    } catch (error) {
      console.error("Chat error:", error);
      addChatMessage("assistant", "Sorry, I could not answer that.");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleExport = async () => {
    try {
      const result = await exportSession({
        exported_at: nowIso(),
        transcript_chunks: transcriptChunks,
        suggestion_batches: suggestionBatches,
        chat_history: chatHistory,
        settings,
      });

      const blob = new Blob([JSON.stringify(result.data, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `twinmind-session-${Date.now()}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export error:", error);
    }
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  return (
    <div className="app-shell">
      <Header
        onOpenSettings={() => setShowSettings(true)}
        onOpenApiModal={() => setShowApiModal(true)}
      />

      <div className="toolbar-row">
        <ExportButton onExport={handleExport} />
      </div>

      <div className="grid-3">
        <MicTranscriptPanel
          isRecording={isRecording}
          transcriptChunks={transcriptChunks}
          onToggleRecording={toggleRecording}
          status={status}
        />

        <SuggestionsPanel
          suggestionBatches={suggestionBatches}
          onReload={handleSuggestionRefresh}
          onSuggestionClick={handleSuggestionClick}
          countdown={countdown}
          loading={loadingSuggestions}
        />

        <ChatPanel
          chatHistory={chatHistory}
          onSendChat={handleSendChat}
          loading={loadingChat}
        />
      </div>

      <ApiKeyModal
        isOpen={showApiModal}
        initialValue={apiKey}
        onSave={saveApiKey}
        onClose={() => setShowApiModal(false)}
      />

      <SettingsDrawer
        isOpen={showSettings}
        settings={settings}
        setSettings={setSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
}