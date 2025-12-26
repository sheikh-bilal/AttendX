"use client";

import { useState, useRef } from "react";
import Header from "@/components/Header";
import CameraFeed from "@/components/CameraFeed";
import ResultModal from "@/components/ResultModal";
import StatusCards from "@/components/StatusCards";
import SmallClock from "@/components/SmallClock";
import { captureImageFromVideo, recordAttendance } from "@/lib/api";

export default function Home() {
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);

  const videoRef = useRef(null);

  const handleStreamReady = (video) => {
    videoRef.current = video;
    setCameraReady(true);
  };

  const handleCapture = async () => {
    if (!videoRef.current || isProcessing) return;

    try {
      setIsProcessing(true);
      setIsScanning(true);
      setShowResult(false);
      setResult(null);

      await new Promise((resolve) => setTimeout(resolve, 1800));

      const imageBlob = await captureImageFromVideo(videoRef.current);
      const response = await recordAttendance(imageBlob);

      setIsScanning(false);
      setResult(response);
      setShowResult(true);
    } catch (error) {
      console.error("Error capturing:", error);
      setIsScanning(false);
      setResult({
        success: false,
        status: "error",
        message: error.message || "Failed to capture. Please try again.",
      });
      setShowResult(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCloseResult = () => {
    setShowResult(false);
    setResult(null);
  };

  return (
    <>
      {/* Ambient Background */}
      <div className="ambient-bg"></div>

      {/* Main Container - Kiosk Style */}
      <main className="relative z-10 min-h-screen">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-4 md:py-6 lg:py-8">
          {/* Header */}
          <Header />

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mt-4 md:mt-6 lg:mt-8">
            {/* Left Column - Camera Section */}
            <CameraFeed
              onStreamReady={handleStreamReady}
              isScanning={isScanning}
              onCapture={handleCapture}
              disabled={!cameraReady}
              isProcessing={isProcessing}
            />

            {/* Right Column - Status & Info */}
            <div className="flex flex-col gap-3 md:gap-4 lg:gap-6">
              {/* Status Cards */}
              <div className="card p-3 md:p-4 lg:p-6">
                <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4 lg:mb-6">
                  <div
                    className="w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center"
                    style={{ background: "rgba(99, 102, 241, 0.15)" }}
                  >
                    <svg
                      className="w-4 h-4 md:w-5 md:h-5"
                      style={{ color: "var(--accent-primary)" }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h2 className="title-medium md:title-large">
                      Today's Overview
                    </h2>
                    <p className="body-small text-[var(--text-muted)] hidden sm:block">
                      Real-time attendance stats
                    </p>
                  </div>
                </div>
                <StatusCards />
              </div>

              {/* System Status */}
              <div className="card p-3 md:p-4 lg:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="relative">
                      <div
                        className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full"
                        style={{ background: "var(--accent-success)" }}
                      ></div>
                      <div
                        className="absolute inset-0 rounded-full animate-ping"
                        style={{
                          background: "var(--accent-success)",
                          opacity: 0.3,
                        }}
                      ></div>
                    </div>
                    <div>
                      <p className="title-medium md:title-large">
                        System Online
                      </p>
                      <p className="body-small text-[var(--text-muted)] hidden md:block">
                        All services operational
                      </p>
                    </div>
                  </div>
                  <SmallClock />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Result Modal */}
      <ResultModal
        isOpen={showResult}
        onClose={handleCloseResult}
        result={result}
      />
    </>
  );
}
