const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const HumeClient = require('./services/humeClient');
const HeyGenClient = require('./services/heygenClient');
const EmotionProcessor = require('./services/emotionProcessor');

const app = express();
const PORT = process.env.PORT || 3001;
const WS_PORT = process.env.WS_PORT || 3002;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Initialize services
const humeClient = new HumeClient(process.env.HUME_API_KEY);
const heygenClient = new HeyGenClient(process.env.HEYGEN_API_KEY);
const emotionProcessor = new EmotionProcessor();

// WebSocket server for real-time communication
const wss = new WebSocket.Server({ port: WS_PORT });

class EmotionAvatarServer {
  constructor() {
    this.sessions = new Map();
    this.setupWebSocketHandlers();
  }

  setupWebSocketHandlers() {
    wss.on('connection', (ws) => {
      const sessionId = uuidv4();
      console.log(`New connection: ${sessionId}`);
      
      this.sessions.set(sessionId, {
        ws,
        humeConnection: null,
        heygenSession: null,
        lastEmotion: null
      });

      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data);
          await this.handleMessage(sessionId, message);
        } catch (error) {
          console.error('Error handling message:', error);
          ws.send(JSON.stringify({ 
            type: 'error', 
            message: 'Failed to process message' 
          }));
        }
      });

      ws.on('close', () => {
        console.log(`Connection closed: ${sessionId}`);
        this.cleanupSession(sessionId);
      });

      // Send session ID to client
      ws.send(JSON.stringify({ 
        type: 'session_created', 
        sessionId 
      }));
    });
  }

  async handleMessage(sessionId, message) {
    const session = this.sessions.get(sessionId);
    if (!session) return;

    switch (message.type) {
      case 'start_session':
        await this.startEmotionAnalysis(sessionId);
        await this.initializeAvatar(sessionId);
        break;
      
      case 'video_frame':
        await this.processVideoFrame(sessionId, message.data);
        break;
      
      case 'audio_chunk':
        await this.processAudioChunk(sessionId, message.data);
        break;
      
      case 'user_message':
        await this.processUserMessage(sessionId, message.text);
        break;
      
      case 'stop_session':
        await this.stopSession(sessionId);
        break;
    }
  }

  async startEmotionAnalysis(sessionId) {
    const session = this.sessions.get(sessionId);
    try {
      session.humeConnection = await humeClient.startStream();
      session.ws.send(JSON.stringify({ 
        type: 'emotion_analysis_started' 
      }));
    } catch (error) {
      console.error('Failed to start emotion analysis:', error);
      session.ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Failed to start emotion analysis' 
      }));
    }
  }

  async initializeAvatar(sessionId) {
    const session = this.sessions.get(sessionId);
    try {
      session.heygenSession = await heygenClient.createSession({
        avatarId: process.env.HEYGEN_AVATAR_ID,
        voiceId: process.env.HEYGEN_VOICE_ID
      });
      
      session.ws.send(JSON.stringify({ 
        type: 'avatar_initialized',
        sessionUrl: session.heygenSession.sessionUrl
      }));
    } catch (error) {
      console.error('Failed to initialize avatar:', error);
      session.ws.send(JSON.stringify({ 
        type: 'error', 
        message: 'Failed to initialize avatar' 
      }));
    }
  }

  async processVideoFrame(sessionId, frameData) {
    const session = this.sessions.get(sessionId);
    if (!session.humeConnection) return;

    try {
      const emotions = await humeClient.analyzeFrame(frameData);
      const processedEmotion = emotionProcessor.processFacialEmotions(emotions);
      
      session.lastEmotion = processedEmotion;
      session.ws.send(JSON.stringify({ 
        type: 'emotion_detected', 
        emotions: processedEmotion 
      }));
      
      // Trigger avatar response based on emotion change
      if (this.shouldRespondToEmotion(session, processedEmotion)) {
        await this.generateEmotionalResponse(sessionId, processedEmotion);
      }
    } catch (error) {
      console.error('Error processing video frame:', error);
    }
  }

  async processAudioChunk(sessionId, audioData) {
    const session = this.sessions.get(sessionId);
    if (!session.humeConnection) return;

    try {
      const prosody = await humeClient.analyzeProsody(audioData);
      const processedProsody = emotionProcessor.processProsody(prosody);
      
      session.ws.send(JSON.stringify({ 
        type: 'prosody_detected', 
        prosody: processedProsody 
      }));
    } catch (error) {
      console.error('Error processing audio chunk:', error);
    }
  }

  async processUserMessage(sessionId, text) {
    const session = this.sessions.get(sessionId);
    
    try {
      // Analyze text emotions
      const textEmotions = await humeClient.analyzeText(text);
      
      // Create emotional context for the message
      const emotionalContext = emotionProcessor.createEmotionalContext(
        text, 
        session.lastEmotion, 
        textEmotions
      );
      
      // Format message with emotional context for HeyGen avatar
      const contextualMessage = emotionProcessor.formatMessageForAvatar(
        text, 
        emotionalContext.emotions
      );
      
      // Send contextual message to avatar
      if (session.heygenSession) {
        await heygenClient.speak(session.heygenSession.id, contextualMessage);
      }
      
      session.ws.send(JSON.stringify({ 
        type: 'avatar_response', 
        text: contextualMessage,
        emotionalContext: emotionalContext
      }));
    } catch (error) {
      console.error('Error processing user message:', error);
    }
  }

  shouldRespondToEmotion(session, currentEmotion) {
    if (!session.lastEmotion) return false;
    
    // Logic to determine if emotion change is significant enough for response
    const emotionThreshold = 0.3;
    const dominantEmotion = currentEmotion.dominant;
    const lastDominant = session.lastEmotion.dominant;
    
    return dominantEmotion.name !== lastDominant.name && 
           dominantEmotion.confidence > emotionThreshold;
  }

  async generateEmotionalResponse(sessionId, emotion) {
    const session = this.sessions.get(sessionId);
    
    try {
      // Generate emotional trigger for avatar
      const emotionalTrigger = emotionProcessor.generateEmotionalTrigger(emotion);
      
      if (session.heygenSession) {
        // Send emotional context message to avatar
        await heygenClient.speak(session.heygenSession.id, emotionalTrigger.message);
      }
      
      session.ws.send(JSON.stringify({ 
        type: 'emotional_response', 
        text: emotionalTrigger.message,
        triggeredBy: emotion.dominant.name,
        emotionalTrigger: emotionalTrigger
      }));
    } catch (error) {
      console.error('Error generating emotional response:', error);
    }
  }

  async stopSession(sessionId) {
    const session = this.sessions.get(sessionId);
    
    if (session.humeConnection) {
      await humeClient.closeStream(session.humeConnection);
    }
    
    if (session.heygenSession) {
      await heygenClient.closeSession(session.heygenSession.id);
    }
    
    session.ws.send(JSON.stringify({ type: 'session_stopped' }));
  }

  cleanupSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (session) {
      this.stopSession(sessionId);
      this.sessions.delete(sessionId);
    }
  }
}

// Initialize the emotion avatar server
const emotionAvatarServer = new EmotionAvatarServer();

// Start HTTP server
app.listen(PORT, () => {
  console.log(`HTTP Server running on port ${PORT}`);
  console.log(`WebSocket Server running on port ${WS_PORT}`);
});

module.exports = app;