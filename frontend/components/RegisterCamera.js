'use client';

import { useRef, useEffect, useState } from 'react';

export default function RegisterCamera({ onCapture, disabled }) {
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mode, setMode] = useState('camera');

  useEffect(() => {
    if (mode === 'camera') {
      let stream = null;

      const startCamera = async () => {
        try {
          setError(null);
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user'
            },
            audio: false
          });

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              setIsLoading(false);
            };
          }
        } catch (err) {
          console.error('Error accessing camera:', err);
          setError(getErrorMessage(err));
          setIsLoading(false);
        }
      };

      startCamera();

      return () => {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      };
    } else {
      setIsLoading(false);
      setError(null);
    }
  }, [mode]);

  const getErrorMessage = (err) => {
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      return 'Camera permission denied.';
    }
    if (err.name === 'NotFoundError') {
      return 'No camera found.';
    }
    return 'Unable to access camera.';
  };

  const handleCaptureClick = () => {
    if (videoRef.current && !disabled && onCapture) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        if (blob) {
          onCapture(blob);
        }
      }, 'image/jpeg', 0.95);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && onCapture) {
      onCapture(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Mode Toggle */}
      <div className="glass-strong rounded-xl p-1.5 flex gap-2">
        <button
          onClick={() => setMode('camera')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
            mode === 'camera'
              ? 'text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
          style={mode === 'camera' ? {
            background: 'linear-gradient(135deg, var(--accent-purple), var(--accent-pink))',
            boxShadow: '0 4px 15px rgba(168, 85, 247, 0.3)'
          } : {}}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Camera
          </span>
        </button>
        <button
          onClick={() => setMode('upload')}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
            mode === 'upload'
              ? 'text-white'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
          style={mode === 'upload' ? {
            background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
            boxShadow: '0 4px 15px rgba(6, 182, 212, 0.3)'
          } : {}}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload
          </span>
        </button>
      </div>

      {/* Camera View */}
      {mode === 'camera' && (
        <>
          <div className="gradient-border animate-pulse-glow">
            <div className="relative bg-black rounded-[15px] overflow-hidden" style={{ aspectRatio: '3/4' }}>
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center z-10" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="w-12 h-12 border-4 border-[var(--accent-purple)] border-t-transparent rounded-full animate-spin-custom"></div>
                </div>
              )}

              {error && (
                <div className="absolute inset-0 flex items-center justify-center z-10 p-6" style={{ background: 'var(--bg-secondary)' }}>
                  <div className="text-center">
                    <p className="text-red-400 text-sm">{error}</p>
                  </div>
                </div>
              )}

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />

              {/* Vertical Face Frame Overlay */}
              {!error && !isLoading && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="relative w-1/2 h-3/4 border-4 border-dashed rounded-[50%]" style={{ borderColor: 'var(--accent-purple)' }}></div>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleCaptureClick}
            disabled={disabled || isLoading || !!error}
            className="px-8 py-3.5 bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-pink)] hover:from-purple-600 hover:to-pink-600 disabled:from-[var(--bg-tertiary)] disabled:to-[var(--bg-tertiary)] disabled:cursor-not-allowed rounded-xl font-semibold text-white transition-all transform hover:scale-105 active:scale-95"
            style={{ boxShadow: disabled ? 'none' : '0 4px 15px rgba(168, 85, 247, 0.3)' }}
          >
            {disabled ? 'Photo Captured' : 'Capture Photo'}
          </button>
        </>
      )}

      {/* Upload View */}
      {mode === 'upload' && (
        <>
          <div
            onClick={handleUploadClick}
            className="card p-8 cursor-pointer hover:scale-[1.02] transition-transform duration-300"
            style={{ aspectRatio: '3/4' }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              disabled={disabled}
            />

            <div className="flex flex-col items-center justify-center gap-6 h-full">
              <div className="w-32 h-44 border-4 border-dashed rounded-[50%] flex items-center justify-center" style={{ borderColor: 'var(--accent-purple)' }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-tertiary)' }}>
                  <svg className="w-8 h-8 text-[var(--text-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>

              <div className="text-center">
                <p className="font-semibold text-[var(--text-primary)]">Click to upload photo</p>
                <p className="text-sm text-[var(--text-muted)] mt-1">JPG, PNG or WebP</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleUploadClick}
            disabled={disabled}
            className="px-8 py-3.5 bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-purple)] hover:from-cyan-600 hover:to-purple-600 disabled:from-[var(--bg-tertiary)] disabled:to-[var(--bg-tertiary)] disabled:cursor-not-allowed rounded-xl font-semibold text-white transition-all transform hover:scale-105 active:scale-95"
            style={{ boxShadow: disabled ? 'none' : '0 4px 15px rgba(6, 182, 212, 0.3)' }}
          >
            {disabled ? 'Photo Selected' : 'Select Image'}
          </button>
        </>
      )}
    </div>
  );
}
