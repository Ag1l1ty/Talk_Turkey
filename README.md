# Talk Turkey Avatar

Interactive avatar that reads body language and emotions using Hume AI and HeyGen APIs.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   APIs          │
│                 │    │                 │    │                 │
│ • Webcam        │───▶│ • Authentication│───▶│ • Hume AI       │
│ • Micrófono     │    │ • WebSocket     │    │ • HeyGen        │
│ • Avatar UI     │◀───│ • Orchestration │◀───│ • LLM (GPT)     │
│                 │    │ • Response Gen  │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Features

- Real-time emotion detection via webcam/microphone
- Interactive avatar responses based on emotional analysis
- WebRTC low-latency communication
- Empathetic conversation system

## Tech Stack

- **Frontend**: React + WebRTC
- **Backend**: Node.js + Express + WebSocket
- **APIs**: Hume AI + HeyGen + OpenAI
- **Communication**: WebSocket + WebRTC

## Setup

```bash
npm run install:all
npm run dev
```

## Project Structure

- `frontend/` - React client application
- `backend/` - Node.js server with API orchestration
- `docs/` - Documentation and architecture diagrams