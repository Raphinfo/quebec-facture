"use client";

import Link from "next/link";
import Brand from "./Brand";
import { useLanguage } from "./LanguageProvider";
import { pick } from "@/lib/i18n";

export default function Footer() {
  const { lang } = useLanguage();
  return (
    <footer className="site-footer">
      <div>
        <Brand />
        <p>
          {pick(
            lang,
            "La facturation simple pour les travailleurs autonomes et PME du Québec.",
            "Simple invoicing for Quebec freelancers and small businesses.",
          )}
        </p>
      </div>
      <nav aria-label={pick(lang, "Informations", "Information")}>
        <Link href="/calculateur-tps-tvq">
          {pick(lang, "Calculateur TPS/TVQ", "GST/QST Calculator")}
        </Link>
        <Link href="/conditions">{pick(lang, "Conditions", "Terms")}</Link>
        <Link href="/politique-de-confidentialite">
          {pick(lang, "Confidentialité", "Privacy")}
        </Link>
        <Link href="/contact">{pick(lang, "Nous contacter", "Contact us")}</Link>
      </nav>
      <small>© {new Date().getFullYear()} Québec Facture</small>
    </footer>
  );
}
