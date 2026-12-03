import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./i18n";
import "@radui/ui/themes/default.css";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element was not found");
}

createRoot(rootElement).render(<App />);
