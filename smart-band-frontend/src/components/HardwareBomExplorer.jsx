import React, { useState } from 'react';

const BOM_ITEMS = [
  {
    id: 'esp32',
    name: 'ESP32 Wi-Fi + BLE Microcontroller',
    role: 'Edge sampling (25Hz) & WebSocket client streaming',
    wiring: '3.3V / GND / Wi-Fi 802.11 b/g/n',
    costInr: 260,
    optional: false,
    savingTip: 'ESP32-C3 SuperMini cuts MCU cost by 35% vs full DevKit.',
  },
  {
    id: 'loadcell',
    name: '20kg / 50kg Strain Gauge Load Cell',
    role: 'Measures exact inline pull force (Newtons / kgf)',
    wiring: 'E+ (Red), E- (Black), A+ (White), A- (Green)',
    costInr: 145,
    optional: false,
    savingTip: 'Single bar/half-bridge load cell embedded inside band handle.',
  },
  {
    id: 'hx711',
    name: 'HX711 24-Bit Precision ADC Module',
    role: 'Amplifies mV strain bridge signal with 128x gain',
    wiring: 'DOUT → GPIO 4 • SCK → GPIO 5 • VCC → 3.3V',
    costInr: 55,
    optional: false,
    savingTip: 'Off-the-shelf 24-bit ADC eliminates expensive instrumentation amps.',
  },
  {
    id: 'mpu6050',
    name: 'MPU6050 6-Axis IMU (Accel + Gyro)',
    role: 'Tracks pelvic tilt & eccentric swing speed for form score',
    wiring: 'SDA → GPIO 21 • SCL → GPIO 22 (I2C @ 400kHz)',
    costInr: 95,
    optional: true,
    savingTip: 'Optional upgrade; force-curve cadence still works without IMU.',
  },
  {
    id: 'power',
    name: '3.7V 600mAh LiPo + TP4056 USB-C Charger',
    role: '8+ hours portable rehab telemetry per charge',
    wiring: 'BAT+ / BAT- → 3.3V LDO Regulator',
    costInr: 155,
    optional: false,
    savingTip: 'Shared USB-C charging eliminates disposable coin cells.',
  },
  {
    id: 'band',
    name: 'Medical-Grade TPE Band + Anchor Clip',
    role: 'Consistent elastic resistance & strain-cell housing',
    wiring: 'Mechanical inline carabiners',
    costInr: 180,
    optional: false,
    savingTip: 'Standard loop band swapped into a custom 3D-printed sleeve.',
  },
  {
    id: 'misc',
    name: 'Tactile Button, Status LED & Enclosure',
    role: 'Zero-calibration tare button & protective shell',
    wiring: 'Tare BTN → GPIO 15 • Status LED → GPIO 2',
    costInr: 60,
    optional: false,
    savingTip: 'Simple 2-part PLA snap shell printed in-house.',
  },
];

export function HardwareBomExplorer() {
  const [selectedId, setSelectedId] = useState('esp32');
  const [includeImu, setIncludeImu] = useState(true);

  const activeItems = BOM_ITEMS.filter((item) => includeImu || item.id !== 'mpu6050');
  const totalInr = activeItems.reduce((acc, item) => acc + item.costInr, 0);
  const selectedItem = activeItems.find((i) => i.id === selectedId) || activeItems[0];

  return (
    <section className="card hardware-card">
      <div className="card-header">
        <div>
          <div className="eyebrow">Feature 5 • Frugal Engineering (&lt; ₹1,000 Target)</div>
          <h2>Interactive Hardware BOM &amp; Sensor Architecture Explorer</h2>
        </div>

        <div className="budget-pill-group">
          <label className="imu-toggle">
            <input
              type="checkbox"
              checked={includeImu}
              onChange={(e) => setIncludeImu(e.target.checked)}
            />
            Include MPU6050 IMU (+₹95)
          </label>
          <div className="total-budget-badge">
            Total Build Cost: <strong>₹{totalInr}</strong>{' '}
            <span className="under-cap">(₹{1000 - totalInr} under ₹1,000 cap)</span>
          </div>
        </div>
      </div>

      <div className="hardware-grid">
        {/* Interactive SVG ESP32 Sensor Schematic */}
        <div className="schematic-panel">
          <div className="schematic-title">
            Click any hardware block to inspect pinouts &amp; cost engineering
          </div>
          <svg
            viewBox="0 0 680 340"
            className="esp32-svg"
            role="img"
            aria-label="ESP32 Load Cell and IMU Sensor Schematic"
          >
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#38bdf8" />
              </marker>
            </defs>

            {/* Connecting Signal Buses */}
            <line x1="150" y1="95" x2="235" y2="95" stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="163" y="85" fill="#94a3b8" fontSize="10">mV Wheatstone</text>

            <line x1="355" y1="95" x2="435" y2="145" stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="360" y="106" fill="#94a3b8" fontSize="10">DOUT/SCK</text>

            {includeImu && (
              <>
                <line x1="355" y1="245" x2="435" y2="190" stroke="#a78bfa" strokeWidth="2.5" markerEnd="url(#arrow)" />
                <text x="360" y="238" fill="#c4b5fd" fontSize="10">I2C SDA/SCL</text>
              </>
            )}

            <line x1="150" y1="245" x2="235" y2="245" stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
            <line x1="510" y1="225" x2="510" y2="275" stroke="#34d399" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="520" y="254" fill="#6ee7b7" fontSize="10">3.3V Regulated</text>

            <line x1="585" y1="168" x2="655" y2="168" stroke="#f59e0b" strokeWidth="2.5" markerEnd="url(#arrow)" />
            <text x="593" y="158" fill="#fcd34d" fontSize="10">WS 25Hz</text>

            {/* Node: Resistance Band + Load Cell */}
            <g
              className={`svg-node ${selectedId === 'loadcell' ? 'selected' : ''}`}
              onClick={() => setSelectedId('loadcell')}
            >
              <rect x="20" y="55" width="130" height="80" rx="10" />
              <text x="85" y="84" textAnchor="middle" className="node-title">Load Cell</text>
              <text x="85" y="102" textAnchor="middle" className="node-sub">20kg Strain Gauge</text>
              <text x="85" y="121" textAnchor="middle" className="node-price">₹145</text>
            </g>

            {/* Node: HX711 ADC */}
            <g
              className={`svg-node ${selectedId === 'hx711' ? 'selected' : ''}`}
              onClick={() => setSelectedId('hx711')}
            >
              <rect x="235" y="55" width="120" height="80" rx="10" />
              <text x="295" y="84" textAnchor="middle" className="node-title">HX711 ADC</text>
              <text x="295" y="102" textAnchor="middle" className="node-sub">24-Bit Amp</text>
              <text x="295" y="121" textAnchor="middle" className="node-price">₹55</text>
            </g>

            {/* Node: TPE Band Anchor */}
            <g
              className={`svg-node ${selectedId === 'band' ? 'selected' : ''}`}
              onClick={() => setSelectedId('band')}
            >
              <rect x="20" y="205" width="130" height="80" rx="10" />
              <text x="85" y="234" textAnchor="middle" className="node-title">TPE Band</text>
              <text x="85" y="252" textAnchor="middle" className="node-sub">Inline Anchor</text>
              <text x="85" y="271" textAnchor="middle" className="node-price">₹180</text>
            </g>

            {/* Node: MPU6050 IMU */}
            <g
              className={`svg-node ${selectedId === 'mpu6050' ? 'selected' : ''} ${!includeImu ? 'dimmed' : ''}`}
              onClick={() => includeImu && setSelectedId('mpu6050')}
            >
              <rect x="235" y="205" width="120" height="80" rx="10" />
              <text x="295" y="234" textAnchor="middle" className="node-title">MPU6050</text>
              <text x="295" y="252" textAnchor="middle" className="node-sub">6-Axis Form IMU</text>
              <text x="295" y="271" textAnchor="middle" className="node-price">
                {includeImu ? '₹95' : 'Optional'}
              </text>
            </g>

            {/* Node: ESP32 Core */}
            <g
              className={`svg-node core ${selectedId === 'esp32' ? 'selected' : ''}`}
              onClick={() => setSelectedId('esp32')}
            >
              <rect x="435" y="110" width="150" height="115" rx="12" />
              <text x="510" y="146" textAnchor="middle" className="node-title">ESP32 MCU</text>
              <text x="510" y="166" textAnchor="middle" className="node-sub">Wi-Fi WebSocket</text>
              <text x="510" y="184" textAnchor="middle" className="node-sub">Edge Rep Filter</text>
              <text x="510" y="206" textAnchor="middle" className="node-price">₹260</text>
            </g>

            {/* Node: Power */}
            <g
              className={`svg-node ${selectedId === 'power' ? 'selected' : ''}`}
              onClick={() => setSelectedId('power')}
            >
              <rect x="435" y="275" width="150" height="52" rx="10" />
              <text x="510" y="298" textAnchor="middle" className="node-title">LiPo + TP4056</text>
              <text x="510" y="316" textAnchor="middle" className="node-price">₹155 (USB-C)</text>
            </g>

            {/* Cloud / React App target */}
            <text x="632" y="192" fill="#fcd34d" fontSize="11" fontWeight="600">
              React UI
            </text>
          </svg>

          {/* Inspector Card for Selected Hardware Node */}
          <div className="node-inspector">
            <div className="inspector-top">
              <strong>{selectedItem.name}</strong>
              <span className="inspector-cost">₹{selectedItem.costInr}</span>
            </div>
            <p className="inspector-role">{selectedItem.role}</p>
            <div className="inspector-meta">
              <span><strong>Wiring:</strong> <code className="mono">{selectedItem.wiring}</code></span>
              <span><strong>Cost Strategy:</strong> {selectedItem.savingTip}</span>
            </div>
          </div>
        </div>

        {/* Itemized Sub-₹1,000 BOM Table */}
        <div className="bom-table-panel">
          <h3>Itemized Sub-₹1,000 Bill of Materials</h3>
          <table className="bom-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Purpose</th>
                <th className="num">Cost (₹)</th>
              </tr>
            </thead>
            <tbody>
              {activeItems.map((item) => (
                <tr
                  key={item.id}
                  className={selectedId === item.id ? 'active-row' : ''}
                  onClick={() => setSelectedId(item.id)}
                >
                  <td>
                    <strong>{item.name}</strong>
                    <div className="mono tiny">{item.wiring}</div>
                  </td>
                  <td>{item.role}</td>
                  <td className="num">₹{item.costInr}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>
                  <strong>Total Hardware Prototype Cost</strong>
                </td>
                <td className="num total-cell">₹{totalInr}</td>
              </tr>
            </tfoot>
          </table>

          <div className="budget-bar-card">
            <div className="budget-bar-labels">
              <span>₹0</span>
              <span>Used: ₹{totalInr} ({Math.round((totalInr / 1000) * 100)}%)</span>
              <span>₹1,000 Cap</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill budget-fill"
                style={{ width: `${Math.min(100, (totalInr / 1000) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
