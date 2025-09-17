const axios = require('axios');

class HeyGenClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.heygen.com/v1';
    this.streamingUrl = 'https://api.heygen.com/v1/streaming';
    this.sessions = new Map();
  }

  async createSession(config = {}) {
    try {
      const sessionConfig = {
        avatar_id: config.avatarId || process.env.HEYGEN_AVATAR_ID,
        voice_id: config.voiceId || process.env.HEYGEN_VOICE_ID,
        quality: config.quality || 'medium',
        ...config
      };

      const response = await axios.post(`${this.streamingUrl}/new`, sessionConfig, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      const sessionData = response.data.data;
      const sessionId = sessionData.session_id;
      
      this.sessions.set(sessionId, {
        id: sessionId,
        sessionUrl: sessionData.session_url,
        sdp: sessionData.sdp,
        ice_servers: sessionData.ice_servers,
        created_at: Date.now(),
        status: 'created'
      });

      return this.sessions.get(sessionId);
    } catch (error) {
      console.error('Error creating HeyGen session:', error.response?.data || error.message);
      throw new Error('Failed to create HeyGen session');
    }
  }

  async startSession(sessionId) {
    try {
      const response = await axios.post(`${this.streamingUrl}/start`, {
        session_id: sessionId
      }, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      const session = this.sessions.get(sessionId);
      if (session) {
        session.status = 'started';
        session.started_at = Date.now();
      }

      return response.data;
    } catch (error) {
      console.error('Error starting HeyGen session:', error.response?.data || error.message);
      throw new Error('Failed to start HeyGen session');
    }
  }

  async speak(sessionId, text, options = {}) {
    try {
      const speakConfig = {
        session_id: sessionId,
        text: text,
        task_type: options.taskType || 'TALK',
        ...options
      };

      const response = await axios.post(`${this.streamingUrl}/task`, speakConfig, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error making avatar speak:', error.response?.data || error.message);
      throw new Error('Failed to make avatar speak');
    }
  }

  async sendMessage(sessionId, message) {
    try {
      const response = await axios.post(`${this.streamingUrl}/task`, {
        session_id: sessionId,
        text: message,
        task_type: 'TALK'
      }, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error sending message to avatar:', error.response?.data || error.message);
      throw new Error('Failed to send message to avatar');
    }
  }

  async interrupt(sessionId) {
    try {
      const response = await axios.post(`${this.streamingUrl}/interrupt`, {
        session_id: sessionId
      }, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error interrupting avatar:', error.response?.data || error.message);
      throw new Error('Failed to interrupt avatar');
    }
  }

  async closeSession(sessionId) {
    try {
      const response = await axios.post(`${this.streamingUrl}/stop`, {
        session_id: sessionId
      }, {
        headers: {
          'X-API-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      // Remove from local sessions
      const session = this.sessions.get(sessionId);
      if (session) {
        session.status = 'closed';
        session.closed_at = Date.now();
      }

      return response.data;
    } catch (error) {
      console.error('Error closing HeyGen session:', error.response?.data || error.message);
      throw new Error('Failed to close HeyGen session');
    }
  }

  async getSessionStatus(sessionId) {
    try {
      const response = await axios.get(`${this.streamingUrl}/${sessionId}`, {
        headers: {
          'X-API-Key': this.apiKey
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error getting session status:', error.response?.data || error.message);
      throw new Error('Failed to get session status');
    }
  }

  async listAvatars() {
    try {
      const response = await axios.get(`${this.baseUrl}/avatar/list`, {
        headers: {
          'X-API-Key': this.apiKey
        }
      });

      return response.data.data.avatars;
    } catch (error) {
      console.error('Error listing avatars:', error.response?.data || error.message);
      throw new Error('Failed to list avatars');
    }
  }

  async listVoices() {
    try {
      const response = await axios.get(`${this.baseUrl}/voice/list`, {
        headers: {
          'X-API-Key': this.apiKey
        }
      });

      return response.data.data.voices;
    } catch (error) {
      console.error('Error listing voices:', error.response?.data || error.message);
      throw new Error('Failed to list voices');
    }
  }

  getSession(sessionId) {
    return this.sessions.get(sessionId);
  }

  getAllSessions() {
    return Array.from(this.sessions.values());
  }

  cleanupExpiredSessions(maxAge = 3600000) { // 1 hour default
    const now = Date.now();
    const expiredSessions = [];

    for (const [sessionId, session] of this.sessions.entries()) {
      if (now - session.created_at > maxAge) {
        expiredSessions.push(sessionId);
      }
    }

    // Close and remove expired sessions
    expiredSessions.forEach(async (sessionId) => {
      try {
        await this.closeSession(sessionId);
        this.sessions.delete(sessionId);
      } catch (error) {
        console.error(`Error cleaning up session ${sessionId}:`, error.message);
      }
    });

    return expiredSessions;
  }

  // Utility method to format text for better speech synthesis
  formatTextForSpeech(text, emotion = null) {
    let formattedText = text.trim();

    // Add pauses for better natural speech
    formattedText = formattedText.replace(/\./g, '.<break time="0.5s"/>');
    formattedText = formattedText.replace(/,/g, ',<break time="0.3s"/>');
    
    // Adjust speaking style based on detected emotion
    if (emotion) {
      switch (emotion.toLowerCase()) {
        case 'joy':
        case 'excitement':
          formattedText = `<prosody rate="fast" pitch="high">${formattedText}</prosody>`;
          break;
        case 'sadness':
        case 'disappointment':
          formattedText = `<prosody rate="slow" pitch="low">${formattedText}</prosody>`;
          break;
        case 'anger':
        case 'frustration':
          formattedText = `<prosody rate="fast" pitch="high" volume="loud">${formattedText}</prosody>`;
          break;
        case 'calmness':
        case 'contentment':
          formattedText = `<prosody rate="medium" pitch="medium">${formattedText}</prosody>`;
          break;
        default:
          // Keep original formatting
          break;
      }
    }

    return formattedText;
  }
}

module.exports = HeyGenClient;