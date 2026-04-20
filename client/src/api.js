import axios from "axios";

export const API_BASE = "http://localhost:8000/api";

export const fetchDefaults = async () => {
  const { data } = await axios.get(`${API_BASE}/settings`);
  return data;
};

export const transcribeChunk = async ({ groqApiKey, audioBlob }) => {
  const formData = new FormData();
  formData.append("groq_api_key", groqApiKey);
  formData.append("audio", audioBlob, `chunk-${Date.now()}.webm`);

  const { data } = await axios.post(`${API_BASE}/transcribe`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data;
};

export const generateSuggestions = async (payload) => {
  const { data } = await axios.post(`${API_BASE}/suggestions`, payload);
  return data;
};

export const getDetailedAnswer = async (payload) => {
  const { data } = await axios.post(`${API_BASE}/chat/answer`, payload);
  return data;
};

export const exportSession = async (payload) => {
  const { data } = await axios.post(`${API_BASE}/export`, payload);
  return data;
};