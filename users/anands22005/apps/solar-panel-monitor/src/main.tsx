import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
// Temporarily disabled SDK CSS for debugging
// import "@makoai/app-sdk/ui.css";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
