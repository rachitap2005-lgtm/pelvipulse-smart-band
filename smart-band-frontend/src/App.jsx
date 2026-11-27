import React, { useState } from 'react';
import { useBandWebSocket } from './hooks/useBandWebSocket';
import { TopNavHeader } from './components/TopNavHeader';
import { LiveCoachDashboard } from './components/LiveCoachDashboard';
import { BarrierAdaptationSandbox, BARRIER_PRESETS } from './components/BarrierAdaptationSandbox';
import { ClinicianPdfModal } from './components/ClinicianPdfModal';
import { HardwareBomExplorer } from './components/HardwareBomExplorer';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'hardware'
  const [activeBarrier, setActiveBarrier] = useState('none'); // 'none' | 'fatigue' | 'pain' | 'notime'
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const activePlan = BARRIER_PRESETS[activeBarrier] || BARRIER_PRESETS.none;

  const {
    mode,
    setMode,
    wsStatus,
    wsUrl,
    isStreaming,
    setIsStreaming,
    resistancePreset,
    setResistancePreset,
    simulateFormDip,
    setSimulateFormDip,
    telemetry,
    history,
    triggerManualRep,
    resetSession,
  } = useBandWebSocket({
    isAdaptedRoutine: activePlan.isAdapted,
    targetReps: activePlan.isAdapted ? 4 : 12,
  });

  return (
    <div className="app-shell">
      <TopNavHeader
        mode={mode}
        onModeChange={setMode}
        wsStatus={wsStatus}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        batteryPct={telemetry.battery_pct}
      />

      <main className="main-content no-print">
        {activeTab === 'dashboard' ? (
          <div className="dashboard-stack">
            <LiveCoachDashboard
              telemetry={telemetry}
              history={history}
              mode={mode}
              wsStatus={wsStatus}
              wsUrl={wsUrl}
              isStreaming={isStreaming}
              onToggleStream={() => setIsStreaming((v) => !v)}
              resistancePreset={resistancePreset}
              onChangeResistance={setResistancePreset}
              simulateFormDip={simulateFormDip}
              onToggleFormDip={() => setSimulateFormDip((v) => !v)}
              onTriggerRep={triggerManualRep}
              onResetSession={resetSession}
              isAdaptedRoutine={activePlan.isAdapted}
              onSwitchToSimulator={() => setMode('simulator')}
            />

            <BarrierAdaptationSandbox
              activeBarrier={activeBarrier}
              onSelectBarrier={setActiveBarrier}
            />
          </div>
        ) : (
          <HardwareBomExplorer />
        )}
      </main>

      <ClinicianPdfModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        telemetry={telemetry}
        activeBarrier={activeBarrier}
      />
    </div>
  );
}
