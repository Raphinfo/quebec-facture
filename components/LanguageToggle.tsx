"use client";

import { useLanguage } from "./LanguageProvider";
import type { Lang } from "@/lib/i18n";

export default function LanguageToggle({
  variant = "compact",
}: {
  variant?: "compact" | "select";
}) {
  const { lang, setLang, updating } = useLanguage();

  if (variant === "select") {
    return (
      <label className="theme-select">
        <span className="sr-only">
          {lang === "en" ? "Display language" : "Langue d’affichage"}
        </span>
        <select
          value={lang}
          disabled={updating}
          aria-label={lang === "en" ? "Display language" : "Langue d’affichage"}
          onChange={(e) => void setLang(e.target.value as Lang)}
        >
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </label>
    );
  }

  return (
    <div
      className="lang-toggle"
      role="group"
      aria-label={lang === "en" ? "Language selector" : "Sélecteur de langue"}
    >
      <button
        type="button"
        className={lang === "fr" ? "active" : ""}
        aria-pressed={lang === "fr"}
        disabled={updating}
        onClick={() => void setLang("fr")}
      >
        FR
      </button>
      <button
        type="button"
        className={lang === "en" ? "active" : ""}
        aria-pressed={lang === "en"}
        disabled={updating}
        onClick={() => void setLang("en")}
      >
        EN
      </button>
    </div>
  );
}
