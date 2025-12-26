"use client";

import { useState, useEffect } from "react";

export default function Header() {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <header className="flex items-center justify-between ">
      {/* Logo */}
      <div className="flex items-center gap-2 md:gap-3 lg:gap-4">
        {/* App Icon */}
        <div className="relative">
          <div
            className="w-10 h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-xl md:rounded-2xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)" }}
          >
            <svg
              className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <div
            className="absolute -bottom-1 -right-1 w-3 h-3 md:w-4 md:h-4 rounded-full"
            style={{ background: "var(--accent-success)" }}
          ></div>
        </div>

        {/* App Name */}
        <div>
          <h1 className="headline-large text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-[32px]">
            Attendance
          </h1>
          <p className="body-small text-[var(--text-muted)] hidden sm:block">
            Face Recognition System
          </p>
        </div>
      </div>

      {/* Clock Display */}
      {mounted && (
        <div className="glass px-3 md:px-4 lg:px-6 py-2 md:py-3 lg:py-4 rounded-xl md:rounded-2xl">
          <div
            className="display-medium"
            style={{
              fontSize: "20px md:text-xl 2xl:text-2xl",
              background: "var(--gradient-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {formatTime(time)}
          </div>
          <p className="body-small md:body-medium text-[var(--text-secondary)] text-center mt-0.5 md:mt-1 hidden sm:block">
            {formatDate(time)}
          </p>
        </div>
      )}
    </header>
  );
}
