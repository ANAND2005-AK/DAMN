import { useState, useEffect, useMemo } from "react";
import {
  ResponsiveContainer, PieChart, Pie, Cell,
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  RadialBarChart, RadialBar, ComposedChart
} from "recharts";
import "./styles.css";

// Generate realistic solar monitoring data
function generatePanelData() {
  const panels = [];
  for (let i = 1; i <= 24; i++) {
    const efficiency = 75 + Math.random() * 20;
    const power = 300 + Math.random() * 150;
    const voltage = 35 + Math.random() * 10;
    const current = 8 + Math.random() * 4;
    const temp = 25 + Math.random() * 20;
    panels.push({
      id: `P${i.toString().padStart(2, "0")}`,
      efficiency: +efficiency.toFixed(1),
      power: +power.toFixed(0),
      voltage: +voltage.toFixed(1),
      current: +current.toFixed(1),
      temp: +temp.toFixed(0),
      status: efficiency > 85 ? "optimal" : efficiency > 70 ? "normal" : "warning",
    });
  }
  return panels;
}

function generateHourlyData() {
  const hours = [];
  for (let i = 0; i < 24; i++) {
    const sunFactor = Math.max(0, Math.sin((i - 6) * Math.PI / 12));
    const noise = 0.9 + Math.random() * 0.2;
    hours.push({
      time: `${i.toString().padStart(2, "0")}:00`,
      power: Math.round(sunFactor * 8500 * noise),
      energy: +(sunFactor * 8.5 * noise).toFixed(1),
      efficiency: +(80 + Math.random() * 15).toFixed(1),
    });
  }
  return hours;
}

function generateWeeklyData() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((day) => ({
    day,
    energy: +(45 + Math.random() * 25).toFixed(1),
    target: 55,
  }));
}

function generateMonthlyData() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  return months.map((month) => ({
    month,
    production: +(1200 + Math.random() * 400).toFixed(0),
    consumption: +(800 + Math.random() * 300).toFixed(0),
    grid: +(200 + Math.random() * 150).toFixed(0),
  }));
}

// Status distribution for donut chart
function getStatusDistribution(panels: any[]) {
  const optimal = panels.filter((p) => p.status === "optimal").length;
  const normal = panels.filter((p) => p.status === "normal").length;
  const warning = panels.filter((p) => p.status === "warning").length;
  return [
    { name: "Optimal", value: optimal, color: "#00e676" },
    { name: "Normal", value: normal, color: "#ffd700" },
    { name: "Warning", value: warning, color: "#ff5252" },
  ];
}

// Panel efficiency distribution for heatmap
function generateEfficiencyHeatmap() {
  const data = [];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      data.push({
        panel: `P${(row * 6 + col + 1).toString().padStart(2, "0")}`,
        row: row + 1,
        col: col + 1,
        efficiency: +(70 + Math.random() * 25).toFixed(1),
      });
    }
  }
  return data;
}

export default function App() {
  const panelData = useMemo(() => generatePanelData(), []);
  const hourlyData = useMemo(() => generateHourlyData(), []);
  const weeklyData = useMemo(() => generateWeeklyData(), []);
  const monthlyData = useMemo(() => generateMonthlyData(), []);
  const heatmapData = useMemo(() => generateEfficiencyHeatmap(), []);
  const statusData = useMemo(() => getStatusDistribution(panelData), [panelData]);

  const [live, setLive] = useState({
    totalPower: 7842,
    totalEnergy: 62.4,
    avgEfficiency: 87.3,
    batteryLevel: 78,
    gridExport: 1240,
    co2Saved: 28.6,
  });

  useEffect(() => {
    const iv = setInterval(() => {
      setLive((prev) => ({
        totalPower: Math.round(prev.totalPower + (Math.random() - 0.5) * 200),
        totalEnergy: +(prev.totalEnergy + Math.random() * 0.1).toFixed(1),
        avgEfficiency: +(prev.avgEfficiency + (Math.random() - 0.5) * 0.5).toFixed(1),
        batteryLevel: Math.min(100, Math.max(0, prev.batteryLevel + (Math.random() - 0.5) * 2)),
        gridExport: Math.round(prev.gridExport + (Math.random() - 0.5) * 50),
        co2Saved: +(prev.co2Saved + Math.random() * 0.05).toFixed(1),
      }));
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  const totalPanels = panelData.length;
  const optimalPanels = panelData.filter((p) => p.status === "optimal").length;

  return (
    <main className="dashboard">
      {/* Header */}
      <header className="dash-header">
        <div>
          <h1>Solar Panel Monitor</h1>
          <p>Real-time performance analytics — Array #1 • 24 Panels • 8.5 kWp</p>
        </div>
        <div className="header-stats">
          <div className="header-stat">
            <span className="stat-label">Total Power</span>
            <span className="stat-value">{live.totalPower} W</span>
          </div>
          <div className="header-stat">
            <span className="stat-label">Today</span>
            <span className="stat-value">{live.totalEnergy} kWh</span>
          </div>
          <div className="header-stat">
            <span className="stat-label">Efficiency</span>
            <span className="stat-value">{live.avgEfficiency}%</span>
          </div>
        </div>
      </header>

      {/* Top Row - Key Metrics */}
      <div className="grid-row">
        {/* Panel Status Distribution */}
        <div className="card">
          <div className="card-title">Panel Status Distribution</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="metric-center">
              <div className="metric-value">{totalPanels}</div>
              <div className="metric-label">Total</div>
            </div>
          </div>
        </div>

        {/* Panel Efficiency Heatmap */}
        <div className="card wide">
          <div className="card-title">Panel Efficiency Heatmap</div>
          <div className="heatmap-grid">
            {heatmapData.map((cell) => {
              const color = cell.efficiency > 90 ? "#00e676" : cell.efficiency > 80 ? "#ffd700" : cell.efficiency > 70 ? "#ff8c00" : "#ff5252";
              return (
                <div key={cell.panel} className="heatmap-cell" style={{ background: color }} title={`${cell.panel}: ${cell.efficiency}%`}>
                  {cell.panel}
                </div>
              );
            })}
          </div>
          <div className="heatmap-legend">
            <span className="legend-item"><span className="legend-color" style={{ background: "#00e676" }} /> Optimal (&gt;90%)</span>
            <span className="legend-item"><span className="legend-color" style={{ background: "#ffd700" }} /> Normal (80-90%)</span>
            <span className="legend-item"><span className="legend-color" style={{ background: "#ff8c00" }} /> Low (70-80%)</span>
            <span className="legend-item"><span className="legend-color" style={{ background: "#ff5252" }} /> Warning (&lt;70%)</span>
          </div>
        </div>

        {/* System Health Gauges */}
        <div className="card">
          <div className="card-title">System Health</div>
          <div className="gauge-grid">
            <div className="gauge-item">
              <ResponsiveContainer width="100%" height={100}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" data={[{ value: live.batteryLevel, fill: live.batteryLevel > 70 ? "#00e676" : "#ffd700" }]} startAngle={180} endAngle={0}>
                  <RadialBar dataKey="value" cornerRadius={5} background={{ fill: "rgba(255,255,255,0.05)" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="gauge-label">Battery</div>
              <div className="gauge-value">{live.batteryLevel.toFixed(0)}%</div>
            </div>
            <div className="gauge-item">
              <ResponsiveContainer width="100%" height={100}>
                <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" data={[{ value: live.avgEfficiency, fill: live.avgEfficiency > 85 ? "#00e676" : "#ffd700" }]} startAngle={180} endAngle={0}>
                  <RadialBar dataKey="value" cornerRadius={5} background={{ fill: "rgba(255,255,255,0.05)" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="gauge-label">Efficiency</div>
              <div className="gauge-value">{live.avgEfficiency.toFixed(1)}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Row - Charts */}
      <div className="grid-row">
        {/* Power Output 24h */}
        <div className="card wide">
          <div className="card-title">Power Output — 24 Hours</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="powerGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffd700" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#ffd700" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "rgba(15,23,42,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }} />
                <Area type="monotone" dataKey="power" stroke="#ffd700" fill="url(#powerGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Energy Production */}
        <div className="card">
          <div className="card-title">Weekly Energy Production</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "rgba(15,23,42,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }} />
                <Bar dataKey="energy" fill="#7c4dff" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="target" stroke="#ff5252" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                <Legend />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Third Row - More Charts */}
      <div className="grid-row">
        {/* Monthly Production vs Consumption */}
        <div className="card wide">
          <div className="card-title">Monthly Production vs Consumption</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: "rgba(15,23,42,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }} />
                <Bar dataKey="production" stackId="a" fill="#00e676" />
                <Bar dataKey="consumption" stackId="a" fill="#1e90ff" />
                <Bar dataKey="grid" fill="#ff8c00" />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Panel Performance Table */}
        <div className="card">
          <div className="card-title">Panel Performance</div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Panel</th>
                  <th>Power</th>
                  <th>Eff.</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {panelData.slice(0, 8).map((panel) => (
                  <tr key={panel.id}>
                    <td>{panel.id}</td>
                    <td>{panel.power} W</td>
                    <td>{panel.efficiency}%</td>
                    <td>
                      <span className={`status-badge ${panel.status}`}>
                        {panel.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Row - Additional Metrics */}
      <div className="grid-row">
        {/* Energy Flow */}
        <div className="card">
          <div className="card-title">Energy Flow</div>
          <div className="flow-metrics">
            <div className="flow-item">
              <div className="flow-icon">☀</div>
              <div className="flow-data">
                <div className="flow-label">Solar Input</div>
                <div className="flow-value">{live.totalPower} W</div>
              </div>
            </div>
            <div className="flow-item">
              <div className="flow-icon">🔋</div>
              <div className="flow-data">
                <div className="flow-label">Battery</div>
                <div className="flow-value">{live.batteryLevel.toFixed(0)}%</div>
              </div>
            </div>
            <div className="flow-item">
              <div className="flow-icon">⚡</div>
              <div className="flow-data">
                <div className="flow-label">Grid Export</div>
                <div className="flow-value">{live.gridExport} W</div>
              </div>
            </div>
            <div className="flow-item">
              <div className="flow-icon">🌿</div>
              <div className="flow-data">
                <div className="flow-label">CO₂ Saved</div>
                <div className="flow-value">{live.co2Saved} kg</div>
              </div>
            </div>
          </div>
        </div>

        {/* Voltage & Current */}
        <div className="card wide">
          <div className="card-title">Voltage & Current Trends</div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={hourlyData.slice(6, 20)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis yAxisId="v" stroke="#ff8c00" fontSize={11} />
                <YAxis yAxisId="a" orientation="right" stroke="#1e90ff" fontSize={11} />
                <Tooltip contentStyle={{ background: "rgba(15,23,42,0.95)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }} />
                <Line yAxisId="v" type="monotone" dataKey="power" stroke="#ff8c00" strokeWidth={2} dot={false} name="Power (W)" />
                <Line yAxisId="a" type="monotone" dataKey="efficiency" stroke="#1e90ff" strokeWidth={2} dot={false} name="Efficiency (%)" />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </main>
  );
}
