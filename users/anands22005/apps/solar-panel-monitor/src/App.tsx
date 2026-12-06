import { useState, useEffect } from "react";
import "./styles.css";

/* ──────────────────────────────────────────────
   Voltage Gauge SVG
   ────────────────────────────────────────────── */
function VoltageGauge({ value, max, unit }: { value: number; max: number; unit: string }) {
  const radius = 55;
  const circumference = Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);
  const angle = -180 + pct * 180;

  const getColor = () => {
    if (pct < 0.3) return "#ff3d3d";
    if (pct < 0.6) return "#ff8c00";
    return "#00e676";
  };

  return (
    <svg viewBox="0 0 160 100" width="100%" height="100%">
      <path d={`M 20 85 A ${radius} ${radius} 0 0 1 140 85`} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
      <path
        d={`M 20 85 A ${radius} ${radius} 0 0 1 140 85`}
        fill="none"
        stroke={getColor()}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ filter: `drop-shadow(0 0 6px ${getColor()})`, transition: "stroke-dashoffset 1s ease" }}
      />
      <line
        x1="80" y1="85"
        x2={80 + 45 * Math.cos((angle * Math.PI) / 180)}
        y2={85 + 45 * Math.sin((angle * Math.PI) / 180)}
        stroke="#fff" strokeWidth="2" strokeLinecap="round"
      />
      <circle cx="80" cy="85" r="4" fill={getColor()} />
      <text x="80" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">{value}</text>
      <text x="80" y="95" textAnchor="middle" fontSize="9" fill="#94a3b8">{unit}</text>
    </svg>
  );
}

/* ──────────────────────────────────────────────
   PCB Circuit Board Visual
   ────────────────────────────────────────────── */
function PCBVisual({ voltage, current }: { voltage: number; current: number }) {
  return (
    <div className="pcb-visual">
      {/* PCB Traces */}
      <div className="pcb-trace" style={{ top: 20, left: 10, width: 60, height: 2 }} />
      <div className="pcb-trace" style={{ top: 20, left: 10, width: 2, height: 40 }} />
      <div className="pcb-trace" style={{ top: 60, left: 10, width: 80, height: 2 }} />
      <div className="pcb-trace" style={{ top: 30, left: 100, width: 2, height: 50 }} />
      <div className="pcb-trace" style={{ top: 80, left: 50, width: 100, height: 2 }} />
      <div className="pcb-trace" style={{ top: 20, left: 150, width: 2, height: 60 }} />
      <div className="pcb-trace" style={{ top: 100, left: 10, width: 120, height: 2 }} />
      <div className="pcb-trace" style={{ top: 40, left: 180, width: 50, height: 2 }} />

      {/* Main MCU Chip */}
      <div className="pcb-chip" style={{ top: 30, left: 40, width: 50, height: 30 }}>
        ATmega328
      </div>

      {/* Voltage Regulator */}
      <div className="pcb-chip" style={{ top: 80, left: 20, width: 30, height: 16 }}>
        LM7805
      </div>

      {/* RTC Module */}
      <div className="pcb-chip" style={{ top: 70, left: 120, width: 40, height: 20 }}>
        DS3231
      </div>

      {/* ADC Chip */}
      <div className="pcb-chip" style={{ top: 10, left: 130, width: 35, height: 16 }}>
        ADS1115
      </div>

      {/* LEDs */}
      <div className="pcb-led green" style={{ top: 15, left: 20 }} />
      <div className="pcb-led blue" style={{ top: 15, left: 35 }} />
      <div className="pcb-led red" style={{ top: 15, left: 50 }} />

      {/* Resistors */}
      <div className="pcb-resistor" style={{ top: 50, left: 100 }} />
      <div className="pcb-resistor" style={{ top: 50, left: 130 }} />
      <div className="pcb-resistor" style={{ top: 50, left: 160 }} />

      {/* Capacitors */}
      <div className="pcb-capacitor" style={{ top: 100, left: 140 }} />
      <div className="pcb-capacitor" style={{ top: 100, left: 155 }} />
      <div className="pcb-capacitor" style={{ top: 100, left: 170 }} />

      {/* Connector - Panel Input */}
      <div className="pcb-connector" style={{ top: 10, left: 5 }}>
        <div className="pcb-pin" />
        <div className="pcb-pin" />
        <div className="pcb-pin" />
        <div className="pcb-pin" />
      </div>

      {/* Connector - USB */}
      <div className="pcb-connector" style={{ bottom: 10, right: 10, width: 30, height: 12 }}>
        <div className="pcb-pin" style={{ height: 6 }} />
        <div className="pcb-pin" style={{ height: 6 }} />
        <div className="pcb-pin" style={{ height: 6 }} />
        <div className="pcb-pin" style={{ height: 6 }} />
      </div>

      {/* Live data overlay */}
      <div style={{
        position: "absolute",
        bottom: 8,
        left: 8,
        fontSize: "0.55rem",
        color: "#00e676",
        fontFamily: "monospace",
        background: "rgba(0,0,0,0.5)",
        padding: "3px 6px",
        borderRadius: 4,
      }}>
        V:{voltage.toFixed(1)}V | I:{current.toFixed(1)}A
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   RTC Clock
   ────────────────────────────────────────────── */
function RTCClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

  const formatDate = (d: Date) =>
    d.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" });

  return (
    <div className="rtc-clock">
      <div className="rtc-time">{formatTime(time)}</div>
      <div className="rtc-date">{formatDate(time)}</div>
      <div className="rtc-sync">
        <span className="rtc-sync-dot" />
        <span>NTP Synced • DS3231 ±2ppm</span>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Main App
   ────────────────────────────────────────────── */
export default function App() {
  const [voltage, setVoltage] = useState(38.5);
  const [current, setCurrent] = useState(9.2);
  const [soiling, setSoiling] = useState(12);
  const [temperature, setTemperature] = useState(42);
  const [efficiency, setEfficiency] = useState(94.2);
  const [irradiance, setIrradiance] = useState(980);

  // Simulate live sensor data
  useEffect(() => {
    const interval = setInterval(() => {
      setVoltage((v) => +(v + (Math.random() - 0.5) * 0.6).toFixed(1));
      setCurrent((c) => +(c + (Math.random() - 0.5) * 0.2).toFixed(1));
      setTemperature((t) => Math.round(t + (Math.random() - 0.5) * 1.5));
      setSoiling((s) => Math.max(0, Math.min(100, +(s + (Math.random() - 0.5) * 0.3).toFixed(1))));
      setIrradiance((i) => Math.round(i + (Math.random() - 0.5) * 15));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setEfficiency(+(97 - soiling * 0.3 + (Math.random() - 0.5) * 0.5).toFixed(1));
  }, [soiling]);

  const power = +(voltage * current).toFixed(0);

  // Energy particles for animation
  const particles = Array.from({ length: 10 }, (_, i) => ({
    left: 35 + Math.random() * 30,
    delay: i * 0.4,
    duration: 1.2 + Math.random() * 0.8,
    size: 2 + Math.random() * 3,
  }));

  // Sun rays
  const sunRays = Array.from({ length: 12 }, (_, i) => ({
    angle: i * 30,
    length: 25 + Math.random() * 20,
    delay: i * 0.15,
  }));

  return (
    <main className="page">
      {/* Hero Header */}
      <div className="hero-header">
        <h1>☀ Solar Panel Monitoring System</h1>
        <p>Real-time voltage threshold • soiling analysis • RTC module — Live from your panel</p>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">⚡</div>
          <div className="kpi-value">{voltage} <span className="kpi-unit">V</span></div>
          <div className="kpi-label">Panel Voltage</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🔌</div>
          <div className="kpi-value">{current} <span className="kpi-unit">A</span></div>
          <div className="kpi-label">Current Output</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">💡</div>
          <div className="kpi-value">{power} <span className="kpi-unit">W</span></div>
          <div className="kpi-label">Power Output</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🌡</div>
          <div className="kpi-value">{temperature} <span className="kpi-unit">°C</span></div>
          <div className="kpi-label">Cell Temp</div>
        </div>
      </div>

      {/* Main System Layout: Panel + Circuit Board */}
      <div className="system-layout">
        {/* Solar Panel Scene */}
        <div className="panel-scene">
          {/* Status Badge */}
          <div className="status-badge">
            <span className="status-dot" />
            <span className="status-text">System Active</span>
          </div>

          {/* Sun */}
          <div className="sun-container">
            <div className="sun-core" />
            <div className="sun-rays">
              {sunRays.map((ray, i) => (
                <div
                  key={i}
                  className="sun-ray"
                  style={{
                    transform: `rotate(${ray.angle}deg)`,
                    height: `${ray.length}px`,
                    animationDelay: `${ray.delay}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Energy Particles */}
          {particles.map((p, i) => (
            <div
              key={i}
              className="energy-particle"
              style={{
                left: `${p.left}%`,
                top: "18%",
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
              }}
            />
          ))}

          {/* Solar Panel Assembly */}
          <div className="panel-assembly">
            <div className="panel-frame">
              <div className="panel-cells">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className="solar-cell"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>
            <div className="panel-stand" />
          </div>

          {/* Wires from panel */}
          <div className="wire wire-red wire-pulse" style={{ bottom: "16%", left: "42%", width: 3, height: 40, transform: "rotate(15deg)" }} />
          <div className="wire wire-black wire-pulse" style={{ bottom: "16%", left: "46%", width: 3, height: 40, transform: "rotate(10deg)" }} />

          {/* Ground */}
          <div className="ground-strip" />

          {/* Bottom labels */}
          <div style={{ position: "absolute", bottom: 4, left: 12, color: "#94a3b8", fontSize: "0.65rem" }}>
            ☀ Irradiance: {irradiance} W/m²
          </div>
          <div style={{ position: "absolute", bottom: 4, right: 12, color: "#94a3b8", fontSize: "0.65rem" }}>
            ⚡ {power}W generating
          </div>
        </div>

        {/* Circuit Board */}
        <div className="circuit-board">
          <div className="circuit-header">
            <div className="circuit-icon">🔧</div>
            <div>
              <div className="circuit-title">Monitoring Circuit</div>
              <div className="circuit-subtitle">ATmega328P + ADS1115 + DS3231</div>
            </div>
          </div>

          <PCBVisual voltage={voltage} current={current} />

          {/* Component Legend */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, fontSize: "0.65rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#00e676", boxShadow: "0 0 6px #00e676" }} />
              Power LED
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#1e90ff", boxShadow: "0 0 6px #1e90ff" }} />
              Data Active
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8" }}>
              <div style={{ width: 20, height: 6, background: "linear-gradient(90deg,#8d6e63,#a1887f,#8d6e63)", borderRadius: 2 }} />
              Resistors
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#94a3b8" }}>
              <div style={{ width: 10, height: 14, background: "#2196f3", borderRadius: 2, border: "1px solid #1565c0" }} />
              Capacitors
            </div>
          </div>

          {/* Mini readings */}
          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
            {[
              { label: "Voc", value: "45.2V", color: "#ff8c00" },
              { label: "Isc", value: "9.8A", color: "#1e90ff" },
              { label: "Pmax", value: `${power}W`, color: "#00e676" },
            ].map((item) => (
              <div key={item.label} style={{
                background: "rgba(255,255,255,0.04)",
                borderRadius: 8,
                padding: "6px 8px",
                textAlign: "center",
              }}>
                <div style={{ fontSize: "0.55rem", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em" }}>{item.label}</div>
                <div style={{ fontSize: "0.85rem", fontWeight: 700, color: item.color, marginTop: 2 }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detail Cards */}
      <div className="detail-grid">
        {/* Voltage Threshold */}
        <div className="detail-card voltage">
          <div className="card-header">
            <div className="card-icon-box">⚡</div>
            <div>
              <h3 className="card-title">Voltage Threshold</h3>
              <p className="card-subtitle">MPPT operating range</p>
            </div>
          </div>
          <div className="voltage-gauge">
            <VoltageGauge value={voltage} max={60} unit="Volts" />
          </div>
          <div className="voltage-params">
            <div className="v-param">
              <div className="v-param-label">Voc (Open Circuit)</div>
              <div className="v-param-value">45.2 V</div>
            </div>
            <div className="v-param">
              <div className="v-param-label">Vmp (Max Power)</div>
              <div className="v-param-value">{voltage} V</div>
            </div>
            <div className="v-param">
              <div className="v-param-label">Min Threshold</div>
              <div className="v-param-value" style={{ color: "#ff8c00" }}>30.0 V</div>
            </div>
            <div className="v-param">
              <div className="v-param-label">Max Threshold</div>
              <div className="v-param-value" style={{ color: "#ff3d3d" }}>48.0 V</div>
            </div>
          </div>
        </div>

        {/* Soiling Analysis */}
        <div className="detail-card soiling">
          <div className="card-header">
            <div className="card-icon-box">🧹</div>
            <div>
              <h3 className="card-title">Soiling Analysis</h3>
              <p className="card-subtitle">Panel cleanliness monitor</p>
            </div>
          </div>
          <div className="soiling-visual">
            <div className="soiling-dust" />
            {/* Mini panel cells */}
            <div style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateColumns: "repeat(6, 1fr)",
              gridTemplateRows: "repeat(3, 1fr)",
              gap: 2,
              padding: 6,
            }}>
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} style={{
                  background: "linear-gradient(135deg, #1a237e, #283593)",
                  borderRadius: 1,
                  opacity: 0.7 + Math.random() * 0.3,
                }} />
              ))}
            </div>
          </div>
          <div className="soiling-bar-container">
            <div className="soiling-bar-label">
              <span>Cleanliness</span>
              <span>{(100 - soiling).toFixed(1)}%</span>
            </div>
            <div className="soiling-bar-track">
              <div className="soiling-bar-fill" style={{ width: `${100 - soiling}%` }} />
            </div>
          </div>
          <div className="soiling-stats">
            <div className="soil-stat">
              <div className="soil-stat-label">Soiling Loss</div>
              <div className={`soil-stat-value ${soiling < 5 ? "good" : soiling < 15 ? "warn" : "bad"}`}>
                {soiling.toFixed(1)}%
              </div>
            </div>
            <div className="soil-stat">
              <div className="soil-stat-label">Efficiency</div>
              <div className={`soil-stat-value ${efficiency > 90 ? "good" : efficiency > 80 ? "warn" : "bad"}`}>
                {efficiency}%
              </div>
            </div>
          </div>
        </div>

        {/* RTC Module */}
        <div className="detail-card rtc">
          <div className="card-header">
            <div className="card-icon-box">🕐</div>
            <div>
              <h3 className="card-title">RTC Module</h3>
              <p className="card-subtitle">Real-Time Clock sync</p>
            </div>
          </div>
          <RTCClock />
          <div className="rtc-details">
            <div className="rtc-detail">
              <div className="rtc-detail-label">Module</div>
              <div className="rtc-detail-value">DS3231</div>
            </div>
            <div className="rtc-detail">
              <div className="rtc-detail-label">Accuracy</div>
              <div className="rtc-detail-value">±2 ppm</div>
            </div>
            <div className="rtc-detail">
              <div className="rtc-detail-label">Log Interval</div>
              <div className="rtc-detail-value">5 min</div>
            </div>
            <div className="rtc-detail">
              <div className="rtc-detail-label">Backup</div>
              <div className="rtc-detail-value">CR2032</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
