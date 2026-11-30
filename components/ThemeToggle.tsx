"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { pick } from "@/lib/i18n";

export default function ThemeToggle() {
  const { lang } = useLanguage();
  const [theme, setTheme] = useState("system");
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      let saved = "system";
      try {
        saved = localStorage.getItem("theme") || "system";
        if (!["light", "dark", "system"].includes(saved)) saved = "system";
      } catch {}
      setTheme(saved);
      document.documentElement.dataset.theme =
        saved === "system" ? (media.matches ? "dark" : "light") : saved;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  function change(value: string) {
    setTheme(value);
    try {
      localStorage.setItem("theme", value);
    } catch {}
    document.documentElement.dataset.theme =
      value === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : value;
  }
  return (
    <label className="theme-select">
      <span className="sr-only">
        {pick(lang, "Thème d’affichage", "Display theme")}
      </span>
      <select value={theme} onChange={(e) => change(e.target.value)}>
        <option value="system">{pick(lang, "Système", "System")}</option>
        <option value="light">{pick(lang, "Clair", "Light")}</option>
        <option value="dark">{pick(lang, "Sombre", "Dark")}</option>
      </select>
    </label>
  );
}
