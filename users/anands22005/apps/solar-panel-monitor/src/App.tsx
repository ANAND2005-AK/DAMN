import { useState, useEffect, useCallback } from "react";
import "./styles.css";

/* ──────────────────────────────────────────────
   Animated Solar Panel SVG
   ────────────────────────────────────────────── */
function SolarPanelSVG() {
  return (
    <svg viewBox="0 0 280 180" width="100%" height="100%">
      {/* Panel frame */}
      <rect x="10" y="10" width="260" height="160" rx="6" fill="#1a237e" stroke="#90a4ae" strokeWidth="3" />

      {/* Grid lines - horizontal */}
      {[0, 1, 2, 3].map((i) => (
        <line key={`h${i}`} x1="10" y1={50 + i * 40} x2="270" y2={50 + i * 40} stroke="#3949ab" strokeWidth="1.5" />
      ))}

      {/* Grid lines - vertical */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={`v${i}`} x1={53 + i * 43} y1="10" x2={53 + i * 43} y2="170" stroke="#3949ab" strokeWidth="1.5" />
      ))}

      {/* Solar cells - 4x6 grid */}
      {Array.from({ length: 4 }).map((_, row) =>
        Array.from({ length: 6 }).map((_, col) => (
          <rect
            key={`cell-${row}-${col}`}
            x={15 + col * 43}
            y={15 + row * 40}
            width="38"
            height="35"
            rx="2"
            fill={`url(#cellGrad${(row + col) % 3})`}
            opacity={0.85 + Math.random() * 0.15}
          >
            <animate
              attributeName="opacity"
              values="0.85;1;0.85"
              dur={`${2 + (row + col) * 0.3}s`}
              repeatCount="indefinite"
            />
          </rect>
        ))
      )}

      {/* Reflection shimmer */}
      <rect x="10" y="10" width="260" height="160" rx="6" fill="url(#shimmer)" opacity="0.15">
        <animate attributeName="x" values="-260;280" dur="4s" repeatCount="indefinite" />
      </rect>

      {/* Bus bars */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`bus${i}`} x={52 + i * 43} y="10" width="2" height="160" fill="#c0c0c0" opacity="0.6" />
      ))}

      {/* Junction box */}
      <rect x="120" y="165" width="40" height="12" rx="3" fill="#37474f" stroke="#546e7a" strokeWidth="1" />

      {/* Defs */}
      <defs>
        <linearGradient id="cellGrad0" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a237e" />
          <stop offset="100%" stopColor="#283593" />
        </linearGradient>
        <linearGradient id="cellGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d47a1" />
          <stop offset="100%" stopColor="#1565c0" />
        </linearGradient>
        <linearGradient id="cellGrad2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2a80" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="40%" stopColor="transparent" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.6)" />
          <stop offset="60%" stopColor="transparent" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ──────────────────────────────────────────────
   Voltage Gauge SVG
   ────────────────────────────────────────────── */
function VoltageGauge({ value, max, unit }: { value: number; max: number; unit: string }) {
  const radius = 60;
  const circumference = Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);

  const getColor = () => {
    if (pct < 0.3) return "#ff3d3d";
    if (pct < 0.6) return "#ff8c00";
    return "#00e676";
  };

  return (
    <svg viewBox="0 0 160 100" width="100%" height="100%">
      {/* Background arc */}
      <path
        d={`M 20 85 A ${radius} ${radius} 0 0 1 140 85`}
        className="gauge-bg"
      />
      {/* Filled arc */}
      <path
        d={`M 20 85 A ${radius} ${radius} 0 0 1 140 85`}
        className="gauge-fill"
        stroke={getColor()}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ filter: `drop-shadow(0 0 6px ${getColor()})` }}
      />
      {/* Needle */}
      <line
        x1="80"
        y1="85"
        x2={80 + 50 * Math.cos(Math.PI - pct * Math.PI)}
        y2={85 - 50 * Math.sin(Math.PI - pct * Math.PI)}
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <animateTransform
          attributeName="transform"
          type="rotate"
          from={`${-180 + (value / max) * 180 - 5} 80 85`}
          to={`${-180 + (value / max) * 180 + 5} 80 85`}
          dur="2s"
          repeatCount="indefinite"
        />
      </line>
      {/* Center dot */}
      <circle cx="80" cy="85" r="4" fill={getColor()} />
      {/* Value */}
      <text x="80" y="70" className="gauge-value" fontSize="22" fontWeight="800">
        {value}
      </text>
      <text x="80" y="95" className="gauge-label" fontSize="10">
        {unit}
      </text>
    </svg>
  );
}

/* ──────────────────────────────────────────────
   Soiling Visualization
   ────────────────────────────────────────────── */
function SoilingVisual({ soilingPercent }: { soilingPercent: number }) {
  const dustParticles = Array.from({ length: 20 }, (_, i) => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 2 + Math.random() * 4,
    opacity: 0.2 + Math.random() * 0.4,
    delay: Math.random() * 5,
  }));

  return (
    <div className="soiling-visual">
      <div className="soiling-panel-mini">
        <SolarPanelSVG />
        {/* Dust overlay */}
        <svg
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {dustParticles.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.size * 0.3} fill="#8d6e63" opacity={p.opacity * (soilingPercent / 100)}>
              <animate
                attributeName="opacity"
                values={`${p.opacity * 0.5 * (soilingPercent / 100)};${p.opacity * (soilingPercent / 100)};${p.opacity * 0.5 * (soilingPercent / 100)}`}
                dur={`${3 + p.delay}s`}
                repeatCount="indefinite"
              />
            </circle>
          ))}
        </svg>
        <div className="soiling-overlay" />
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
    d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="rtc-clock">
      <div className="rtc-time">{formatTime(time)}</div>
      <div className="rtc-date">{formatDate(time)}</div>
      <div className="rtc-sync">
        <span className="rtc-sync-dot" />
        <span>NTP Synced • DS3231 Module</span>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Full Working Animation Scene
   ────────────────────────────────────────────── */
function WorkingScene() {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    left: 35 + Math.random() * 30,
    delay: i * 0.3,
    duration: 1.5 + Math.random(),
    size: 3 + Math.random() * 3,
  }));

  const sunRays = Array.from({ length: 12 }, (_, i) => ({
    angle: i * 30,
    length: 30 + Math.random() * 20,
  }));

  return (
    <div className="animation-stage">
      {/* Sun */}
      <div style={{ position: "absolute", top: "8%", left: "50%", transform: "translateX(-50%)" }}>
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="22" fill="url(#sunGrad)">
            <animate attributeName="r" values="22;24;22" dur="3s" repeatCount="indefinite" />
          </circle>
          {sunRays.map((ray, i) => (
            <line
              key={i}
              x1={50 + 26 * Math.cos((ray.angle * Math.PI) / 180)}
              y1={50 + 26 * Math.sin((ray.angle * Math.PI) / 180)}
              x2={50 + (26 + ray.length) * Math.cos((ray.angle * Math.PI) / 180)}
              y2={50 + (26 + ray.length) * Math.sin((ray.angle * Math.PI) / 180)}
              stroke="#ffd700"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.7"
            >
              <animate attributeName="opacity" values="0.4;0.9;0.4" dur={`${2 + i * 0.2}s`} repeatCount="indefinite" />
            </line>
          ))}
          <defs>
            <radialGradient id="sunGrad">
              <stop offset="0%" stopColor="#fff9c4" />
              <stop offset="50%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#ff8c00" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Clouds */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="cloud"
          style={{
            top: `${10 + i * 8}%`,
            width: `${80 + i * 30}px`,
            height: `${20 + i * 5}px`,
            animationDuration: `${20 + i * 8}s`,
            animationDelay: `${i * 5}s`,
          }}
        />
      ))}

      {/* Solar Panel */}
      <div style={{ position: "absolute", bottom: "25%", left: "50%", transform: "translateX(-50%)", width: "240px" }}>
        <div style={{ transform: "perspective(400px) rotateX(20deg)", animation: "panelTilt 6s ease-in-out infinite" }}>
          <SolarPanelSVG />
        </div>
      </div>

      {/* Energy particles falling from sun to panel */}
      {particles.map((p, i) => (
        <div
          key={i}
          className="energy-particle"
          style={{
            left: `${p.left}%`,
            top: "20%",
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      {/* Energy flow line from panel to battery */}
      <div className="energy-flow">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="energy-flow-particle"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>

      {/* Battery */}
      <div className="battery-icon">
        <div className="battery-fill" />
      </div>

      {/* Ground */}
      <div className="ground" />

      {/* Labels */}
      <div style={{ position: "absolute", bottom: "3%", left: "10%", color: "#94a3b8", fontSize: "0.7rem" }}>
        ☀ Solar Irradiance: 1000 W/m²
      </div>
      <div style={{ position: "absolute", bottom: "3%", right: "10%", color: "#94a3b8", fontSize: "0.7rem" }}>
        🔋 Charging: 85%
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
  const [power, setPower] = useState(354);
  const [soiling, setSoiling] = useState(12);
  const [temperature, setTemperature] = useState(42);
  const [efficiency, setEfficiency] = useState(94.2);

  // Simulate live data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setVoltage((v) => +(v + (Math.random() - 0.5) * 0.8).toFixed(1));
      setCurrent((c) => +(c + (Math.random() - 0.5) * 0.3).toFixed(1));
      setTemperature((t) => Math.round(t + (Math.random() - 0.5) * 2));
      setSoiling((s) => Math.max(0, Math.min(100, s + (Math.random() - 0.5) * 0.5)));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setPower(+(voltage * current).toFixed(0));
    setEfficiency(+(97 - soiling * 0.3 + (Math.random() - 0.5)).toFixed(1));
  }, [voltage, current, soiling]);

  return (
    <main className="page">
      {/* Hero Header */}
      <div className="hero-header">
        <h1>☀ Solar Panel Monitor</h1>
        <p>Real-time performance analytics — Voltage Threshold • Soiling Analysis • RTC Module</p>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">⚡</div>
          <div className="kpi-value">
            {voltage} <span className="kpi-unit">V</span>
          </div>
          <div className="kpi-label">Panel Voltage</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🔌</div>
          <div className="kpi-value">
            {current} <span className="kpi-unit">A</span>
          </div>
          <div className="kpi-label">Current Output</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">💡</div>
          <div className="kpi-value">
            {power} <span className="kpi-unit">W</span>
          </div>
          <div className="kpi-label">Power Output</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">🌡</div>
          <div className="kpi-value">
            {temperature} <span className="kpi-unit">°C</span>
          </div>
          <div className="kpi-label">Cell Temperature</div>
        </div>
      </div>

      {/* Working Animation */}
      <div className="working-section">
        <div className="working-title">
          <span>🔆</span> Live Working Solar Panel
        </div>
        <WorkingScene />
      </div>

      {/* Detail Cards */}
      <div className="detail-grid">
        {/* Voltage Threshold */}
        <div className="detail-card voltage">
          <div className="card-header">
            <div className="card-icon">⚡</div>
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
              <div className="v-param-label">Voc (Open)</div>
              <div className="v-param-value">45.2 V</div>
            </div>
            <div className="v-param">
              <div className="v-param-label">Vmp (Max Pwr)</div>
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
            <div className="card-icon">🧹</div>
            <div>
              <h3 className="card-title">Soiling Analysis</h3>
              <p className="card-subtitle">Panel cleanliness monitor</p>
            </div>
          </div>
          <SoilingVisual soilingPercent={soiling} />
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
            <div className="card-icon">🕐</div>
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
