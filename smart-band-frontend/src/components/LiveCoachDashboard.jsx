import React, { useEffect, useRef, useState } from 'react';
import { WS_DATA_CONTRACT } from '../hooks/useBandWebSocket';

export function LiveCoachDashboard({
  telemetry,
  history,
  mode,
  wsStatus,
  wsUrl,
  isStreaming,
  onToggleStream,
  resistancePreset,
  onChangeResistance,
  simulateFormDip,
  onToggleFormDip,
  onTriggerRep,
  onResetSession,
  isAdaptedRoutine,
  onSwitchToSimulator,
}) {
  const canvasRef = useRef(null);
  const [showContract, setShowContract] = useState(false);

  // Real-time HTML5 Canvas force curve renderer (load cell data in Newtons)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    const width = rect.width;
    const height = rect.height;
    const padLeft = 46;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const maxForce = 85;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, width, height);

    // Target Zone Band (green clinical safe & effective tension window)
    const yMaxTarget = padTop + plotH * (1 - telemetry.target_max_n / maxForce);
    const yMinTarget = padTop + plotH * (1 - telemetry.target_min_n / maxForce);
    ctx.fillStyle = isAdaptedRoutine ? 'rgba(56, 189, 248, 0.14)' : 'rgba(16, 185, 129, 0.13)';
    ctx.fillRect(padLeft, yMaxTarget, plotW, Math.max(4, yMinTarget - yMaxTarget));

    ctx.strokeStyle = isAdaptedRoutine ? 'rgba(56, 189, 248, 0.45)' : 'rgba(16, 185, 129, 0.45)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padLeft, yMaxTarget);
    ctx.lineTo(padLeft + plotW, yMaxTarget);
    ctx.moveTo(padLeft, yMinTarget);
    ctx.lineTo(padLeft + plotW, yMinTarget);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label target zone
    ctx.fillStyle = isAdaptedRoutine ? '#7dd3fc' : '#6ee7b7';
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Target Zone: ${telemetry.target_min_n}–${telemetry.target_max_n} N`,
      padLeft + 10,
      Math.max(padTop + 12, yMaxTarget - 6)
    );

    // Horizontal gridlines & Y-axis labels
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    [0, 20, 40, 60, 80].forEach((val) => {
      const y = padTop + plotH * (1 - val / maxForce);
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillText(`${val}N`, 8, y + 4);
    });

    // Plot Load Cell Force Curve
    if (history.length > 1) {
      const stepX = plotW / Math.max(1, history.length - 1);

      // Area gradient under curve
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      if (telemetry.form_score < 76) {
        grad.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0.01)');
      } else {
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.01)');
      }

      ctx.beginPath();
      history.forEach((pt, i) => {
        const x = padLeft + i * stepX;
        const clamped = Math.min(maxForce, Math.max(0, pt.force));
        const y = padTop + plotH * (1 - clamped / maxForce);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(padLeft + (history.length - 1) * stepX, padTop + plotH);
      ctx.lineTo(padLeft, padTop + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Main curve stroke
      ctx.beginPath();
      history.forEach((pt, i) => {
        const x = padLeft + i * stepX;
        const clamped = Math.min(maxForce, Math.max(0, pt.force));
        const y = padTop + plotH * (1 - clamped / maxForce);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = telemetry.form_score < 76 ? '#f59e0b' : '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Live glowing head point
      const last = history[history.length - 1];
      const lx = padLeft + (history.length - 1) * stepX;
      const ly = padTop + plotH * (1 - Math.min(maxForce, Math.max(0, last.force)) / maxForce);
      ctx.beginPath();
      ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = telemetry.form_score < 76 ? '#f59e0b' : '#38bdf8';
      ctx.stroke();
    }

    // X-axis footer caption
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.fillText('HX711 Load Cell Stream (25 Hz rolling 5.6s window)', padLeft, height - 8);

    ctx.restore();
  }, [history, telemetry.target_min_n, telemetry.target_max_n, telemetry.form_score, isAdaptedRoutine]);

  const repProgressPct = Math.min(
    100,
    Math.round((telemetry.rep_count / Math.max(1, telemetry.target_reps)) * 100)
  );
  const formStatusClass =
    telemetry.form_score >= 85 ? 'good' : telemetry.form_score >= 75 ? 'warn' : 'alert';

  const ringCircumference = 2 * Math.PI * 36;
  const ringOffset = ringCircumference * (1 - telemetry.form_score / 100);

  return (
    <section className="card coach-card">
      <div className="card-header">
        <div>
          <div className="eyebrow">Feature 2 • Real-Time Load Cell Telemetry</div>
          <h2>Live Visual Workout Coach Dashboard</h2>
        </div>

        <div className="coach-toolbar">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setShowContract((v) => !v)}
          >
            {showContract ? 'Hide WS Contract' : 'Inspect WebSocket Contract'}
          </button>
          <button type="button" className="btn-secondary" onClick={onToggleStream}>
            {isStreaming ? 'Pause Stream' : 'Resume Stream'}
          </button>
          <button type="button" className="btn-secondary" onClick={onResetSession}>
            Reset Reps
          </button>
        </div>
      </div>

      {mode === 'live' && wsStatus === 'disconnected' && (
        <div className="ws-fallback-banner">
          <span>
            No physical ESP32 WebSocket detected at <code className="mono">{wsUrl}</code>.
          </span>
          <button type="button" className="btn-inline" onClick={onSwitchToSimulator}>
            Switch to Mock Simulator →
          </button>
        </div>
      )}

      <div className="coach-grid">
        {/* Left: Real-time Canvas Force Curve */}
        <div className="canvas-panel">
          <div className="canvas-meta-row">
            <div className="phase-pill-group">
              {['REST', 'CONCENTRIC', 'HOLD', 'ECCENTRIC'].map((ph) => (
                <span
                  key={ph}
                  className={`phase-pill ${telemetry.phase === ph ? 'active' : ''}`}
                >
                  {ph}
                </span>
              ))}
            </div>
            <div className="live-force-readout">
              <span className="muted">Load Cell:</span>{' '}
              <strong>{telemetry.force_n.toFixed(1)} N</strong>
              <span className="muted"> ({(telemetry.force_n / 9.81).toFixed(2)} kgf)</span>
            </div>
          </div>

          <div className="canvas-wrap">
            <canvas ref={canvasRef} className="force-canvas" />
          </div>

          {/* Simulator Controls */}
          {mode === 'simulator' && (
            <div className="sim-controls">
              <div className="sim-group">
                <span className="sim-label">Band Tension:</span>
                {['light', 'medium', 'heavy'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={isAdaptedRoutine}
                    className={`chip-btn ${resistancePreset === preset && !isAdaptedRoutine ? 'active' : ''}`}
                    onClick={() => onChangeResistance(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="sim-group">
                <button type="button" className="chip-btn accent" onClick={onTriggerRep}>
                  + Simulate Rep
                </button>
                <button
                  type="button"
                  className={`chip-btn ${simulateFormDip ? 'warn-active' : ''}`}
                  onClick={onToggleFormDip}
                >
                  {simulateFormDip ? 'Fix Form Cadence' : 'Simulate Rushed Form'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Rep Count + Animated Form Feedback */}
        <div className="coach-metrics-col">
          <div className="metric-box rep-box">
            <div className="metric-top">
              <span className="metric-label">Live Rep Count</span>
              <span className="accuracy-badge">{telemetry.rep_accuracy_pct}% Accuracy</span>
            </div>
            <div className="rep-display">
              <span className="rep-current">{telemetry.rep_count}</span>
              <span className="rep-target">/ {telemetry.target_reps} reps</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${repProgressPct}%` }} />
            </div>
          </div>

          <div className={`metric-box form-box ${formStatusClass}`}>
            <div className="form-ring-wrap">
              <svg width="88" height="88" viewBox="0 0 88 88" className="form-ring">
                <circle cx="44" cy="44" r="36" className="ring-bg" />
                <circle
                  cx="44"
                  cy="44"
                  r="36"
                  className="ring-fg"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="ring-center">
                <strong>{telemetry.form_score}</strong>
                <span>FORM</span>
              </div>
            </div>

            <div className="form-feedback-copy">
              <div className="metric-label">Animated Form Feedback</div>
              <div className="coaching-cue">{telemetry.coaching_cue}</div>
              <div className="cue-sub">
                Source: <code className="mono">{telemetry.source}</code> • {telemetry.sample_rate_hz}Hz
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable WebSocket Data Contract Inspector (Feature 1 & 2 Synergy) */}
      {showContract && (
        <div className="ws-contract-drawer">
          <div className="contract-col">
            <h4>WebSocket Data Contract ({WS_DATA_CONTRACT.schemaVersion})</h4>
            <p className="muted small">
              Both the ESP32 hardware bridge and Mock Simulator emit identical JSON frames over{' '}
              <code className="mono">{WS_DATA_CONTRACT.endpoint}</code>.
            </p>
            <div className="contract-table">
              {WS_DATA_CONTRACT.fields.map((f) => (
                <div key={f.key} className="contract-row">
                  <code className="mono key">{f.key}</code>
                  <span className="type">{f.type}</span>
                  <span className="desc">{f.desc}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="contract-col">
            <h4>Live Payload Frame</h4>
            <pre className="json-preview">{JSON.stringify(telemetry, null, 2)}</pre>
          </div>
        </div>
      )}
    </section>
  );
}
