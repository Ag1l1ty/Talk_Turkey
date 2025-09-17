class EmotionProcessor {
  constructor() {
    // No need for OpenAI - HeyGen avatar handles conversation
    // We just process emotions and create context for the avatar
    
    // Emotion mappings and thresholds
    this.emotionThresholds = {
      high: 0.7,
      medium: 0.4,
      low: 0.2
    };
    
    // Empathetic response templates
    this.responseTemplates = {
      joy: [
        "I can see you're feeling really happy! That's wonderful to see.",
        "Your joy is contagious! What's bringing you such happiness?",
        "I love seeing that bright smile! You seem to be in a great mood."
      ],
      sadness: [
        "I notice you seem a bit down. I'm here if you'd like to talk about it.",
        "It looks like something might be troubling you. Would you like to share what's on your mind?",
        "I can sense some sadness. Remember that it's okay to feel this way, and I'm here to listen."
      ],
      anger: [
        "I can see you might be feeling frustrated. Take a deep breath with me.",
        "It seems like something has upset you. Would you like to talk through what's bothering you?",
        "I notice some tension. Sometimes it helps to express what's making you feel this way."
      ],
      fear: [
        "I sense you might be feeling anxious or worried. You're safe here with me.",
        "It seems like something might be concerning you. I'm here to support you.",
        "I can see some worry in your expression. Would it help to talk about what's on your mind?"
      ],
      surprise: [
        "Oh! You look surprised! What caught you off guard?",
        "I can see that took you by surprise! Tell me more about what happened.",
        "That expression says it all - you weren't expecting that!"
      ],
      disgust: [
        "I can see something doesn't sit well with you. What's bothering you?",
        "It looks like something has really put you off. Want to share what's troubling you?",
        "I notice you seem uncomfortable with something. I'm here to listen."
      ],
      neutral: [
        "How are you feeling right now? I'm here to chat about whatever's on your mind.",
        "I'm picking up a calm energy from you. What would you like to talk about?",
        "You seem thoughtful. Is there anything particular you'd like to discuss?"
      ]
    };
  }

  processFacialEmotions(emotionData) {
    if (!emotionData || !emotionData.emotions || emotionData.emotions.length === 0) {
      return {
        dominant: { name: 'neutral', confidence: 0 },
        secondary: [],
        intensity: 'low',
        timestamp: Date.now()
      };
    }

    const emotions = emotionData.emotions;
    const dominant = emotions[0];
    const secondary = emotions.slice(1, 3);
    
    return {
      dominant: {
        name: dominant.name,
        confidence: dominant.score
      },
      secondary: secondary.map(e => ({
        name: e.name,
        confidence: e.score
      })),
      intensity: this.getIntensity(dominant.score),
      timestamp: Date.now(),
      face_detected: emotionData.face_detected
    };
  }

  processProsody(prosodyData) {
    if (!prosodyData || !prosodyData.emotions || prosodyData.emotions.length === 0) {
      return {
        dominant: { name: 'neutral', confidence: 0 },
        secondary: [],
        intensity: 'low',
        timestamp: Date.now()
      };
    }

    const emotions = prosodyData.emotions;
    const dominant = emotions[0];
    const secondary = emotions.slice(1, 3);
    
    return {
      dominant: {
        name: dominant.name,
        confidence: dominant.score
      },
      secondary: secondary.map(e => ({
        name: e.name,
        confidence: e.score
      })),
      intensity: this.getIntensity(dominant.score),
      timestamp: Date.now()
    };
  }

  getIntensity(confidence) {
    if (confidence >= this.emotionThresholds.high) return 'high';
    if (confidence >= this.emotionThresholds.medium) return 'medium';
    return 'low';
  }

  createEmotionalContext(userText, facialEmotion, textEmotion) {
    // Create rich emotional context for HeyGen avatar
    const emotionContext = this.buildEmotionContext(facialEmotion, textEmotion);
    
    // Format the message with emotional context for the avatar
    const contextualMessage = {
      text: userText,
      emotions: {
        facial: facialEmotion,
        text: textEmotion,
        dominant: facialEmotion?.dominant || textEmotion?.dominant,
        intensity: facialEmotion?.intensity || 'medium'
      },
      context: emotionContext,
      timestamp: Date.now()
    };
    
    return contextualMessage;
  }

  formatMessageForAvatar(userText, emotionData) {
    // Format message to include emotional context that HeyGen avatar can understand
    const dominant = emotionData?.dominant;
    const intensity = emotionData?.intensity || 'medium';
    
    if (!dominant) {
      return userText;
    }
    
    // Add emotional context prefix to help avatar understand user's state
    const emotionPrefix = this.getEmotionPrefix(dominant.name, intensity);
    return `${emotionPrefix} ${userText}`;
  }

  getEmotionPrefix(emotionName, intensity) {
    const prefixes = {
      joy: {
        high: "[User is very happy]",
        medium: "[User is pleased]",
        low: "[User is content]"
      },
      sadness: {
        high: "[User is very sad]",
        medium: "[User seems down]", 
        low: "[User is a bit sad]"
      },
      anger: {
        high: "[User is very angry]",
        medium: "[User is frustrated]",
        low: "[User is annoyed]"
      },
      fear: {
        high: "[User is very anxious]",
        medium: "[User is worried]",
        low: "[User is concerned]"
      },
      surprise: {
        high: "[User is shocked]",
        medium: "[User is surprised]",
        low: "[User is curious]"
      },
      disgust: {
        high: "[User is disgusted]",
        medium: "[User is uncomfortable]",
        low: "[User dislikes this]"
      },
      neutral: {
        high: "[User is calm]",
        medium: "[User is neutral]",
        low: "[User is relaxed]"
      }
    };
    
    const emotionPrefixes = prefixes[emotionName.toLowerCase()] || prefixes.neutral;
    return emotionPrefixes[intensity] || emotionPrefixes.medium;
  }

  generateEmotionalTrigger(emotion) {
    // Generate a contextual message for the avatar based on detected emotion
    const emotionName = emotion.dominant.name.toLowerCase();
    const intensity = emotion.intensity;
    const confidence = emotion.dominant.confidence;
    
    // Create a contextual prompt that the HeyGen avatar can understand
    const emotionalTrigger = {
      type: 'emotional_state_detected',
      emotion: emotionName,
      intensity: intensity,
      confidence: confidence,
      message: this.getEmotionalMessage(emotionName, intensity),
      timestamp: Date.now()
    };
    
    return emotionalTrigger;
  }

  getEmotionalMessage(emotionName, intensity) {
    // Messages that can be sent to the avatar to trigger appropriate responses
    const messages = {
      joy: {
        high: "I can see you're really happy! That's wonderful!",
        medium: "You seem to be in a good mood today!",
        low: "I notice a smile - that's nice to see!"
      },
      sadness: {
        high: "I can see you're feeling really down. I'm here for you.",
        medium: "You seem a bit sad. Want to talk about it?",
        low: "I notice you might be feeling a little down."
      },
      anger: {
        high: "I can see you're really upset. Let's talk through this.",
        medium: "You seem frustrated. What's bothering you?",
        low: "I sense some frustration. How can I help?"
      },
      fear: {
        high: "I can see you're really worried. You're safe here with me.",
        medium: "You seem anxious. Take a deep breath.",
        low: "I notice some concern. What's on your mind?"
      },
      surprise: {
        high: "Wow! You look really surprised! What happened?",
        medium: "That caught you off guard, didn't it?",
        low: "Something seems to have surprised you!"
      },
      neutral: {
        high: "You seem very calm and centered.",
        medium: "How are you feeling right now?",
        low: "You appear relaxed. What's on your mind?"
      }
    };
    
    const emotionMessages = messages[emotionName] || messages.neutral;
    return emotionMessages[intensity] || emotionMessages.medium;
  }

  getFallbackResponse(emotion) {
    const emotionName = emotion?.dominant?.name?.toLowerCase() || 'neutral';
    const templates = this.responseTemplates[emotionName] || this.responseTemplates.neutral;
    const randomIndex = Math.floor(Math.random() * templates.length);
    return templates[randomIndex];
  }

  buildEmotionContext(facialEmotion, textEmotion) {
    let context = '';
    
    if (facialEmotion && facialEmotion.dominant) {
      context += `Facial expression: ${facialEmotion.dominant.name} (${facialEmotion.intensity} intensity)\\n`;
    }
    
    if (textEmotion && textEmotion.dominant) {
      context += `Text emotion: ${textEmotion.dominant.name} (confidence: ${textEmotion.dominant.confidence.toFixed(2)})\\n`;
    }
    
    if (facialEmotion && textEmotion) {
      const emotionAlignment = this.checkEmotionAlignment(facialEmotion, textEmotion);
      context += `Emotion alignment: ${emotionAlignment}\\n`;
    }
    
    return context;
  }

  checkEmotionAlignment(facialEmotion, textEmotion) {
    if (!facialEmotion.dominant || !textEmotion.dominant) {
      return 'unknown';
    }
    
    const facial = facialEmotion.dominant.name.toLowerCase();
    const text = textEmotion.dominant.name.toLowerCase();
    
    // Simple emotion category mapping
    const positiveEmotions = ['joy', 'excitement', 'contentment', 'amusement'];
    const negativeEmotions = ['sadness', 'anger', 'fear', 'disgust', 'disappointment'];
    const neutralEmotions = ['neutral', 'calmness', 'contemplation'];
    
    const facialCategory = this.getEmotionCategory(facial, positiveEmotions, negativeEmotions, neutralEmotions);
    const textCategory = this.getEmotionCategory(text, positiveEmotions, negativeEmotions, neutralEmotions);
    
    if (facialCategory === textCategory) {
      return 'aligned';
    } else if (facialCategory === 'neutral' || textCategory === 'neutral') {
      return 'partially_aligned';
    } else {
      return 'conflicted';
    }
  }

  getEmotionCategory(emotion, positive, negative, neutral) {
    if (positive.includes(emotion)) return 'positive';
    if (negative.includes(emotion)) return 'negative';
    if (neutral.includes(emotion)) return 'neutral';
    return 'unknown';
  }

  // Method to combine multiple emotion sources for more accurate reading
  combineEmotionSources(facial, prosody, text) {
    const sources = [facial, prosody, text].filter(source => source && source.dominant);
    
    if (sources.length === 0) {
      return {
        dominant: { name: 'neutral', confidence: 0 },
        confidence: 'low',
        sources_used: 0
      };
    }
    
    // Weight facial expressions higher for real-time feedback
    const weights = { facial: 0.5, prosody: 0.3, text: 0.2 };
    const emotionScores = {};
    
    sources.forEach((source, index) => {
      const sourceType = ['facial', 'prosody', 'text'][index];
      const weight = weights[sourceType] || 0.33;
      
      source.dominant && (emotionScores[source.dominant.name] = 
        (emotionScores[source.dominant.name] || 0) + (source.dominant.confidence * weight));
    });
    
    // Find highest scored emotion
    const dominantEmotion = Object.entries(emotionScores)
      .sort(([,a], [,b]) => b - a)[0];
    
    return {
      dominant: {
        name: dominantEmotion[0],
        confidence: dominantEmotion[1]
      },
      confidence: this.getIntensity(dominantEmotion[1]),
      sources_used: sources.length,
      raw_scores: emotionScores
    };
  }
}

module.exports = EmotionProcessor;