import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./App.tsx";
import { followDeviceMode } from "./lib/theme-mode.ts";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing #root element in index.html");
}

followDeviceMode(document.documentElement);

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
