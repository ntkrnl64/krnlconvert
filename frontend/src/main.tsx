/* eslint-disable react-refresh/only-export-components */
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  FluentProvider,
  webDarkTheme,
  webLightTheme,
} from "@fluentui/react-components";
import { I18nProvider } from "./i18n";
import { App } from "./App";
import type { AppTheme } from "./types";
import "./index.css";

function Root() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem("krnl_theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const toggleTheme = () =>
    setTheme((t) => {
      const next: AppTheme = t === "light" ? "dark" : "light";
      localStorage.setItem("krnl_theme", next);
      return next;
    });

  return (
    <FluentProvider theme={theme === "dark" ? webDarkTheme : webLightTheme}>
      <I18nProvider>
        <App theme={theme} onToggleTheme={toggleTheme} />
      </I18nProvider>
    </FluentProvider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
