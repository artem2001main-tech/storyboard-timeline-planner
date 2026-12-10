import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles/tokens.css";
import "../styles/main.css";
import { App } from "./App";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Кореневий елемент #root не знайдено у документі");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
