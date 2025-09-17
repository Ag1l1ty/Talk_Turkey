import React, { useRef, useEffect, useState } from 'react';

const VideoCapture = ({ stream, isStreaming, sessionId, sendMessage, error }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const frameIntervalRef = useRef(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (isStreaming && sessionId) {
      startFrameCapture();
    } else {
      stopFrameCapture();
    }

    return () => stopFrameCapture();
  }, [isStreaming, sessionId]);

  const startFrameCapture = () => {
    if (frameIntervalRef.current) return;

    setIsAnalyzing(true);
    
    // Capture frames every 500ms for emotion analysis
    frameIntervalRef.current = setInterval(() => {
      captureFrame();
    }, 500);
  };

  const stopFrameCapture = () => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    setIsAnalyzing(false);
  };

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current || !sessionId) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.readyState !== video.HAVE_ENOUGH_DATA) {
      return;
    }

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current frame to canvas
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to blob and send for analysis
    canvas.toBlob((blob) => {
      if (blob && sendMessage) {
        // Convert blob to base64
        const reader = new FileReader();
        reader.onload = () => {
          const base64Data = reader.result.split(',')[1];
          sendMessage({
            type: 'video_frame',
            data: base64Data,
            timestamp: Date.now()
          });
        };
        reader.readAsDataURL(blob);
      }
    }, 'image/jpeg', 0.8);
  };

  if (error) {
    return (
      <div className="video-container">
        <div className="error-container">
          <p>{error}</p>
          <p>Please check your camera permissions and try again.</p>
        </div>
      </div>
    );
  }

  if (!isStreaming) {
    return (
      <div className="video-container">
        <div className="loading-container">
          <div className="loading"></div>
          <p>Waiting for camera access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="video-container">
      <video
        ref={videoRef}
        className="video-stream"
        autoPlay
        muted
        playsInline
        style={{
          transform: 'scaleX(-1)', // Mirror the video
          borderRadius: '15px',
          border: isAnalyzing ? '3px solid #27AE60' : '3px solid var(--powder-blue-2)'
        }}
      />
      
      {/* Hidden canvas for frame capture */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />
      
      {/* Status overlay */}
      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: 'rgba(0, 0, 0, 0.7)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <div 
          className={`status-indicator ${isAnalyzing ? 'status-connected' : 'status-disconnected'}`}
          style={{ 
            width: '8px', 
            height: '8px', 
            border: 'none',
            margin: 0
          }}
        />
        {isAnalyzing ? 'Analyzing emotions' : 'Camera ready'}
      </div>
      
      {/* Video info */}
      <div style={{
        position: 'absolute',
        bottom: '10px',
        left: '10px',
        background: 'rgba(0, 0, 0, 0.7)',
        color: 'white',
        padding: '6px 10px',
        borderRadius: '15px',
        fontSize: '11px'
      }}>
        {stream && stream.getVideoTracks().length > 0 && 
          `${stream.getVideoTracks()[0].getSettings()?.width || 'Unknown'}x${stream.getVideoTracks()[0].getSettings()?.height || 'Unknown'}`
        }
      </div>
    </div>
  );
};

export default VideoCapture;