import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AdminApp } from "./AdminApp";
import { PinGate } from "./PinGate";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PinGate><AdminApp /></PinGate>
  </StrictMode>,
);
