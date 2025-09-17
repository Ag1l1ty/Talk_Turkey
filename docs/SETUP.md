# Talk Turkey Avatar - Setup Guide

## Prerequisites

- Node.js 16+ 
- npm or yarn
- Webcam and microphone access
- Modern browser with WebRTC support

## API Keys Required

1. **Hume AI API Key**
   - Sign up at [https://www.hume.ai](https://www.hume.ai)
   - Get your API key from the dashboard

2. **HeyGen API Key**
   - Sign up at [https://www.heygen.com](https://www.heygen.com)
   - Subscribe to the API plan
   - Get Avatar ID and Voice ID from your account

3. **OpenAI API Key**
   - Sign up at [https://platform.openai.com](https://platform.openai.com)
   - Generate an API key with GPT-4 access

## Installation

1. **Clone and install dependencies**
   ```bash
   cd Talk_Turkey_Avatar
   npm run install:all
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your API keys:
   ```
   HUME_API_KEY=your_hume_api_key
   HEYGEN_API_KEY=your_heygen_api_key
   HEYGEN_AVATAR_ID=your_avatar_id
   HEYGEN_VOICE_ID=your_voice_id
   OPENAI_API_KEY=your_openai_api_key
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - WebSocket: ws://localhost:3002

## Configuration

### HeyGen Avatar Setup

1. Go to HeyGen dashboard
2. Create or select an avatar
3. Note the Avatar ID
4. Select a voice and note the Voice ID
5. Add these IDs to your `.env` file

### Camera/Microphone Permissions

The app requires:
- Camera access for emotion detection
- Microphone access for voice analysis
- Allow permissions when prompted by browser

## Troubleshooting

### Common Issues

**Camera not working:**
- Check browser permissions
- Ensure camera isn't used by another app
- Try refreshing the page

**WebSocket connection fails:**
- Check if backend is running on port 3001
- Verify firewall settings
- Check browser console for errors

**API errors:**
- Verify API keys are correct
- Check API quotas/limits
- Ensure APIs are properly configured

### Browser Compatibility

**Recommended browsers:**
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

**Required features:**
- WebRTC
- MediaDevices API
- WebSocket
- Canvas API

## Development

### Project Structure
```
Talk_Turkey_Avatar/
├── frontend/          # React app
├── backend/           # Node.js server
├── docs/             # Documentation
├── package.json      # Root package.json
└── README.md
```

### Scripts
- `npm run dev` - Start both frontend and backend
- `npm run dev:frontend` - Start only frontend
- `npm run dev:backend` - Start only backend
- `npm run build` - Build for production
- `npm run install:all` - Install all dependencies

### Environment Variables

**Backend (.env in root):**
```
HUME_API_KEY=your_key
HEYGEN_API_KEY=your_key
HEYGEN_AVATAR_ID=your_id
HEYGEN_VOICE_ID=your_id
OPENAI_API_KEY=your_key
PORT=3001
WS_PORT=3002
```

## Deployment

### Production Build
```bash
npm run build
npm start
```

### Environment Setup
- Set NODE_ENV=production
- Configure proper CORS origins
- Set up SSL certificates for HTTPS
- Configure reverse proxy if needed

### Performance Optimization
- Use production build
- Enable gzip compression
- Configure CDN for static assets
- Monitor API rate limits

## API Documentation

### WebSocket Events

**Client to Server:**
- `start_session` - Initialize emotion analysis
- `video_frame` - Send video frame for analysis
- `audio_chunk` - Send audio for prosody analysis
- `user_message` - Send chat message
- `stop_session` - End session

**Server to Client:**
- `session_created` - Session initialized
- `emotion_detected` - Emotion analysis result
- `avatar_response` - Avatar chat response
- `emotional_response` - Avatar emotional reaction
- `error` - Error message

## Support

For issues or questions:
1. Check this documentation
2. Review browser console for errors
3. Verify API configurations
4. Check network connectivity