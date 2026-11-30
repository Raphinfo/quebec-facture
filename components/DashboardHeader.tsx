"use client";

import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { pick } from "@/lib/i18n";

export default function DashboardHeader({
  userName,
}: {
  userName?: string;
}) {
  const { lang } = useLanguage();
  const resolvedName = userName || pick(lang, "Entrepreneur", "Entrepreneur");
  return (
    <header className="workspace-header">
      <div>
        <span className="eyebrow">
          {pick(lang, "VOTRE ESPACE", "YOUR WORKSPACE")}
        </span>
        <h1>
          {pick(lang, `Bonjour, ${resolvedName}.`, `Hello, ${resolvedName}.`)}
        </h1>
        <p>
          {pick(
            lang,
            "Retrouvez vos documents et votre activité.",
            "Access your documents and activity.",
          )}
        </p>
      </div>
      <div className="header-controls">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
  );
}
