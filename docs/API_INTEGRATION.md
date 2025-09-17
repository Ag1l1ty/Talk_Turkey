# API Integration Guide

## Overview

This project integrates three main APIs to create an interactive avatar experience:

1. **Hume AI** - Emotion detection from facial expressions, voice, and text
2. **HeyGen** - Interactive avatar rendering and speech synthesis
3. **OpenAI** - Natural language processing for empathetic responses

## Hume AI Integration

### Endpoints Used

**WebSocket Stream API:**
- URL: `wss://api.hume.ai/v0/stream/models`
- Purpose: Real-time emotion analysis

**Batch Jobs API:**
- URL: `https://api.hume.ai/v0/batch/jobs`
- Purpose: Static analysis of media files

### Implementation Details

```javascript
// WebSocket connection
const ws = new WebSocket('wss://api.hume.ai/v0/stream/models', {
  headers: {
    'X-Hume-Api-Key': API_KEY
  }
});

// Configuration
const config = {
  models: {
    face: { identify_faces: false },
    prosody: { granularity: "utterance" },
    language: { granularity: "utterance" }
  }
};
```

### Data Flow

1. **Video Frames** → Facial emotion analysis
2. **Audio Chunks** → Prosody (voice emotion) analysis  
3. **Text Messages** → Language emotion analysis
4. **Results** → Combined emotion state

### Response Format

```json
{
  "emotions": [
    {
      "name": "joy",
      "score": 0.8234
    }
  ],
  "dominant": {
    "name": "joy",
    "confidence": 0.8234
  }
}
```

## HeyGen Integration

### Streaming Avatar API

**Base URL:** `https://api.heygen.com/v1/streaming`

### Key Endpoints

1. **Create Session**
   ```
   POST /new
   ```

2. **Start Session**
   ```
   POST /start
   ```

3. **Send Task (Speak)**
   ```
   POST /task
   ```

4. **Stop Session**
   ```
   POST /stop
   ```

### Implementation Details

```javascript
// Create session
const response = await axios.post('/streaming/new', {
  avatar_id: AVATAR_ID,
  voice_id: VOICE_ID,
  quality: 'medium'
}, {
  headers: {
    'X-API-Key': HEYGEN_API_KEY
  }
});

// WebRTC connection
const pc = new RTCPeerConnection({
  iceServers: response.data.ice_servers
});
```

### Data Flow

1. **Session Creation** → WebRTC setup
2. **SDP Exchange** → Video stream establishment
3. **Speech Tasks** → Avatar speaks with emotion
4. **Real-time Video** → Avatar visual response

## OpenAI Integration

### Chat Completions API

**Endpoint:** `https://api.openai.com/v1/chat/completions`

### Implementation

```javascript
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    {
      role: "system",
      content: "You are an empathetic AI avatar..."
    },
    {
      role: "user", 
      content: userPrompt
    }
  ],
  max_tokens: 100,
  temperature: 0.7
});
```

### Emotion-Aware Prompts

The system generates contextual prompts based on:
- Detected facial emotions
- Voice prosody analysis
- Text sentiment
- Conversation history

Example prompt structure:
```
User's message: "I had a terrible day"
Facial emotion: sadness (confidence: 0.85)
Voice emotion: disappointment (confidence: 0.72)

Generate a supportive response that acknowledges their emotional state...
```

## Integration Architecture

### Server-Side Orchestration

```javascript
class EmotionAvatarServer {
  async processEmotionalFeedback(userStream) {
    // 1. Analyze with Hume AI
    const emotions = await this.humeClient.analyzeStream(userStream);
    
    // 2. Generate empathetic response with OpenAI
    const response = await this.generateResponse(emotions);
    
    // 3. Make avatar speak with HeyGen
    await this.heygenClient.speak(response);
  }
}
```

### Real-Time Flow

1. **User Video/Audio** → Hume AI analysis
2. **Emotion Data** → Context for response generation
3. **OpenAI Processing** → Empathetic text response
4. **HeyGen Synthesis** → Avatar speaks with appropriate emotion
5. **WebRTC Stream** → User sees/hears avatar response

## Error Handling

### API Failures

**Hume AI:**
- Fallback to neutral emotion state
- Retry with exponential backoff
- Cache last known emotion

**HeyGen:**
- Fallback to text-only responses
- Reconnect WebRTC on failure
- Queue speech tasks

**OpenAI:**
- Use predefined response templates
- Graceful degradation to simple responses
- Log for manual review

### Rate Limiting

- Implement request queuing
- Respect API rate limits
- Use appropriate retry strategies
- Monitor usage quotas

## Security Considerations

### API Key Management

- Store keys in environment variables
- Never expose keys in frontend
- Use server-side proxy for all API calls
- Rotate keys regularly

### Data Privacy

- Process emotions in real-time
- Don't store personal video/audio
- Comply with privacy regulations
- Provide clear user consent

### WebRTC Security

- Use STUN/TURN servers securely
- Validate all peer connections
- Implement connection timeouts
- Monitor for abuse

## Performance Optimization

### Hume AI

- Batch process when possible
- Optimize frame capture rate
- Use appropriate compression
- Cache recent results

### HeyGen

- Maintain persistent connections
- Optimize video quality settings
- Use efficient audio codecs
- Monitor bandwidth usage

### OpenAI

- Use shorter context windows
- Implement response caching
- Optimize prompt engineering
- Monitor token usage

## Testing

### API Integration Tests

```javascript
describe('Hume AI Integration', () => {
  test('should detect emotions from video frame', async () => {
    const result = await humeClient.analyzeFrame(testFrame);
    expect(result.emotions).toBeDefined();
    expect(result.dominant.confidence).toBeGreaterThan(0);
  });
});
```

### Mock Services

For development and testing:
- Mock Hume AI responses
- Simulate HeyGen connections
- Use OpenAI test API

## Monitoring

### Metrics to Track

- API response times
- Error rates by service
- WebSocket connection stability
- User session duration
- Emotion detection accuracy

### Alerts

- API quota approaching limits
- High error rates
- Connection failures
- Performance degradation

## Cost Management

### API Usage Optimization

**Hume AI:**
- Reduce frame capture frequency
- Use lower resolution when possible
- Implement smart emotion change detection

**HeyGen:**
- Optimize session duration
- Use appropriate quality settings
- Monitor credit usage

**OpenAI:**
- Optimize prompt length
- Use GPT-3.5 when appropriate
- Implement response caching

### Budget Monitoring

- Set up usage alerts
- Track costs per user session
- Implement usage quotas
- Regular cost analysis