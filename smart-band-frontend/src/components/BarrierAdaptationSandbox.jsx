import React from 'react';

export const BARRIER_PRESETS = {
  none: {
    id: 'none',
    label: 'Standard Plan (No Barrier)',
    title: 'Progressive Pelvic & Core Resistance Circuit',
    duration: '20 min',
    intensity: 'High Effort (45–65 N Load)',
    setsReps: '3 sets × 12 reps',
    streakImpact: 'Full Streak +1 Day',
    penaltyText: 'Standard progression active',
    clinicalNote: 'Target eccentric control with medium/heavy resistance band.',
    steps: [
      'Banded Pelvic Bridge Hold (12 reps @ 3s peak)',
      'Resisted Deep Core Pallof Press (12 reps/side)',
      'Controlled Eccentric Clamshell Pull (12 reps)',
    ],
    isAdapted: false,
  },
  fatigue: {
    id: 'fatigue',
    label: 'Extreme Fatigue',
    title: '2-Minute Restorative Floor Release Routine',
    duration: '2 min',
    intensity: 'Ultra-Light Stretch (0–10 N)',
    setsReps: '2 gentle breathing cycles',
    streakImpact: 'Streak Preserved (100% Credit)',
    penaltyText: '0% Penalty • Recovery Protected',
    clinicalNote:
      'Downshifted automatically to prevent CNS overload while maintaining daily neuromuscular habit.',
    steps: [
      '60s Supine Diaphragmatic Pelvic Floor Drop',
      '60s Supported Knee-to-Chest Sway (Zero Resistance)',
    ],
    isAdapted: true,
  },
  pain: {
    id: 'pain',
    label: 'Pelvic Pain',
    title: '2-Minute Pain-Safe Decompression Stretch',
    duration: '2 min',
    intensity: 'Zero Load • Gentle Mobility',
    setsReps: '4 slow pain-free breaths',
    streakImpact: 'Streak Preserved (100% Credit)',
    penaltyText: '0% Penalty • Pain Flagged for Clinician',
    clinicalNote:
      'Resistance band locked out. Logged safely to barrier trends for your physical therapist.',
    steps: [
      '60s Child’s Pose Pelvic Floor Elongation',
      '60s Guided Box Breathing & Muscle Unclenching',
    ],
    isAdapted: true,
  },
  notime: {
    id: 'notime',
    label: 'No Time',
    title: '2-Minute Micro-Habit Mobility Reset',
    duration: '2 min',
    intensity: 'Light Stretch (8–15 N)',
    setsReps: '1 express flow',
    streakImpact: 'Streak Preserved (100% Credit)',
    penaltyText: '0% Penalty • Micro-Habit Mode',
    clinicalNote:
      'Micro-dosing movement keeps adherence above 85% on hectic schedules without guilt.',
    steps: [
      '60s Standing Pelvic Tilt & Posture Reset',
      '60s Light Band Overhead Thoracic Stretch',
    ],
    isAdapted: true,
  },
};

export function BarrierAdaptationSandbox({ activeBarrier, onSelectBarrier }) {
  const plan = BARRIER_PRESETS[activeBarrier] || BARRIER_PRESETS.none;

  return (
    <section className="card sandbox-card">
      <div className="card-header">
        <div>
          <div className="eyebrow">Feature 3 • Empathy-First Adaptive Engine</div>
          <h2>Interactive &ldquo;Barrier Adaptation&rdquo; Sandbox</h2>
        </div>
        <span className={`streak-badge ${plan.isAdapted ? 'adapted' : 'standard'}`}>
          {plan.streakImpact}
        </span>
      </div>

      <p className="sandbox-intro">
        Click any real-life barrier below to watch the high-effort workout instantly adapt down to a{' '}
        <strong>2-minute light stretch routine</strong> without penalizing the user&apos;s streak or
        adherence score.
      </p>

      {/* Barrier Trigger Buttons */}
      <div className="barrier-chips" role="group" aria-label="Real-life barriers">
        <button
          type="button"
          className={`barrier-btn ${activeBarrier === 'none' ? 'active neutral' : ''}`}
          onClick={() => onSelectBarrier('none')}
        >
          Standard High-Effort Plan
        </button>
        <button
          type="button"
          className={`barrier-btn ${activeBarrier === 'fatigue' ? 'active barrier' : ''}`}
          onClick={() => onSelectBarrier('fatigue')}
        >
          Extreme Fatigue
        </button>
        <button
          type="button"
          className={`barrier-btn ${activeBarrier === 'pain' ? 'active barrier' : ''}`}
          onClick={() => onSelectBarrier('pain')}
        >
          Pelvic Pain
        </button>
        <button
          type="button"
          className={`barrier-btn ${activeBarrier === 'notime' ? 'active barrier' : ''}`}
          onClick={() => onSelectBarrier('notime')}
        >
          No Time
        </button>
      </div>

      {/* Morphing Exercise Card */}
      <div className={`exercise-morph-card ${plan.isAdapted ? 'is-adapted' : 'is-standard'}`}>
        <div className="morph-top">
          <div>
            <span className="morph-tag">
              {plan.isAdapted ? `Adapted for: ${plan.label}` : 'Baseline Prescribed Routine'}
            </span>
            <h3>{plan.title}</h3>
          </div>
          <div className="morph-duration">{plan.duration}</div>
        </div>

        <div className="morph-stats">
          <div className="morph-stat">
            <span className="muted">Effort Level</span>
            <strong>{plan.intensity}</strong>
          </div>
          <div className="morph-stat">
            <span className="muted">Volume</span>
            <strong>{plan.setsReps}</strong>
          </div>
          <div className="morph-stat">
            <span className="muted">Adherence Policy</span>
            <strong className="no-penalty">{plan.penaltyText}</strong>
          </div>
        </div>

        <ul className="morph-steps">
          {plan.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>

        <div className="morph-footer">
          <span className="clinical-note">{plan.clinicalNote}</span>
        </div>
      </div>
    </section>
  );
}
