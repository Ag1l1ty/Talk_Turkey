import React from 'react';

const ConnectionStatus = ({ isConnected, sessionId, avatarReady }) => {
  const getOverallStatus = () => {
    if (!isConnected) return 'disconnected';
    if (!sessionId) return 'connecting';
    if (!avatarReady) return 'initializing';
    return 'connected';
  };

  const getStatusMessage = () => {
    const status = getOverallStatus();
    switch (status) {
      case 'disconnected':
        return 'Disconnected from server';
      case 'connecting':
        return 'Connecting to session...';
      case 'initializing':
        return 'Setting up avatar...';
      case 'connected':
        return 'Ready to chat!';
      default:
        return 'Unknown status';
    }
  };

  const getStatusColor = () => {
    const status = getOverallStatus();
    switch (status) {
      case 'connected':
        return '#27AE60';
      case 'connecting':
      case 'initializing':
        return '#F39C12';
      case 'disconnected':
        return '#E74C3C';
      default:
        return '#95A5A6';
    }
  };

  const getStatusIcon = () => {
    const status = getOverallStatus();
    switch (status) {
      case 'connected':
        return '✅';
      case 'connecting':
      case 'initializing':
        return '🔄';
      case 'disconnected':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '20px',
      marginTop: '15px'
    }}>
      {/* Overall status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '10px 20px',
        borderRadius: '25px',
        border: `2px solid ${getStatusColor()}`,
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
      }}>
        <span style={{ fontSize: '16px' }}>
          {getStatusIcon()}
        </span>
        <span style={{
          color: '#2c3e50',
          fontWeight: '600',
          fontSize: '14px'
        }}>
          {getStatusMessage()}
        </span>
      </div>

      {/* Individual status indicators */}
      <div style={{
        display: 'flex',
        gap: '15px',
        alignItems: 'center'
      }}>
        {/* WebSocket Connection */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '8px 12px',
          borderRadius: '20px',
          fontSize: '12px'
        }}>
          <div 
            className={`status-indicator ${isConnected ? 'status-connected' : 'status-disconnected'}`}
            style={{ 
              width: '8px', 
              height: '8px', 
              border: 'none',
              margin: 0
            }}
          />
          <span style={{ color: '#2c3e50', fontWeight: '500' }}>
            Server
          </span>
        </div>

        {/* Session Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '8px 12px',
          borderRadius: '20px',
          fontSize: '12px'
        }}>
          <div 
            className={`status-indicator ${sessionId ? 'status-connected' : 'status-disconnected'}`}
            style={{ 
              width: '8px', 
              height: '8px', 
              border: 'none',
              margin: 0
            }}
          />
          <span style={{ color: '#2c3e50', fontWeight: '500' }}>
            Session
          </span>
        </div>

        {/* Avatar Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(255, 255, 255, 0.8)',
          padding: '8px 12px',
          borderRadius: '20px',
          fontSize: '12px'
        }}>
          <div 
            className={`status-indicator ${avatarReady ? 'status-connected' : sessionId ? 'status-connecting' : 'status-disconnected'}`}
            style={{ 
              width: '8px', 
              height: '8px', 
              border: 'none',
              margin: 0
            }}
          />
          <span style={{ color: '#2c3e50', fontWeight: '500' }}>
            Avatar
          </span>
        </div>
      </div>

      {/* Session ID display (for debugging) */}
      {sessionId && (
        <div style={{
          background: 'rgba(255, 255, 255, 0.7)',
          padding: '6px 12px',
          borderRadius: '15px',
          fontSize: '10px',
          color: '#7f8c8d',
          fontFamily: 'monospace',
          maxWidth: '120px',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          ID: {sessionId.slice(-8)}
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;