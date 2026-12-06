import "./styles.css";

export default function App() {
  return (
    <div style={{ background: "#0a0e1a", color: "white", padding: "40px", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: "20px" }}>☀ Solar Panel Monitor</h1>
      <p style={{ fontSize: "1.2rem", color: "#94a3b8" }}>Test render - if you see this, the app is working!</p>
      <div style={{ marginTop: "40px", padding: "20px", background: "rgba(255,140,0,0.2)", borderRadius: "12px", border: "1px solid rgba(255,140,0,0.3)" }}>
        <h2 style={{ color: "#ffd700", margin: "0 0 10px" }}>⚡ Voltage: 38.5V</h2>
        <p style={{ color: "#94a3b8", margin: 0 }}>Panel is generating power</p>
      </div>
    </div>
  );
}
