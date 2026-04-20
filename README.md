<img width="1910" height="922" alt="image" src="https://github.com/user-attachments/assets/c650366c-90b3-47cc-82e7-633b91415ec6" />


# TwinMind Live Suggestions App

## Overview

This project is a real-time AI meeting copilot that listens to live audio from the user’s microphone, converts speech into text, generates live contextual suggestions, and provides detailed chat responses. The assignment requires a 3-column layout with mic and transcript on the left, live suggestions in the middle, and chat on the right, using Groq Whisper Large V3 for transcription and GPT-OSS 120B for suggestions and chat. 

## Features

* Live microphone capture
* Speech-to-text transcription using Groq Whisper Large V3
* Real-time live suggestions based on transcript context
* Clickable suggestion cards that open detailed answers in chat
* User question input in chat panel
* Session export as JSON
* Prompt and settings controls
* Browser-side API key entry

## Project Structure

```text
twinmind-live-suggestions/
├── client/
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── App.js
│       ├── api.js
│       ├── index.js
│       ├── styles.css
│       └── components/
│           ├── ApiKeyModal.jsx
│           ├── ChatPanel.jsx
│           ├── ExportButton.jsx
│           ├── Header.jsx
│           ├── MicTranscriptPanel.jsx
│           ├── SettingsDrawer.jsx
│           └── SuggestionsPanel.jsx
│
├── server/
│   ├── requirements.txt
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── config.py
│       ├── models.py
│       ├── prompts.py
│       ├── groq_service.py
│       ├── transcript_memory.py
│       ├── ranking.py
│       ├── websocket_manager.py
│       └── routes/
│           ├── __init__.py
│           ├── transcribe.py
│           ├── suggestions.py
│           ├── chat.py
│           ├── settings.py
│           └── export.py
│
├── .gitignore
└── README.md
```

## Backend Structure

```text
server/
│── requirements.txt
└── app/
    │── __init__.py
    │── main.py
    │── config.py
    │── models.py
    │── prompts.py
    │── groq_service.py
    │── transcript_memory.py
    │── ranking.py
    │── websocket_manager.py
    └── routes/
        │── __init__.py
        │── transcribe.py
        │── suggestions.py
        │── chat.py
        │── settings.py
        └── export.py
```

## How It Works

### 1. Mic and Transcript

The browser captures microphone input using `MediaRecorder`. Audio chunks are sent to the FastAPI backend, and the backend forwards them to Groq Whisper Large V3 for speech-to-text conversion. The transcript is then appended in the left panel. This matches the assignment’s requirement for live mic input and transcript updates. 

### 2. Live Suggestions

The latest transcript context is sent to GPT-OSS 120B through Groq. The model generates candidate suggestions, and the backend filters and ranks them before returning exactly 3 suggestions. These suggestions are shown in the middle panel and are refreshed automatically or manually. This matches the assignment’s requirement for 3 fresh suggestions per refresh. 

### 3. Detailed Chat Answers

When a suggestion is clicked, or when the user types a question, the transcript context plus the query is sent to the model to generate a concise answer in the right-side chat panel. This implements the assignment’s detailed-answer behavior. 

## Tech Stack

### Frontend

* React.js
* Browser MediaRecorder API
* Axios

### Backend

* FastAPI
* Python

### AI Models

* Groq Whisper Large V3 for transcription
* GPT-OSS 120B for suggestions and chat

### Optional Memory Components

* HuggingFace embeddings
* FAISS
* LangChain text splitting utilities

## Prompt Strategy

### Live Suggestions Prompt

The live suggestions prompt is designed to:

* generate useful suggestions for the next few seconds of conversation
* enforce diversity across suggestion types
* avoid repeating previous ideas
* keep previews short and useful even before click

### Detailed Answer Prompt

The detailed answer prompt is designed to:

* keep answers short and meeting-friendly
* generate directly usable speaking points
* avoid long explanations
* stay grounded in transcript context

## Design Decisions

* I used chunked audio to balance responsiveness and transcription quality.
* I limited visible suggestions to 3 to avoid overwhelming the user.
* I kept the system mostly stateless because the assignment did not require login or persistence.
* I focused on transcript-context reasoning rather than a heavy retrieval system, since recency matters most in live meetings.
* I exposed prompt settings in the UI because the assignment explicitly asks for editable prompts and settings. 

## API Key Handling

The user pastes their own Groq API key into the frontend settings modal. The key is stored in browser session storage and sent with requests to the backend. It is not hardcoded into the project, which follows the assignment requirement. 

## Local Setup

### Backend

Open a terminal in the `server` folder:

```bash
cd server
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend

Open a second terminal in the `client` folder:

```bash
cd client
npm install
npm start
```

## Environment Notes

* Python 3.10+ recommended
* Node.js 18+ recommended
* A valid Groq API key is required to test the app end-to-end

## Usage

1. Start backend
2. Start frontend
3. Open the frontend in the browser
4. Paste your Groq API key
5. Click the mic button and speak
6. Wait for transcript chunks to appear
7. Click reload suggestions or wait for auto-refresh
8. Click a suggestion to open a detailed answer
9. Export the session if needed

## Deliverables

The assignment asks for:

* a deployed public app URL
* a GitHub repository
* a README explaining setup, stack choices, prompt strategy, and tradeoffs. 

## Submission Notes

This project is designed around the main evaluation priorities listed in the assignment:

1. quality of live suggestions
2. quality of detailed chat answers
3. prompt engineering
4. full-stack engineering
5. code quality
6. latency
7. overall user experience. 

## Future Improvements

* stronger suggestion ranking using confidence and novelty scoring
* better fallback handling for transcription edge cases
* streaming answer tokens in chat
* deployment-ready environment configuration
* more robust browser audio compatibility handling

## Author

Ruthwik Karri
