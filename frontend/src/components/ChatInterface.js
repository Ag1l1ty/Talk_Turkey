import React, { useState, useRef, useEffect } from 'react';

const ChatInterface = ({ sessionId, onSendMessage, lastMessage, isActive }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (lastMessage) {
      handleIncomingMessage(lastMessage);
    }
  }, [lastMessage]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleIncomingMessage = (message) => {
    if (message.type === 'avatar_response' || message.type === 'emotional_response') {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'avatar',
        text: message.text,
        timestamp: Date.now(),
        triggeredBy: message.triggeredBy || null
      }]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || !isActive || !sessionId) {
      return;
    }

    // Add user message to chat
    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputValue.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Send message to server
    onSendMessage(inputValue.trim());
    
    // Clear input and show typing indicator
    setInputValue('');
    setIsTyping(true);
    
    // Focus back on input
    inputRef.current?.focus();
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getMessageIcon = (message) => {
    if (message.type === 'user') {
      return '👤';
    }
    
    if (message.triggeredBy) {
      const emotionEmojis = {
        joy: '😄',
        sadness: '😢',
        anger: '😠',
        fear: '😨',
        surprise: '😲',
        disgust: '😖'
      };
      return emotionEmojis[message.triggeredBy.toLowerCase()] || '🤖';
    }
    
    return '🤖';
  };

  if (!isActive) {
    return (
      <div className="chat-container">
        <div className="loading-container">
          <p style={{ color: '#7f8c8d' }}>Start a session to begin chatting with the avatar</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      {/* Chat messages */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: '#7f8c8d',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '15px'
            }}>
              💬
            </div>
            <p>Start a conversation with the avatar!</p>
            <p style={{ fontSize: '14px', marginTop: '5px' }}>
              The avatar will respond based on your emotions and messages.
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.type === 'user' ? 'message-user' : 'message-avatar'}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  marginBottom: '15px'
                }}
              >
                {message.type === 'avatar' && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--gradient-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    flexShrink: 0
                  }}>
                    {getMessageIcon(message)}
                  </div>
                )}
                
                <div style={{
                  flex: 1,
                  background: message.type === 'user' 
                    ? 'linear-gradient(45deg, #3498DB, #2980B9)'
                    : 'rgba(255, 255, 255, 0.9)',
                  color: message.type === 'user' ? 'white' : '#2c3e50',
                  padding: '12px 16px',
                  borderRadius: '18px',
                  maxWidth: '80%',
                  marginLeft: message.type === 'user' ? 'auto' : '0',
                  marginRight: message.type === 'user' ? '0' : 'auto',
                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)'
                }}>
                  <p style={{ margin: 0, lineHeight: '1.4' }}>
                    {message.text}
                  </p>
                  
                  {message.triggeredBy && (
                    <div style={{
                      marginTop: '8px',
                      fontSize: '11px',
                      opacity: 0.7,
                      fontStyle: 'italic'
                    }}>
                      Responding to: {message.triggeredBy}
                    </div>
                  )}
                  
                  <div style={{
                    fontSize: '10px',
                    opacity: 0.6,
                    marginTop: '4px',
                    textAlign: message.type === 'user' ? 'right' : 'left'
                  }}>
                    {formatTimestamp(message.timestamp)}
                  </div>
                </div>

                {message.type === 'user' && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'linear-gradient(45deg, #27AE60, #2ECC71)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    flexShrink: 0
                  }}>
                    {getMessageIcon(message)}
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="message message-avatar" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                opacity: 0.7
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--gradient-accent)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px'
                }}>
                  🤖
                </div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: '12px 16px',
                  borderRadius: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <div className="loading" style={{ 
                    width: '12px', 
                    height: '12px',
                    border: '2px solid rgba(44, 62, 80, 0.3)',
                    borderTopColor: '#2c3e50'
                  }}></div>
                  <span style={{ color: '#7f8c8d', fontSize: '14px' }}>
                    Avatar is thinking...
                  </span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Chat input */}
      <form onSubmit={handleSendMessage} className="chat-input-container">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={sessionId ? "Type your message..." : "Start session to chat"}
          className="chat-input"
          disabled={!sessionId || !isActive}
          maxLength={500}
        />
        <button
          type="submit"
          className="button"
          disabled={!inputValue.trim() || !sessionId || !isActive || isTyping}
          style={{
            padding: '12px 20px',
            borderRadius: '25px',
            background: (!inputValue.trim() || !sessionId || !isActive || isTyping) 
              ? 'var(--powder-blue-2)' 
              : 'linear-gradient(45deg, #27AE60, #2ECC71)'
          }}
        >
          {isTyping ? '...' : '📤'}
        </button>
      </form>
      
      {/* Character count */}
      {inputValue && (
        <div style={{
          fontSize: '11px',
          color: '#7f8c8d',
          textAlign: 'right',
          marginTop: '5px'
        }}>
          {inputValue.length}/500
        </div>
      )}
    </div>
  );
};

export default ChatInterface;