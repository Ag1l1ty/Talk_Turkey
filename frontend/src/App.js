import React, { useState, useEffect } from 'react';
import VideoCapture from './components/VideoCapture';
import AvatarDisplay from './components/AvatarDisplay';
import EmotionDisplay from './components/EmotionDisplay';
import ChatInterface from './components/ChatInterface';
import ConnectionStatus from './components/ConnectionStatus';
import { useWebSocket } from './hooks/useWebSocket';
import { useCamera } from './hooks/useCamera';
import './App.css';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [emotions, setEmotions] = useState(null);
  const [avatarReady, setAvatarReady] = useState(false);
  const [isSessionActive, setIsSessionActive] = useState(false);

  const {
    isConnected,
    connect,
    disconnect,
    sendMessage,
    lastMessage
  } = useWebSocket('ws://localhost:3002');

  const {
    stream,
    isStreaming,
    startCamera,
    stopCamera,
    error: cameraError
  } = useCamera();

  useEffect(() => {
    if (lastMessage) {
      handleWebSocketMessage(lastMessage);
    }
  }, [lastMessage]);

  const handleWebSocketMessage = (message) => {
    switch (message.type) {
      case 'session_created':
        setSessionId(message.sessionId);
        break;
      
      case 'emotion_detected':
        setEmotions(message.emotions);
        break;
      
      case 'avatar_initialized':
        setAvatarReady(true);
        break;
      
      case 'avatar_response':
      case 'emotional_response':
        // Handle avatar responses in ChatInterface
        break;
      
      case 'error':
        console.error('WebSocket error:', message.message);
        break;
    }
  };

  const startSession = async () => {
    try {
      if (!isConnected) {
        await connect();
      }
      
      await startCamera();
      
      sendMessage({
        type: 'start_session'
      });
      
      setIsSessionActive(true);
    } catch (error) {
      console.error('Failed to start session:', error);
    }
  };

  const stopSession = async () => {
    try {
      sendMessage({
        type: 'stop_session'
      });
      
      stopCamera();
      setIsSessionActive(false);
      setAvatarReady(false);
      setEmotions(null);
    } catch (error) {
      console.error('Failed to stop session:', error);
    }
  };

  const sendChatMessage = (message) => {
    if (sessionId && isSessionActive) {
      sendMessage({
        type: 'user_message',
        text: message
      });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>Talk Turkey Avatar</h1>
          <p>Interactive avatar that reads your emotions and body language</p>
          <ConnectionStatus 
            isConnected={isConnected}
            sessionId={sessionId}
            avatarReady={avatarReady}
          />
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="main-grid">
            {/* User Video and Controls */}
            <div className="user-section card">
              <h3>Your Video</h3>
              <VideoCapture
                stream={stream}
                isStreaming={isStreaming}
                sessionId={sessionId}
                sendMessage={sendMessage}
                error={cameraError}
              />
              
              <div className="controls">
                {!isSessionActive ? (
                  <button 
                    className="button start-button"
                    onClick={startSession}
                    disabled={isConnected && !sessionId}
                  >
                    {isConnected ? 'Start Session' : 'Connecting...'}
                  </button>
                ) : (
                  <button 
                    className="button stop-button"
                    onClick={stopSession}
                  >
                    Stop Session
                  </button>
                )}
              </div>

              {emotions && (
                <EmotionDisplay emotions={emotions} />
              )}
            </div>

            {/* Avatar Display */}
            <div className="avatar-section card">
              <h3>Avatar</h3>
              <AvatarDisplay
                sessionId={sessionId}
                isReady={avatarReady}
                isActive={isSessionActive}
              />
            </div>

            {/* Chat Interface */}
            <div className="chat-section card">
              <h3>Conversation</h3>
              <ChatInterface
                sessionId={sessionId}
                onSendMessage={sendChatMessage}
                lastMessage={lastMessage}
                isActive={isSessionActive}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>Powered by Hume AI & HeyGen</p>
        </div>
      </footer>
    </div>
  );
}

export default App;