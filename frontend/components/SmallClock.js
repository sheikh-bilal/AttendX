'use client';

import { useState, useEffect } from 'react';

export default function SmallClock() {
  const [time, setTime] = useState(null);
  const [date, setDate] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      setDate(now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted) {
    return (
      <div className="text-right">
        <p className="title-medium md:title-large">--:--</p>
        <p className="body-small text-[var(--text-muted)] hidden md:block">Loading...</p>
      </div>
    );
  }

  return (
    <div className="text-right">
      <p className="title-medium md:title-large">{time}</p>
      <p className="body-small text-[var(--text-muted)] hidden md:block">{date}</p>
    </div>
  );
}
