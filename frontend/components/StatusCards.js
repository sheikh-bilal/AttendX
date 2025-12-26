'use client';

import { useEffect, useState } from 'react';

export default function StatusCards() {
  const [stats, setStats] = useState({
    present: 0,
 totalEmployees: 0,
    checkIns: 0,
    checkOuts: 0
  });

  useEffect(() => {
    // Fetch today's attendance stats
    const fetchStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/admin/dashboard`);
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setStats({
              present: data.data.presentToday || 0,
              totalEmployees: data.data.totalEmployees || 0,
              checkIns: data.data.todayCheckIns || 0,
              checkOuts: data.data.todayCheckOuts || 0
            });
          }
        }
      } catch (error) {
        console.log('Could not fetch stats');
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const attendanceRate = stats.totalEmployees > 0
    ? Math.round((stats.present / stats.totalEmployees) * 100)
    : 0;

  return (
    <div className="grid grid-cols-2 gap-2 md:gap-3 lg:gap-4">
      {/* Present Today */}
      <div className="p-3 md:p-4 lg:p-5 rounded-xl md:rounded-2xl" style={{ background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(34, 197, 94, 0.15)' }}>
            <svg className="w-3 h-3 md:w-4 md:h-4" style={{ color: 'var(--accent-success)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="body-small text-[var(--text-muted)]">Present</span>
        </div>
        <p className="display-small" style={{ fontSize: '28px md:text-36px lg:text-48px', lineHeight: 1 }}>{stats.present}</p>
        <p className="body-small text-[var(--text-muted)] mt-1">of {stats.totalEmployees} employees</p>
      </div>

      {/* Attendance Rate */}
      <div className="p-3 md:p-4 lg:p-5 rounded-xl md:rounded-2xl" style={{ background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>
            <svg className="w-3 h-3 md:w-4 md:h-4" style={{ color: 'var(--accent-primary)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </div>
          <span className="body-small text-[var(--text-muted)]">Rate</span>
        </div>
        <p className="display-small" style={{ fontSize: '28px md:text-36px lg:text-48px', lineHeight: 1 }}>{attendanceRate}%</p>
        <p className="body-small text-[var(--text-muted)] mt-1">attendance today</p>
      </div>

      {/* Check Ins */}
      <div className="p-3 md:p-4 lg:p-5 rounded-xl md:rounded-2xl" style={{ background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(14, 165, 233, 0.15)' }}>
            <svg className="w-3 h-3 md:w-4 md:h-4" style={{ color: 'var(--accent-info)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14" />
            </svg>
          </div>
          <span className="body-small text-[var(--text-muted)]">Check In</span>
        </div>
        <p className="display-small" style={{ fontSize: '28px md:text-36px lg:text-48px', lineHeight: 1 }}>{stats.checkIns}</p>
        <p className="body-small text-[var(--text-muted)] mt-1">today</p>
      </div>

      {/* Check Outs */}
      <div className="p-3 md:p-4 lg:p-5 rounded-xl md:rounded-2xl" style={{ background: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
          <div className="w-6 h-6 md:w-8 md:h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
            <svg className="w-3 h-3 md:w-4 md:h-4" style={{ color: 'var(--accent-warning)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H3" />
            </svg>
          </div>
          <span className="body-small text-[var(--text-muted)]">Check Out</span>
        </div>
        <p className="display-small" style={{ fontSize: '28px md:text-36px lg:text-48px', lineHeight: 1 }}>{stats.checkOuts}</p>
        <p className="body-small text-[var(--text-muted)] mt-1">today</p>
      </div>
    </div>
  );
}
