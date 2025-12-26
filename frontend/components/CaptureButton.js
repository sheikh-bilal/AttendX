"use client";

export default function CaptureButton({ onCapture, disabled, isProcessing }) {
  return (
    <div className="flex flex-col items-center gap-3 md:gap-4">
      {/* Main Capture Button */}
      <button
        onClick={onCapture}
        disabled={disabled || isProcessing}
        className={`
          relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 rounded-full
          transition-all duration-300
          flex items-center justify-center
          group
          ${disabled || isProcessing ? "cursor-not-allowed" : "cursor-pointer"}
        `}
        style={{
          background:
            disabled || isProcessing
              ? "var(--bg-elevated)"
              : "var(--gradient-primary)",
          boxShadow:
            disabled || isProcessing
              ? "none"
              : "0 10px 40px rgba(0, 0, 0, 0.5)",
          transform: isProcessing ? "scale(0.95)" : "scale(1)",
        }}
      >
        {/* Outer Glow Ring */}
        {!disabled && !isProcessing && (
          <div
            className="absolute inset-0 rounded-full animate-pulse-ring"
            style={{
              background: "var(--accent-primary)",
              opacity: 0.3,
            }}
          ></div>
        )}

        {/* Inner Circle */}
        <div
          className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full flex items-center justify-center"
          style={{ background: "var(--bg-surface)" }}
        >
          {isProcessing ? (
            <div
              className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 border-4 border-t-transparent rounded-full animate-spin-custom"
              style={{ borderColor: "var(--accent-primary)" }}
            ></div>
          ) : (
            <div className="text-center">
              <p
                className="headline-small"
                style={{
                  background: "var(--gradient-primary)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  fontSize: "24px sm:text-28px md:text-32px",
                  fontWeight: 700,
                }}
              >
                ✓
              </p>
            </div>
          )}
        </div>

        {/* Hover Effect */}
        {!disabled && !isProcessing && (
          <div
            className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            style={{
              boxShadow: "inset 0 0 30px rgba(99, 102, 241, 0.5)",
            }}
          ></div>
        )}
      </button>

      {/* Label */}
      <div className="text-center">
        <p className="title-medium md:title-large">
          {isProcessing
            ? "Scanning..."
            : disabled
            ? "Camera Not Ready"
            : "Scan"}
        </p>
        <p className="body-small text-[var(--text-muted)] mt-1 hidden sm:block">
          {disabled ? "Waiting for camera..." : "Auto-detect check in/out"}
        </p>
      </div>
    </div>
  );
}
