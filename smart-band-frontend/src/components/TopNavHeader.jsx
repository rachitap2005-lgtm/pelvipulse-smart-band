import React from 'react';

export function TopNavHeader({
  mode,
  onModeChange,
  wsStatus,
  activeTab,
  onTabChange,
  onOpenReportModal,
  batteryPct,
}) {
  const statusLabel =
    mode === 'simulator'
      ? 'Mock Simulator @ 25Hz'
      : wsStatus === 'connected'
      ? 'WebSocket Live'
      : wsStatus === 'connecting'
      ? 'Connecting WS...'
      : 'No Band Found (Switch to Simulator)';

  return (
    <header className="top-nav no-print">
      <div className="nav-brand">
        <div className="brand-logo" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M3 12h3.5l2.2-6 3.6 12 2.7-8 1.8 2H21"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <div className="brand-title">PelviPulse Smart Band</div>
          <div className="brand-sub">
            React • FastAPI/Node • SQLite/PostgreSQL • WebSockets
          </div>
        </div>
      </div>

      {/* Feature 1: Prominent Interactive Demo Mode Toggle */}
      <div className="demo-toggle-wrapper" role="group" aria-label="Telemetry Source Toggle">
        <div className="demo-toggle-pill">
          <button
            type="button"
            className={`toggle-option ${mode === 'live' ? 'active live' : ''}`}
            onClick={() => onModeChange('live')}
          >
            <span className={`dot ${mode === 'live' && wsStatus === 'connected' ? 'pulse' : ''}`} />
            Hardware Band Connected
          </button>
          <span className="toggle-arrow" aria-hidden="true">
            ↔
          </span>
          <button
            type="button"
            className={`toggle-option ${mode === 'simulator' ? 'active sim' : ''}`}
            onClick={() => onModeChange('simulator')}
          >
            <span className="dot sim-dot" />
            Run Mock Simulator
          </button>
        </div>
        <div className={`ws-status-tag ${mode === 'live' ? wsStatus : 'simulated'}`}>
          <span className="mono">{statusLabel}</span>
          <span className="sep">•</span>
          <span>Band {batteryPct}%</span>
        </div>
      </div>

      {/* Navigation Tabs + Feature 4 Trigger */}
      <div className="nav-actions">
        <nav className="nav-tabs" aria-label="Primary Views">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => onTabChange('dashboard')}
          >
            Coach Dashboard
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'hardware' ? 'active' : ''}`}
            onClick={() => onTabChange('hardware')}
          >
            Hardware BOM (&lt; ₹1,000)
          </button>
        </nav>

        <button
          type="button"
          className="btn-export-report"
          onClick={onOpenReportModal}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" />
            <line x1="8" y1="13" x2="16" y2="13" stroke="currentColor" strokeWidth="2" />
            <line x1="8" y1="17" x2="13" y2="17" stroke="currentColor" strokeWidth="2" />
          </svg>
          Export Doctor Report
        </button>
      </div>
    </header>
  );
}
