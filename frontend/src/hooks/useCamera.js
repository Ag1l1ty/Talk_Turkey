import { useState, useRef, useCallback } from 'react';

export const useCamera = () => {
  const [stream, setStream] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const streamRef = useRef(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      streamRef.current = mediaStream;
      setStream(mediaStream);
      setIsStreaming(true);
      
      return mediaStream;
    } catch (err) {
      console.error('Error accessing camera:', err);
      
      let errorMessage = 'Failed to access camera';
      
      if (err.name === 'NotAllowedError') {
        errorMessage = 'Camera access denied. Please allow camera permissions.';
      } else if (err.name === 'NotFoundError') {
        errorMessage = 'No camera found. Please connect a camera.';
      } else if (err.name === 'NotSupportedError') {
        errorMessage = 'Camera not supported in this browser.';
      } else if (err.name === 'NotReadableError') {
        errorMessage = 'Camera is being used by another application.';
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }
    
    setStream(null);
    setIsStreaming(false);
    setError(null);
  }, []);

  const captureFrame = useCallback(() => {
    if (!streamRef.current) {
      return null;
    }

    const canvas = document.createElement('canvas');
    const video = document.createElement('video');
    
    return new Promise((resolve, reject) => {
      video.srcObject = streamRef.current;
      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to capture frame'));
          }
        }, 'image/jpeg', 0.8);
      };
      
      video.onerror = () => {
        reject(new Error('Failed to load video'));
      };
      
      video.play();
    });
  }, []);

  const getAudioData = useCallback(() => {
    if (!streamRef.current) {
      return null;
    }

    const audioTracks = streamRef.current.getAudioTracks();
    if (audioTracks.length === 0) {
      return null;
    }

    // Create audio context for processing
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(streamRef.current);
    
    return {
      audioContext,
      source,
      stream: streamRef.current
    };
  }, []);

  const checkPermissions = useCallback(async () => {
    try {
      const permissions = await Promise.all([
        navigator.permissions.query({ name: 'camera' }),
        navigator.permissions.query({ name: 'microphone' })
      ]);
      
      return {
        camera: permissions[0].state,
        microphone: permissions[1].state
      };
    } catch (err) {
      console.error('Error checking permissions:', err);
      return null;
    }
  }, []);

  const getDevices = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      
      return {
        videoInputs: devices.filter(device => device.kind === 'videoinput'),
        audioInputs: devices.filter(device => device.kind === 'audioinput'),
        audioOutputs: devices.filter(device => device.kind === 'audiooutput')
      };
    } catch (err) {
      console.error('Error enumerating devices:', err);
      return null;
    }
  }, []);

  const switchCamera = useCallback(async (deviceId) => {
    if (isStreaming) {
      stopCamera();
    }
    
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          deviceId: deviceId ? { exact: deviceId } : undefined,
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 30 }
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      streamRef.current = mediaStream;
      setStream(mediaStream);
      setIsStreaming(true);
      
      return mediaStream;
    } catch (err) {
      console.error('Error switching camera:', err);
      setError('Failed to switch camera');
      throw err;
    }
  }, [isStreaming, stopCamera]);

  return {
    stream,
    isStreaming,
    error,
    startCamera,
    stopCamera,
    captureFrame,
    getAudioData,
    checkPermissions,
    getDevices,
    switchCamera
  };
};