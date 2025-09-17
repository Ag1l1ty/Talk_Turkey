import React from 'react';

const EmotionDisplay = ({ emotions }) => {
  if (!emotions) {
    return (
      <div className="emotion-section">
        <h4 style={{ color: '#2c3e50', marginBottom: '15px' }}>Emotions Detected</h4>
        <p style={{ color: '#7f8c8d' }}>No emotions detected yet...</p>
      </div>
    );
  }

  const getEmotionEmoji = (emotionName) => {
    const emojiMap = {
      joy: '😄',
      happiness: '😊',
      sadness: '😢',
      anger: '😠',
      fear: '😨',
      surprise: '😲',
      disgust: '😖',
      contempt: '😤',
      neutral: '😐',
      excitement: '🤩',
      amusement: '😆',
      contentment: '😌',
      disappointment: '😞',
      embarrassment: '😳',
      pride: '😌',
      relief: '😅',
      shame: '😔',
      confusion: '😕',
      concentration: '🤔',
      determination: '😤'
    };
    
    return emojiMap[emotionName.toLowerCase()] || '😐';
  };

  const getIntensityColor = (intensity) => {
    switch (intensity) {
      case 'high':
        return '#E74C3C';
      case 'medium':
        return '#F39C12';
      case 'low':
        return '#27AE60';
      default:
        return '#95A5A6';
    }
  };

  const getConfidenceBarWidth = (confidence) => {
    return Math.min(confidence * 100, 100);
  };

  return (
    <div className="emotion-section" style={{ marginTop: '20px' }}>
      <h4 style={{ 
        color: '#2c3e50', 
        marginBottom: '15px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        🎭 Emotions Detected
        {emotions.face_detected === false && (
          <span style={{
            fontSize: '12px',
            color: '#E74C3C',
            background: 'rgba(231, 76, 60, 0.1)',
            padding: '2px 8px',
            borderRadius: '10px'
          }}>
            No face detected
          </span>
        )}
      </h4>

      {emotions.dominant && (
        <div style={{
          background: 'var(--gradient-card)',
          padding: '15px',
          borderRadius: '15px',
          border: '2px solid var(--powder-blue)',
          marginBottom: '15px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>
                {getEmotionEmoji(emotions.dominant.name)}
              </span>
              <div>
                <h5 style={{ 
                  color: '#2c3e50', 
                  margin: 0,
                  textTransform: 'capitalize',
                  fontSize: '16px'
                }}>
                  {emotions.dominant.name}
                </h5>
                <p style={{ 
                  color: '#7f8c8d', 
                  margin: 0,
                  fontSize: '12px'
                }}>
                  Dominant emotion
                </p>
              </div>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <div style={{
                color: getIntensityColor(emotions.intensity),
                fontWeight: '600',
                fontSize: '14px',
                textTransform: 'uppercase'
              }}>
                {emotions.intensity}
              </div>
              <div style={{
                color: '#7f8c8d',
                fontSize: '12px'
              }}>
                {(emotions.dominant.confidence * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Confidence bar */}
          <div style={{
            width: '100%',
            height: '6px',
            background: 'rgba(175, 184, 210, 0.3)',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${getConfidenceBarWidth(emotions.dominant.confidence)}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${getIntensityColor(emotions.intensity)}, ${getIntensityColor(emotions.intensity)}aa)`,
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      )}

      {emotions.secondary && emotions.secondary.length > 0 && (
        <div>
          <h6 style={{ 
            color: '#2c3e50', 
            marginBottom: '10px',
            fontSize: '14px'
          }}>
            Secondary Emotions
          </h6>
          <div className="emotion-display">
            {emotions.secondary.map((emotion, index) => (
              <div 
                key={index}
                className="emotion-tag"
                style={{
                  background: 'rgba(175, 184, 210, 0.2)',
                  border: '1px solid rgba(175, 184, 210, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px'
                }}
              >
                <span>{getEmotionEmoji(emotion.name)}</span>
                <span style={{ textTransform: 'capitalize' }}>
                  {emotion.name}
                </span>
                <span style={{ 
                  color: '#7f8c8d',
                  fontSize: '11px'
                }}>
                  {(emotion.confidence * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timestamp */}
      <div style={{
        marginTop: '15px',
        padding: '8px',
        background: 'rgba(175, 184, 210, 0.1)',
        borderRadius: '8px',
        fontSize: '11px',
        color: '#7f8c8d',
        textAlign: 'center'
      }}>
        Last updated: {new Date(emotions.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
};

export default EmotionDisplay;