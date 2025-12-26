'use client';

import { useEffect } from 'react';

export default function ResultModal({ isOpen, onClose, result }) {
  useEffect(() => {
    if (isOpen && result?.success) {
      playSound('success');
    } else if (isOpen && !result?.success) {
      playSound('error');
    }
  }, [isOpen, result]);

  const playSound = (type) => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      if (type === 'success') {
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1760, audioContext.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      } else {
        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.15);
        gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
      }
    } catch (error) {
      console.log('Audio not supported');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6">
      {/* Backdrop */}
      <div
        className="absolute inset-0 animate-fadeIn"
        onClick={onClose}
        style={{ background: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-sm sm:max-w-md animate-fadeIn">
        {result?.success ? (
          // Success State
          <div className="card p-4 md:p-6 lg:p-8">
            {/* Success Icon */}
            <div className="flex justify-center mb-4 md:mb-6">
              <div className="relative">
                {/* Outer Glow */}
                <div className="absolute inset-0 rounded-full blur-xl" style={{ background: 'var(--accent-success)', opacity: 0.3 }}></div>

                {/* Main Circle */}
                <div className="relative w-16 h-16 md:w-20 md:h-24 lg:w-24 lg:h-24 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-success)' }}>
                  <svg className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>

                {/* Checkmark Ring */}
                <div className="absolute inset-0 rounded-full animate-pulse-ring" style={{ border: '2px solid var(--accent-success)', opacity: 0.5 }}></div>
              </div>
            </div>

            {/* Success Message */}
            <div className="text-center mb-4 md:mb-6">
              <h2 className="headline-medium md:headline-large mb-2">
                <span style={{ background: 'var(--gradient-success)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {result.data?.type === 'check_in' ? 'Check In' : 'Check Out'} Successful!
                </span>
              </h2>
              <p className="body-small md:body-medium text-[var(--text-muted)]">Your attendance has been recorded</p>
            </div>

            {/* Employee Card */}
            <div className="p-4 md:p-5 rounded-xl md:rounded-2xl mb-4 md:mb-6" style={{ background: 'var(--bg-elevated)' }}>
              <div className="flex items-center gap-3 md:gap-4">
                {/* Avatar Placeholder */}
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-xl md:text-2xl font-bold flex-shrink-0" style={{ background: 'var(--gradient-primary)', color: 'white' }}>
                  {result.data?.employee?.name?.charAt(0) || '?'}
                </div>

                {/* Employee Info */}
                <div className="flex-1 min-w-0">
                  <p className="title-medium md:headline-medium truncate">{result.data?.employee?.name}</p>
                  <p className="body-small text-[var(--text-muted)]">{result.data?.employee?.employeeId}</p>
                </div>
              </div>
            </div>

            {/* Times Info */}
            <div className="text-center mb-4 md:mb-6 space-y-3">
              {/* Check-in time for checkout */}
              {result.data?.type === 'check_out' && result.data?.checkInTime && (
                <div className="flex items-center justify-center gap-2" style={{ color: 'var(--accent-success)' }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                  </svg>
                  <span className="body-small">In: {new Date(result.data.checkInTime).toLocaleTimeString()}</span>
                </div>
              )}

              {/* Current time badge */}
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" style={{ color: result.data?.type === 'check_in' ? 'var(--accent-success)' : 'var(--accent-warning)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="body-medium">{new Date(result.data?.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="px-3 py-1 rounded-full text-sm font-semibold" style={{
                  background: result.data?.type === 'check_in' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                  color: result.data?.type === 'check_in' ? 'var(--accent-success)' : 'var(--accent-warning)'
                }}>
                  {result.data?.type === 'check_in' ? 'Check In' : 'Check Out'}
                </div>
              </div>

              {/* Duration for checkout */}
              {result.data?.type === 'check_out' && result.data?.duration && (
                <div className="flex items-center justify-center gap-2" style={{ color: 'var(--accent-primary)' }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="body-medium font-semibold">Total: {result.data.duration}</span>
                </div>
              )}
            </div>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="btn-primary w-full"
            >
              Done
            </button>
          </div>
        ) : (
          // Error State
          <div className="card p-4 md:p-6 lg:p-8">
            {/* Error Icon */}
            <div className="flex justify-center mb-4 md:mb-6">
              <div className="relative">
                {/* Outer Glow */}
                <div
                  className="absolute inset-0 rounded-full blur-xl"
                  style={{
                    background: result?.status === 'already_completed' ? 'var(--accent-warning)' : 'var(--accent-danger)',
                    opacity: 0.3
                  }}
                ></div>

                {/* Main Circle */}
                <div
                  className="relative w-16 h-16 md:w-20 md:h-24 lg:w-24 lg:h-24 rounded-full flex items-center justify-center"
                  style={{
                    background: result?.status === 'already_completed' ? 'var(--gradient-warning)' : 'var(--gradient-danger)'
                  }}
                >
                  {result?.status === 'already_completed' ? (
                    <svg className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            <div className="text-center mb-4 md:mb-6">
              <h2 className="headline-medium md:headline-large mb-2" style={{
                color: result?.status === 'already_completed' ? 'var(--accent-warning)' : 'var(--accent-danger)'
              }}>
                {result?.status === 'no_face' && 'No Face Detected'}
                {result?.status === 'multiple_faces' && 'Multiple Faces'}
                {result?.status === 'no_match' && 'Face Not Recognized'}
                {result?.status === 'error' && 'Recognition Error'}
                {result?.status === 'already_completed' && 'Already Completed Today'}
              </h2>
              <p className="body-small md:body-medium text-[var(--text-muted)]">{result?.message || 'Please try again'}</p>
            </div>

            {/* Show tips only for recognition errors, not for already_completed */}
            {result?.status !== 'already_completed' && (
              <>
                {/* Tips */}
                <div className="p-4 md:p-5 rounded-xl md:rounded-2xl mb-4 md:mb-6" style={{ background: 'var(--bg-elevated)' }}>
                  <p className="title-medium mb-3 md:mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 md:w-5 md:h-5" style={{ color: 'var(--accent-info)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm md:text-base">Tips for better recognition</span>
                  </p>
                  <ul className="space-y-2 md:space-y-3">
                    <li className="flex items-start gap-2 md:gap-3 body-small md:body-medium">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0" style={{ background: 'var(--accent-primary)' }}></span>
                      <span className="text-[var(--text-secondary)]">Ensure even lighting on your face</span>
                    </li>
                    <li className="flex items-start gap-2 md:gap-3 body-small md:body-medium">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0" style={{ background: 'var(--accent-warning)' }}></span>
                      <span className="text-[var(--text-secondary)]">Position face within the circle frame</span>
                    </li>
                    <li className="flex items-start gap-2 md:gap-3 body-small md:body-medium">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0" style={{ background: 'var(--accent-info)' }}></span>
                      <span className="text-[var(--text-secondary)]">Remove glasses if possible</span>
                    </li>
                    <li className="flex items-start gap-2 md:gap-3 body-small md:body-medium">
                      <span className="w-1.5 h-1.5 rounded-full mt-1.5 md:mt-2 flex-shrink-0" style={{ background: 'var(--accent-success)' }}></span>
                      <span className="text-[var(--text-secondary)]">Look directly at the camera</span>
                    </li>
                  </ul>
                </div>
              </>
            )}

            {/* Close Button */}
            <button
              onClick={onClose}
              className="btn-primary w-full"
              style={{
                background: result?.status === 'already_completed' ? 'var(--gradient-warning)' : 'var(--gradient-danger)'
              }}
            >
              {result?.status === 'already_completed' ? 'Got It' : 'Try Again'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
