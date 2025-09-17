import React, { useRef, useEffect, useState } from 'react';

const AvatarDisplay = ({ sessionId, isReady, isActive }) => {
  const videoRef = useRef(null);
  const [avatarStatus, setAvatarStatus] = useState('initializing');
  const [rtcConnection, setRtcConnection] = useState(null);

  useEffect(() => {
    if (isReady && sessionId) {
      initializeAvatarStream();
    }

    return () => {
      cleanupConnection();
    };
  }, [isReady, sessionId]);

  const initializeAvatarStream = async () => {
    try {
      setAvatarStatus('connecting');
      
      // Initialize WebRTC connection for HeyGen avatar
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });

      // Handle incoming stream from HeyGen
      pc.ontrack = (event) => {
        if (videoRef.current && event.streams[0]) {
          videoRef.current.srcObject = event.streams[0];
          setAvatarStatus('connected');
        }
      };

      pc.oniceconnectionstatechange = () => {
        console.log('ICE connection state:', pc.iceConnectionState);
        if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
          setAvatarStatus('connected');
        } else if (pc.iceConnectionState === 'disconnected' || pc.iceConnectionState === 'failed') {
          setAvatarStatus('disconnected');
        }
      };

      setRtcConnection(pc);

      // In a real implementation, you would:
      // 1. Get SDP offer from HeyGen API
      // 2. Set remote description
      // 3. Create answer and send back to HeyGen
      // For now, we'll simulate a connected state
      
      setTimeout(() => {
        setAvatarStatus('connected');
      }, 2000);

    } catch (error) {
      console.error('Error initializing avatar stream:', error);
      setAvatarStatus('error');
    }
  };

  const cleanupConnection = () => {
    if (rtcConnection) {
      rtcConnection.close();
      setRtcConnection(null);
    }
    setAvatarStatus('disconnected');
  };

  const getStatusMessage = () => {
    switch (avatarStatus) {
      case 'initializing':
        return 'Initializing avatar...';
      case 'connecting':
        return 'Connecting to avatar...';
      case 'connected':
        return 'Avatar ready';
      case 'disconnected':
        return 'Avatar disconnected';
      case 'error':
        return 'Connection error';
      default:
        return 'Unknown status';
    }
  };

  const getStatusColor = () => {
    switch (avatarStatus) {
      case 'connected':
        return '#27AE60';
      case 'connecting':
      case 'initializing':
        return '#F39C12';
      case 'disconnected':
      case 'error':
        return '#E74C3C';
      default:
        return '#95A5A6';
    }
  };

  if (!isReady) {
    return (
      <div className="avatar-container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Preparing avatar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="avatar-container">
      {/* Avatar video stream */}
      <div className="video-container" style={{ minHeight: '300px' }}>
        {avatarStatus === 'connected' ? (
          <video
            ref={videoRef}
            className="video-stream"
            autoPlay
            playsInline
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '15px',
              backgroundColor: '#f8f9fa'
            }}
          />
        ) : (
          <div 
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '300px',
              background: 'var(--gradient-card)',
              borderRadius: '15px',
              border: '2px dashed var(--powder-blue-2)'
            }}
          >
            {avatarStatus === 'connecting' || avatarStatus === 'initializing' ? (
              <>
                <div className="loading" style={{ marginBottom: '15px' }}></div>
                <p style={{ color: '#7f8c8d' }}>{getStatusMessage()}</p>
              </>
            ) : (
              <>
                <div 
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'var(--gradient-accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '15px',
                    fontSize: '24px'
                  }}
                >
                  🤖
                </div>
                <p style={{ color: '#7f8c8d', fontWeight: '500' }}>
                  {getStatusMessage()}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Avatar status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: '15px',
        padding: '10px',
        background: 'rgba(255, 255, 255, 0.5)',
        borderRadius: '20px',
        border: '1px solid rgba(175, 184, 210, 0.3)'
      }}>
        <div 
          style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: getStatusColor(),
            marginRight: '8px',
            boxShadow: `0 0 10px ${getStatusColor()}50`
          }}
        />
        <span style={{ 
          color: '#2c3e50', 
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {getStatusMessage()}
        </span>
      </div>

      {/* Avatar controls */}
      {isActive && avatarStatus === 'connected' && (
        <div style={{
          marginTop: '15px',
          display: 'flex',
          gap: '10px',
          justifyContent: 'center'
        }}>
          <button 
            className="button"
            style={{
              padding: '8px 16px',
              fontSize: '14px',
              background: 'linear-gradient(45deg, #3498DB, #2980B9)'
            }}
            onClick={() => {
              // Implement avatar controls like pause, restart, etc.
              console.log('Avatar control clicked');
            }}
          >
            Settings
          </button>
        </div>
      )}
    </div>
  );
};

export default AvatarDisplay;