import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, CartesianGrid, RadialBarChart, RadialBar,
  ComposedChart, Legend
} from "recharts";
import "./styles.css";

// Debug: simple test render
function DebugTest() {
  return <div style={{ background: 'red', color: 'white', padding: '20px', fontSize: '24px' }}>TEST RENDER WORKING</div>;
}

/* ──────────────────────────────────────────────
   Simulated Data Generators
   ────────────────────────────────────────────── */

function generateHourlyData() {
  const hours = [];
  for (let i = 0; i < 24; i++) {
    const sunFactor = Math.max(0, Math.sin((i - 6) * Math.PI / 12));
    const noise = 0.9 + Math.random() * 0.2;
    const power = Math.round(sunFactor * 420 * noise);
    const voltage = +(30 + sunFactor * 12 * noise).toFixed(1);
    const current = +(sunFactor * 9.5 * noise).toFixed(1);
    const temp = Math.round(25 + sunFactor * 20 + (Math.random() - 0.5) * 5);
    const efficiency = sunFactor > 0.1 ? +(85 + Math.random() * 12).toFixed(1) : 0;
    hours.push({
      time: `${i.toString().padStart(2, "0")}:00`,
      hour: i,
      power,
      voltage,
      current,
      temp,
      efficiency,
      energy: +(power / 1000).toFixed(2),
    });
  }
  return hours;
}

function generateWeeklyData() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day, i) => ({
    day,
    energy: +(2.5 + Math.random() * 3.5).toFixed(1),
    target: 4.2,
    efficiency: +(78 + Math.random() * 18).toFixed(1),
  }));
}

function generateSoilingTrend() {
  const data = [];
  let soiling = 3;
  for (let d = 0; d < 30; d++) {
    soiling += Math.random() * 0.8;
    if (d === 15) soiling = 2; // cleaning event
    data.push({
      day: `Day ${d + 1}`,
      soiling: +soiling.toFixed(1),
      cleanliness: +(100 - soiling).toFixed(1),
    });
  }
  return data;
}

function generateTempEfficiency() {
  const data = [];
  for (let t = 20; t <= 65; t += 2) {
    const eff = Math.max(60, 97 - (t - 25) * 0.4 + (Math.random() - 0.5) * 3);
    data.push({ temp: t, efficiency: +eff.toFixed(1) });
  }
  return data;
}

/* ──────────────────────────────────────────────
   Animated Solar Panel SVG (compact)
   ────────────────────────────────────────────── */
function SolarPanelSVG() {
  return (
    <svg viewBox="0 0 280 180" width="100%" height="100%">
      <rect x="10" y="10" width="260" height="160" rx="6" fill="#1a237e" stroke="#90a4ae" strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => (
        <line key={`h${i}`} x1="10" y1={50 + i * 40} x2="270" y2={50 + i * 40} stroke="#3949ab" strokeWidth="1.5" />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={`v${i}`} x1={53 + i * 43} y1="10" x2={53 + i * 43} y2="170" stroke="#3949ab" strokeWidth="1.5" />
      ))}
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
            <animate attributeName="opacity" values="0.85;1;0.85" dur={`${2 + (row + col) * 0.3}s`} repeatCount="indefinite" />
          </rect>
        ))
      )}
      <rect x="10" y="10" width="260" height="160" rx="6" fill="url(#shimmer)" opacity="0.15">
        <animate attributeName="x" values="-260;280" dur="4s" repeatCount="indefinite" />
      </rect>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={`bus${i}`} x={52 + i * 43} y="10" width="2" height="160" fill="#c0c0c0" opacity="0.6" />
      ))}
      <rect x="120" y="165" width="40" height="12" rx="3" fill="#37474f" stroke="#546e7a" strokeWidth="1" />
      <defs>
        <linearGradient id="cellGrad0" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a237e" /><stop offset="100%" stopColor="#283593" />
        </linearGradient>
        <linearGradient id="cellGrad1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d47a1" /><stop offset="100%" stopColor="#1565c0" />
        </linearGradient>
        <linearGradient id="cellGrad2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1b2a80" /><stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="shimmer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="transparent" /><stop offset="40%" stopColor="transparent" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.6)" /><stop offset="60%" stopColor="transparent" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ──────────────────────────────────────────────
   Working Scene (compact hero)
   ────────────────────────────────────────────── */
function WorkingScene() {
  const particles = Array.from({ length: 10 }, (_, i) => ({
    left: 35 + Math.random() * 30,
    delay: i * 0.3,
    duration: 1.5 + Math.random(),
    size: 3 + Math.random() * 3,
  }));
  const sunRays = Array.from({ length: 10 }, (_, i) => ({
    angle: i * 36,
    length: 25 + Math.random() * 15,
  }));

  return (
    <div className="animation-stage">
      <div style={{ position: "absolute", top: "5%", left: "50%", transform: "translateX(-50%)" }}>
        <svg width="80" height="80" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="20" fill="url(#sunGrad)">
            <animate attributeName="r" values="20;22;20" dur="3s" repeatCount="indefinite" />
          </circle>
          {sunRays.map((ray, i) => (
            <line key={i}
              x1={50 + 24 * Math.cos((ray.angle * Math.PI) / 180)}
              y1={50 + 24 * Math.sin((ray.angle * Math.PI) / 180)}
              x2={50 + (24 + ray.length) * Math.cos((ray.angle * Math.PI) / 180)}
              y2={50 + (24 + ray.length) * Math.sin((ray.angle * Math.PI) / 180)}
              stroke="#ffd700" strokeWidth="2" strokeLinecap="round" opacity="0.7"
            >
              <animate attributeName="opacity" values="0.4;0.9;0.4" dur={`${2 + i * 0.2}s`} repeatCount="indefinite" />
            </line>
          ))}
          <defs>
            <radialGradient id="sunGrad">
              <stop offset="0%" stopColor="#fff9c4" /><stop offset="50%" stopColor="#ffd700" /><stop offset="100%" stopColor="#ff8c00" />
            </radialGradient>
          </defs>
        </svg>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="cloud" style={{
          top: `${8 + i * 7}%`, width: `${70 + i * 25}px`, height: `${18 + i * 4}px`,
          animationDuration: `${18 + i * 7}s`, animationDelay: `${i * 4}s`,
        }} />
      ))}
      <div style={{ position: "absolute", bottom: "20%", left: "50%", transform: "translateX(-50%)", width: "200px" }}>
        <div style={{ transform: "perspective(400px) rotateX(20deg)", animation: "panelTilt 6s ease-in-out infinite" }}>
          <SolarPanelSVG />
        </div>
      </div>
      {particles.map((p, i) => (
        <div key={i} className="energy-particle" style={{
          left: `${p.left}%`, top: "18%", width: `${p.size}px`, height: `${p.size}px`,
          animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
        }} />
      ))}
      <div className="energy-flow">
        {[0, 1, 2].map((i) => (
          <div key={i} className="energy-flow-particle" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      </div>
      <div className="battery-icon"><div className="battery-fill" /></div>
      <div className="ground" />
    </div>
  );
}

/* ──────────────────────────────────────────────
   RTC Clock
   ────────────────────────────────────────────── */
function RTCClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="rtc-clock">
      <div className="rtc-time">
        {time.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
      </div>
      <div className="rtc-date">
        {time.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
      </div>
      <div className="rtc-sync">
        <span className="rtc-sync-dot" />
        <span>NTP Synced • DS3231</span>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   KPI Tile
   ────────────────────────────────────────────── */
function KpiTile({ icon, label, value, unit, trend, color }: {
  icon: string; label: string; value: string | number; unit: string;
  trend?: { value: string; up: boolean }; color: string;
}) {
  return (
    <div className="kpi-tile" style={{ "--kpi-accent": color } as React.CSSProperties}>
      <div className="kpi-top">
        <span className="kpi-icon">{icon}</span>
        {trend && (
          <span className={`kpi-trend ${trend.up ? "up" : "down"}`}>
            {trend.up ? "▲" : "▼"} {trend.value}
          </span>
        )}
      </div>
      <div className="kpi-value">{value}<span className="kpi-unit">{unit}</span></div>
      <div className="kpi-label">{label}</div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Status Indicator
   ────────────────────────────────────────────── */
function StatusRow({ label, value, status }: { label: string; value: string; status: "ok" | "warn" | "error" }) {
  return (
    <div className="status-row">
      <span className={`status-dot ${status}`} />
      <span className="status-label">{label}</span>
      <span className="status-value">{value}</span>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Custom Tooltip
   ────────────────────────────────────────────── */
function ChartTooltip({ active, payload, label, formatter }: {
  active?: boolean; payload?: Array<{ color: string; name: string; value: number }>;
  label?: string; formatter?: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const fmt = formatter ?? ((v: number) => String(v));
  return (
    <div className="chart-tooltip">
      <div className="tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="tooltip-row">
          <span className="tooltip-swatch" style={{ background: p.color }} />
          <span className="tooltip-name">{p.name}</span>
          <span className="tooltip-value">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

/* ──────────────────────────────────────────────
   Main App
   ────────────────────────────────────────────── */
export default function App() {
  return <DebugTest />;
  // Temporarily disabled for debugging
  /*
  const hourlyData = useMemo(() => generateHourlyData(), []);
  const weeklyData = useMemo(() => generateWeeklyData(), []);
  const soilingTrend = useMemo(() => generateSoilingTrend(), []);
  const tempEffData = useMemo(() => generateTempEfficiency(), []);

  const [live, setLive] = useState({
    voltage: 38.5, current: 9.2, power: 354, temp: 42,
    soiling: 12, efficiency: 94.2, battery: 85, irradiance: 870,
  });

  useEffect(() => {
    const iv = setInterval(() => {
      setLive((prev) => {
        const voltage = +(prev.voltage + (Math.random() - 0.5) * 0.8).toFixed(1);
        const current = +(Math.max(0, prev.current + (Math.random() - 0.5) * 0.3)).toFixed(1);
        const power = +(voltage * current).toFixed(0);
        const temp = Math.round(prev.temp + (Math.random() - 0.5) * 2);
        const soiling = Math.max(0, Math.min(100, prev.soiling + (Math.random() - 0.5) * 0.3));
        const efficiency = +(97 - soiling * 0.3 + (Math.random() - 0.5)).toFixed(1);
        const battery = Math.min(100, +(prev.battery + Math.random() * 0.2).toFixed(0));
        const irradiance = Math.max(0, Math.round(prev.irradiance + (Math.random() - 0.5) * 30));
        return { voltage, current, power, temp, soiling, efficiency, battery, irradiance };
      });
    }, 2000);
    return () => clearInterval(iv);
  }, []);

  const energyToday = hourlyData.reduce((s, d) => s + d.energy, 0).toFixed(1);
  const peakPower = Math.max(...hourlyData.map((d) => d.power));
  const co2Saved = (parseFloat(energyToday) * 0.42).toFixed(1);

  return (
    <main className="dashboard">
      {/* ── Header ── */}
      <header className="dash-header">
        <div>
          <h1>Solar Panel Monitor</h1>
          <p>Real-time performance analytics — Array #1 • Zone A • 420 Wp</p>
        </div>
        <div className="header-right">
          <RTCClock />
          <div className="live-badge"><span className="live-dot" /> LIVE</div>
        </div>
      </header>

      {/* ── Animated Scene ── */}
      <section className="scene-section">
        <WorkingScene />
        <div className="scene-overlay-left">
          <div className="scene-stat"><span className="scene-stat-label">Irradiance</span><span className="scene-stat-val">{live.irradiance} W/m²</span></div>
          <div className="scene-stat"><span className="scene-stat-label">Panel Power</span><span className="scene-stat-val">{live.power} W</span></div>
        </div>
        <div className="scene-overlay-right">
          <div className="scene-stat"><span className="scene-stat-label">Battery</span><span className="scene-stat-val">{live.battery}%</span></div>
          <div className="scene-stat"><span className="scene-stat-label">Efficiency</span><span className="scene-stat-val">{live.efficiency}%</span></div>
        </div>
      </section>

      {/* ── KPI Row ── */}
      <section className="kpi-row">
        <KpiTile icon="⚡" label="Panel Voltage" value={live.voltage} unit="V" trend={{ value: "2.1%", up: true }} color="#ff8c00" />
        <KpiTile icon="🔌" label="Current Output" value={live.current} unit="A" trend={{ value: "0.8%", up: true }} color="#1e90ff" />
        <KpiTile icon="💡" label="Power Output" value={live.power} unit="W" trend={{ value: "3.2%", up: true }} color="#ffd700" />
        <KpiTile icon="🌡" label="Cell Temperature" value={live.temp} unit="°C" trend={{ value: "1.5°C", up: false }} color="#ff5252" />
        <KpiTile icon="🔋" label="Battery Level" value={live.battery} unit="%" trend={{ value: "5%", up: true }} color="#00e676" />
        <KpiTile icon="☀" label="Irradiance" value={live.irradiance} unit="W/m²" trend={{ value: "12%", up: true }} color="#ffab00" />
        <KpiTile icon="📊" label="Energy Today" value={energyToday} unit="kWh" trend={{ value: "8%", up: true }} color="#7c4dff" />
        <KpiTile icon="🌿" label="CO₂ Saved" value={co2Saved} unit="kg" trend={{ value: "6%", up: true }} color="#69f0ae" />
      </section>

      {/* ── Charts Row 1 ── */}
      <section className="charts-row-2">
        {/* Power Output (Area) */}
        <div className="chart-card wide">
          <div className="chart-header">
            <h3>⚡ Power Output — 24h</h3>
            <span className="chart-badge">Peak: {peakPower} W</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={hourlyData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                <defs>
                  <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffd700" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#ffd700" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={40} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v} W`} />} />
                <Area type="monotone" dataKey="power" name="Power" stroke="#ffd700" strokeWidth={2} fill="url(#powerGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Voltage & Current (Line) */}
        <div className="chart-card wide">
          <div className="chart-header">
            <h3>📈 Voltage & Current — 24h</h3>
            <span className="chart-badge">MPPT Range</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={hourlyData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis yAxisId="v" tickLine={false} axisLine={false} tick={{ fill: "#ff8c00", fontSize: 11 }} width={40} />
                <YAxis yAxisId="a" orientation="right" tickLine={false} axisLine={false} tick={{ fill: "#1e90ff", fontSize: 11 }} width={40} />
                <Tooltip content={<ChartTooltip formatter={(v) => String(v)} />} />
                <Line yAxisId="v" type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#ff8c00" strokeWidth={2} dot={false} />
                <Line yAxisId="a" type="monotone" dataKey="current" name="Current (A)" stroke="#1e90ff" strokeWidth={2} dot={false} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ── Charts Row 2 ── */}
      <section className="charts-row-3">
        {/* Weekly Energy */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>📊 Weekly Energy</h3>
            <span className="chart-badge">kWh</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={weeklyData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={32} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v} kWh`} />} />
                <Bar dataKey="energy" name="Energy" fill="var(--chart-1, #7c4dff)" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="target" name="Target" stroke="#ff5252" strokeWidth={2} strokeDasharray="6 3" dot={false} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Temperature vs Efficiency */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>🌡 Temp vs Efficiency</h3>
            <span className="chart-badge">Correlation</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={tempEffData} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                <defs>
                  <linearGradient id="effGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00e676" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#00e676" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="temp" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} label={{ value: "°C", position: "insideBottomRight", offset: -4, fill: "#64748b", fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={32} domain={[55, 100]} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
                <Area type="monotone" dataKey="efficiency" name="Efficiency" stroke="#00e676" strokeWidth={2} fill="url(#effGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Soiling Trend */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>🧹 Soiling Trend — 30d</h3>
            <span className="chart-badge">{live.soiling.toFixed(1)}% now</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={soilingTrend} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
                <defs>
                  <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8d6e63" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#8d6e63" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 10 }} interval={4} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={32} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
                <Area type="monotone" dataKey="soiling" name="Soiling" stroke="#8d6e63" strokeWidth={2} fill="url(#soilGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* ── Bottom Row: Voltage Gauge + System Status + Efficiency ── */}
      <section className="bottom-row">
        {/* Voltage Gauge Card */}
        <div className="info-card voltage-card">
          <div className="info-card-header">
            <span className="info-icon">⚡</span>
            <div>
              <h3>Voltage Threshold</h3>
              <p>MPPT Operating Range</p>
            </div>
          </div>
          <div className="voltage-gauge-wrap">
            <svg viewBox="0 0 160 100" width="100%" height="100%">
              <path d="M 20 85 A 60 60 0 0 1 140 85" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
              <path d="M 20 85 A 60 60 0 0 1 140 85" fill="none" stroke="#ff8c00" strokeWidth="12"
                strokeDasharray={Math.PI * 60} strokeDashoffset={Math.PI * 60 * (1 - live.voltage / 60)}
                strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px #ff8c00)", transition: "stroke-dashoffset 1s ease" }} />
              <text x="80" y="68" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="800">{live.voltage}</text>
              <text x="80" y="88" textAnchor="middle" fill="#94a3b8" fontSize="10">Volts</text>
            </svg>
          </div>
          <div className="voltage-params">
            <div className="v-param"><div className="v-param-label">Voc</div><div className="v-param-value">45.2 V</div></div>
            <div className="v-param"><div className="v-param-label">Vmp</div><div className="v-param-value">{live.voltage} V</div></div>
            <div className="v-param"><div className="v-param-label">Min</div><div className="v-param-value warn">30.0 V</div></div>
            <div className="v-param"><div className="v-param-label">Max</div><div className="v-param-value danger">48.0 V</div></div>
          </div>
        </div>

        {/* System Status */}
        <div className="info-card status-card">
          <div className="info-card-header">
            <span className="info-icon">🖥</span>
            <div>
              <h3>System Status</h3>
              <p>All subsystems</p>
            </div>
          </div>
          <div className="status-list">
            <StatusRow label="Inverter" value="Online" status="ok" />
            <StatusRow label="MPPT Tracker" value="Tracking" status="ok" />
            <StatusRow label="Grid Connection" value="Synchronized" status="ok" />
            <StatusRow label="Battery BMS" value={`${live.battery}% charged`} status="ok" />
            <StatusRow label="Soiling Level" value={live.soiling < 10 ? "Low" : live.soiling < 20 ? "Moderate" : "High"} status={live.soiling < 10 ? "ok" : live.soiling < 20 ? "warn" : "error"} />
            <StatusRow label="Temperature" value={live.temp < 50 ? "Normal" : "Elevated"} status={live.temp < 50 ? "ok" : "warn"} />
            <StatusRow label="Communication" value="4G Connected" status="ok" />
            <StatusRow label="Firmware" value="v3.2.1" status="ok" />
          </div>
        </div>

        {/* Efficiency Radial */}
        <div className="info-card efficiency-card">
          <div className="info-card-header">
            <span className="info-icon">📊</span>
            <div>
              <h3>Panel Efficiency</h3>
              <p>Real-time conversion rate</p>
            </div>
          </div>
          <div className="radial-wrap">
            <ResponsiveContainer width="100%" height={180}>
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={[{ name: "Efficiency", value: live.efficiency, fill: live.efficiency > 90 ? "#00e676" : live.efficiency > 80 ? "#ff8c00" : "#ff3d3d" }]} startAngle={180} endAngle={0}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: "rgba(255,255,255,0.06)" }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="radial-center">
              <span className="radial-value">{live.efficiency}%</span>
              <span className="radial-label">Efficiency</span>
            </div>
          </div>
          <div className="efficiency-details">
            <div className="eff-detail"><span className="eff-label">Fill Factor</span><span className="eff-val">0.78</span></div>
            <div className="eff-detail"><span className="eff-label">Performance Ratio</span><span className="eff-val">82.4%</span></div>
            <div className="eff-detail"><span className="eff-label">Capacity Factor</span><span className="eff-val">18.7%</span></div>
            <div className="eff-detail"><span className="eff-label">Degradation</span><span className="eff-val">0.5%/yr</span></div>
          </div>
        </div>
      </section>

      {/* ── Hourly Energy Breakdown ── */}
      <section className="hourly-section">
        <div className="chart-card full-width">
          <div className="chart-header">
            <h3>🔋 Hourly Energy Breakdown</h3>
            <span className="chart-badge">Total: {energyToday} kWh</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourlyData} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 11 }} width={40} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v} kWh`} />} />
                <Bar dataKey="energy" name="Energy" fill="#7c4dff" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </main>
  );
  */
}
