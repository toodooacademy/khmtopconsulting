import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { studio } from "./config/studio";
import "./index.css";

document.documentElement.style.setProperty("--accent", studio.accent);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
