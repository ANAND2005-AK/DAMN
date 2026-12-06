import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
// SDK ui.css disabled - causes blank page in this environment
// import "@makoai/app-sdk/ui.css";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
