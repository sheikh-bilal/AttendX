"use client";

import { useRef, useEffect, useState } from "react";

export default function CameraFeed({
  onStreamReady,
  isScanning,
  onCapture,
  disabled,
  isProcessing,
}) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let stream = null;

    const startCamera = async () => {
      try {
        setError(null);
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: "user",
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsLoading(false);
            if (onStreamReady) {
              onStreamReady(videoRef.current);
            }
          };
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setError(getErrorMessage(err));
        setIsLoading(false);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [onStreamReady]);

  const getErrorMessage = (err) => {
    if (
      err.name === "NotAllowedError" ||
      err.name === "PermissionDeniedError"
    ) {
      return "Camera access denied. Please enable camera permissions.";
    }
    if (err.name === "NotFoundError") {
      return "No camera found on this device.";
    }
    if (err.name === "NotReadableError") {
      return "Camera is already in use.";
    }
    return "Unable to access camera.";
  };

  return (
    <div className="card w-full h-full flex flex-col overflow-hidden">
      {/* Camera Container */}
      <div className="relative flex-1 overflow-hidden rounded-t-xl md:rounded-2xl">
        {/* Loading State */}
        {isLoading && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center"
            style={{ background: "var(--bg-surface)" }}
          >
            <div
              className="w-12 h-12 md:w-14 md:h-16 border-4 border-t-transparent rounded-full animate-spin-custom mb-3 md:mb-4"
              style={{ borderColor: "var(--accent-primary)" }}
            ></div>
            <p className="body-small md:body-medium text-[var(--text-secondary)]">
              Initializing camera...
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-8"
            style={{ background: "var(--bg-surface)" }}
          >
            <div
              className="w-12 h-12 md:w-16 md:h-16 rounded-full flex items-center justify-center mb-3 md:mb-4"
              style={{ background: "rgba(239, 68, 68, 0.15)" }}
            >
              <svg
                className="w-6 h-6 md:w-8 md:h-8"
                style={{ color: "var(--accent-danger)" }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <p
              className="title-medium md:title-large"
              style={{ color: "var(--accent-danger)" }}
            >
              Camera Error
            </p>
            <p className="body-small md:body-medium text-[var(--text-muted)] text-center mt-1 md:mt-2">
              {error}
            </p>
          </div>
        )}

        {/* Video Element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
          style={{ transform: "scaleX(-1)" }}
        />

        {/* Face Guide */}
        {!error && !isLoading && (
          <div
            className="absolute inset-8 md:inset-12 border-2 border-dashed rounded-2xl pointer-events-none transition-all duration-300"
            style={{
              borderColor: isScanning
                ? "var(--accent-success)"
                : "rgba(255,255,255,0.15)",
            }}
          >
            {/* Corner Indicators */}
            <div
              className="absolute top-0 left-0 w-6 h-6 md:w-8 md:h-8 border-l-3 border-t-3 rounded-tl-xl transition-all duration-300"
              style={{
                borderColor: isScanning
                  ? "var(--accent-success)"
                  : "rgba(255,255,255,0.25)",
              }}
            ></div>
            <div
              className="absolute top-0 right-0 w-6 h-6 md:w-8 md:h-8 border-r-3 border-t-3 rounded-tr-xl transition-all duration-300"
              style={{
                borderColor: isScanning
                  ? "var(--accent-success)"
                  : "rgba(255,255,255,0.25)",
              }}
            ></div>
            <div
              className="absolute bottom-0 left-0 w-6 h-6 md:w-8 md:h-8 border-l-3 border-b-3 rounded-bl-xl transition-all duration-300"
              style={{
                borderColor: isScanning
                  ? "var(--accent-success)"
                  : "rgba(255,255,255,0.25)",
              }}
            ></div>
            <div
              className="absolute bottom-0 right-0 w-6 h-6 md:w-8 md:h-8 border-r-3 border-b-3 rounded-br-xl transition-all duration-300"
              style={{
                borderColor: isScanning
                  ? "var(--accent-success)"
                  : "rgba(255,255,255,0.25)",
              }}
            ></div>

            {/* Scan Line */}
            {isScanning && (
              <div
                className="absolute left-0 right-0 h-1 animate-scan"
                style={{
                  background: "var(--gradient-success)",
                  boxShadow: "0 0 20px var(--accent-success)",
                }}
              ></div>
            )}

            {/* Scanning Status */}
            {isScanning && (
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-2 md:py-3 rounded-full"
                style={{
                  background: "rgba(34, 197, 94, 0.2)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <div
                  className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full animate-ping"
                  style={{ background: "var(--accent-success)" }}
                ></div>
                <span
                  className="body-small md:body-medium font-semibold"
                  style={{ color: "var(--accent-success)" }}
                >
                  Scanning...
                </span>
              </div>
            )}
          </div>
        )}

        {/* Capture Button - Floating Overlay */}
        {!error && !isLoading && (
          <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 md:gap-3">
            <button
              onClick={onCapture}
              disabled={disabled || isProcessing}
              className={`
                flex items-center justify-center gap-2 md:gap-3 px-5 md:px-7 py-2.5 md:py-3 rounded-full
                font-semibold transition-all duration-300 shadow-lg
                ${
                  disabled || isProcessing
                    ? "cursor-not-allowed"
                    : "cursor-pointer"
                }
              `}
              style={{
                background:
                  disabled || isProcessing
                    ? "rgba(0,0,0,0.5)"
                    : "var(--gradient-primary)",
                color: "white",
                backdropFilter: "blur(10px)",
                transform: isProcessing ? "scale(0.95)" : "scale(1)",
              }}
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 md:w-5 md:h-5 border-2 border-t-transparent rounded-full animate-spin-custom"></div>
                  <span className="text-sm md:text-base">Scanning...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5 md:w-6 md:h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  <span className="text-sm md:text-base">Scan</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
