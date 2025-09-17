const WebSocket = require('ws');
const axios = require('axios');

class HumeClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.hume.ai/v0';
    this.wsUrl = 'wss://api.hume.ai/v0/stream/models';
    this.connections = new Map();
  }

  async startStream() {
    try {
      const ws = new WebSocket(this.wsUrl, {
        headers: {
          'X-Hume-Api-Key': this.apiKey
        }
      });

      return new Promise((resolve, reject) => {
        ws.on('open', () => {
          // Configure stream for facial expressions and prosody
          const config = {
            models: {
              face: {
                identify_faces: false
              },
              prosody: {
                granularity: "utterance"
              },
              language: {
                granularity: "utterance"
              }
            }
          };
          
          ws.send(JSON.stringify(config));
          
          const connectionId = Date.now().toString();
          this.connections.set(connectionId, ws);
          
          resolve({
            id: connectionId,
            ws: ws
          });
        });

        ws.on('error', (error) => {
          console.error('Hume WebSocket error:', error);
          reject(error);
        });

        ws.on('message', (data) => {
          try {
            const response = JSON.parse(data);
            this.handleStreamResponse(response);
          } catch (error) {
            console.error('Error parsing Hume response:', error);
          }
        });
      });
    } catch (error) {
      console.error('Failed to start Hume stream:', error);
      throw error;
    }
  }

  async analyzeFrame(frameData) {
    try {
      // Convert frame data to base64 if needed
      const base64Frame = this.ensureBase64(frameData);
      
      const response = await axios.post(`${this.baseUrl}/batch/jobs`, {
        models: {
          face: {}
        },
        files: [{
          data: base64Frame,
          content_type: "image/jpeg"
        }]
      }, {
        headers: {
          'X-Hume-Api-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return this.processFaceResponse(response.data);
    } catch (error) {
      console.error('Error analyzing frame:', error);
      throw error;
    }
  }

  async analyzeProsody(audioData) {
    try {
      const base64Audio = this.ensureBase64(audioData);
      
      const response = await axios.post(`${this.baseUrl}/batch/jobs`, {
        models: {
          prosody: {}
        },
        files: [{
          data: base64Audio,
          content_type: "audio/wav"
        }]
      }, {
        headers: {
          'X-Hume-Api-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return this.processProsodyResponse(response.data);
    } catch (error) {
      console.error('Error analyzing prosody:', error);
      throw error;
    }
  }

  async analyzeText(text) {
    try {
      const response = await axios.post(`${this.baseUrl}/batch/jobs`, {
        models: {
          language: {}
        },
        text: [text]
      }, {
        headers: {
          'X-Hume-Api-Key': this.apiKey,
          'Content-Type': 'application/json'
        }
      });

      return this.processLanguageResponse(response.data);
    } catch (error) {
      console.error('Error analyzing text:', error);
      throw error;
    }
  }

  handleStreamResponse(response) {
    // Handle real-time responses from Hume API
    if (response.face) {
      this.processFaceResponse(response.face);
    }
    
    if (response.prosody) {
      this.processProsodyResponse(response.prosody);
    }
    
    if (response.language) {
      this.processLanguageResponse(response.language);
    }
  }

  processFaceResponse(faceData) {
    if (!faceData.predictions || faceData.predictions.length === 0) {
      return { emotions: [], confidence: 0 };
    }

    const prediction = faceData.predictions[0];
    const emotions = prediction.emotions || [];
    
    // Sort emotions by score to find dominant one
    const sortedEmotions = emotions.sort((a, b) => b.score - a.score);
    
    return {
      emotions: sortedEmotions.slice(0, 5), // Top 5 emotions
      dominant: sortedEmotions[0],
      timestamp: Date.now(),
      face_detected: prediction.face_detected !== false
    };
  }

  processProsodyResponse(prosodyData) {
    if (!prosodyData.predictions || prosodyData.predictions.length === 0) {
      return { emotions: [], confidence: 0 };
    }

    const prediction = prosodyData.predictions[0];
    const emotions = prediction.emotions || [];
    
    const sortedEmotions = emotions.sort((a, b) => b.score - a.score);
    
    return {
      emotions: sortedEmotions.slice(0, 5),
      dominant: sortedEmotions[0],
      timestamp: Date.now()
    };
  }

  processLanguageResponse(languageData) {
    if (!languageData.predictions || languageData.predictions.length === 0) {
      return { emotions: [], confidence: 0 };
    }

    const prediction = languageData.predictions[0];
    const emotions = prediction.emotions || [];
    
    const sortedEmotions = emotions.sort((a, b) => b.score - a.score);
    
    return {
      emotions: sortedEmotions.slice(0, 5),
      dominant: sortedEmotions[0],
      text: prediction.text,
      timestamp: Date.now()
    };
  }

  ensureBase64(data) {
    if (typeof data === 'string') {
      // Check if it's already base64
      if (data.startsWith('data:')) {
        return data.split(',')[1];
      }
      return data;
    }
    
    // Convert buffer to base64
    if (Buffer.isBuffer(data)) {
      return data.toString('base64');
    }
    
    // Convert array buffer to base64
    if (data instanceof ArrayBuffer) {
      return Buffer.from(data).toString('base64');
    }
    
    return data;
  }

  async closeStream(connection) {
    if (connection && connection.ws) {
      connection.ws.close();
      this.connections.delete(connection.id);
    }
  }

  getConnectionStatus(connectionId) {
    const connection = this.connections.get(connectionId);
    return connection ? connection.ws.readyState : null;
  }
}

module.exports = HumeClient;