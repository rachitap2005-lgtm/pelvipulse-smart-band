import React, { useState } from 'react';

const BARRIER_TREND_DATA = [
  { name: 'Extreme Fatigue', count: 5, pct: 42, outcome: '100% completed 2-min light stretch' },
  { name: 'No Time', count: 4, pct: 33, outcome: '100% completed micro-habit reset' },
  { name: 'Pelvic Pain', count: 3, pct: 25, outcome: 'Load locked out • Flagged for review' },
];

export function ClinicianPdfModal({ isOpen, onClose, telemetry, activeBarrier }) {
  const [serverStatus, setServerStatus] = useState('idle'); // 'idle' | 'generating' | 'ready' | 'fallback'

  if (!isOpen) return null;

  const handleServerPdfExport = async () => {
    setServerStatus('generating');
    try {
      const res = await fetch('/api/reports/clinician-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: 'PT-2048',
          rep_accuracy_pct: telemetry.rep_accuracy_pct,
          adherence_pct: 88.5,
          active_barrier: activeBarrier,
        }),
      });
      if (!res.ok) throw new Error('Server PDF route unavailable');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'PelviPulse_Clinician_Summary.pdf';
      a.click();
      URL.revokeObjectURL(url);
      setServerStatus('ready');
    } catch {
      // Graceful fallback to native browser 1-page print-to-PDF if backend is offline
      setServerStatus('fallback');
      setTimeout(() => window.print(), 150);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="1-Page Clinician PDF Preview">
      <div className="modal-shell pdf-modal">
        <div className="modal-header no-print">
          <div>
            <div className="eyebrow">Feature 4 • Instant 1-Page Clinician PDF Generator &amp; Viewer</div>
            <h3>Doctor Report Preview (Single-Page A4 Summary)</h3>
          </div>
          <div className="modal-header-actions">
            <button
              type="button"
              className="btn-export-report"
              onClick={handleServerPdfExport}
              disabled={serverStatus === 'generating'}
            >
              {serverStatus === 'generating' ? 'Generating PDF...' : 'Download / Print 1-Page PDF'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {serverStatus === 'fallback' && (
          <div className="pdf-notice no-print">
            Backend PDF endpoint (<code className="mono">POST /api/reports/clinician-pdf</code>) not running locally — triggered crisp 1-page browser Print/Save-as-PDF preview instead.
          </div>
        )}

        {/* Crisp 1-Page Clinician Report Sheet */}
        <div className="a4-sheet-scroll">
          <article className="a4-report-page">
            <header className="report-top">
              <div>
                <div className="report-kicker">PELVIPULSE CLINICAL REHAB TELEMETRY</div>
                <h1>1-Page Patient Progress &amp; Adherence Summary</h1>
              </div>
              <div className="report-meta">
                <div><strong>Patient ID:</strong> PT-2048 (Demo Cohort)</div>
                <div><strong>Period:</strong> Last 28 Days</div>
                <div><strong>Device:</strong> ESP32 + HX711 Smart Band</div>
              </div>
            </header>

            {/* 3 Core Clinical KPIs requested in spec */}
            <section className="report-kpi-row">
              <div className="report-kpi">
                <span className="kpi-label">Rep Count Accuracy</span>
                <strong className="kpi-val">{telemetry.rep_accuracy_pct}%</strong>
                <span className="kpi-sub">312 / 331 verified load-cell reps</span>
              </div>
              <div className="report-kpi">
                <span className="kpi-label">Habit Adherence Rate</span>
                <strong className="kpi-val">88.5%</strong>
                <span className="kpi-sub">25 / 28 days active (12 adapted)</span>
              </div>
              <div className="report-kpi">
                <span className="kpi-label">Mean Form Score</span>
                <strong className="kpi-val">{telemetry.form_score} / 100</strong>
                <span className="kpi-sub">Controlled eccentric cadence</span>
              </div>
            </section>

            <section className="report-section">
              <h2>Barrier Trends &amp; Non-Penalizing Adaptations</h2>
              <p className="report-desc">
                Patients maintained habit continuity on low-capacity days by automatically stepping down to
                2-minute light stretch routines rather than dropping out.
              </p>

              <table className="report-table">
                <thead>
                  <tr>
                    <th>Reported Barrier</th>
                    <th>Episodes (28d)</th>
                    <th>Share</th>
                    <th>Adaptation Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {BARRIER_TREND_DATA.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td>{row.count}</td>
                      <td>
                        <div className="mini-bar-wrap">
                          <div className="mini-bar" style={{ width: `${row.pct}%` }} />
                          <span>{row.pct}%</span>
                        </div>
                      </td>
                      <td>{row.outcome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="report-two-col">
              <div className="report-box">
                <h3>Load Cell Force Profile</h3>
                <ul>
                  <li>Peak Isometric Tension: <strong>54.2 N</strong> (Target: 38–58 N)</li>
                  <li>Eccentric Drop Alerts: <strong>6%</strong> of total reps</li>
                  <li>Current Session Barrier State: <strong>{activeBarrier === 'none' ? 'Standard' : activeBarrier}</strong></li>
                </ul>
              </div>
              <div className="report-box">
                <h3>Clinician Action Note</h3>
                <p>
                  Pelvic pain was reported 3 times over 4 weeks; the adaptive engine immediately locked
                  out band resistance and logged recovery stretches. Recommend continuing medium load
                  on pain-free days.
                </p>
              </div>
            </section>

            <footer className="report-footer">
              <span>Generated via PelviPulse Server PDF Engine (/api/reports/clinician-pdf)</span>
              <span>Page 1 of 1</span>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );
}
