import type { Metadata } from "next";
import Link from "next/link";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import TaxCalculator from "@/components/TaxCalculator";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  return {
    title: pick(
      lang,
      "Calculateur TPS et TVQ Québec 2026 gratuit | Québec Facture",
      "Free 2026 Quebec GST & QST Calculator | Québec Facture",
    ),
    description: pick(
      lang,
      "Calculez instantanément la TPS (5 %) et la TVQ (9,975 %) au Québec, avant ou après taxes, puis créez vos factures conformes en quelques clics.",
      "Instantly calculate GST (5%) and QST (9.975%) in Quebec before or after tax, then generate compliant invoices in a few clicks.",
    ),
  };
}

export default async function CalculateurTpsTvqPage() {
  const lang = await getServerLang();

  return (
    <div className="landing">
      <header className="marketing-nav">
        <Brand />
        <nav aria-label={pick(lang, "Navigation principale", "Main navigation")}>
          <Link href="/#fonctionnement">
            {pick(lang, "Fonctionnement", "How it works")}
          </Link>
          <Link href="/#tarifs">{pick(lang, "Tarifs", "Pricing")}</Link>
          <Link href="/login">{pick(lang, "Connexion", "Log in")}</Link>
          <Link className="button primary small-button" href="/register">
            {pick(lang, "Commencer →", "Get started →")}
          </Link>
          <LanguageToggle />
        </nav>
      </header>

      <section className="marketing-section calc-page">
        <div className="section-heading calc-header">
          <span className="eyebrow">
            {pick(lang, "OUTIL GRATUIT · QUÉBEC", "FREE TOOL · QUEBEC")}
          </span>
          <h1>
            {pick(
              lang,
              "Calculateur TPS & TVQ (2026)",
              "GST & QST Calculator (2026)",
            )}
          </h1>
          <p className="muted">
            {pick(
              lang,
              "Ajoutez ou extrayez facilement la TPS (5 %) et la TVQ (9,975 %) sur vos montants en dollars canadiens (taux combiné de 14,975 %).",
              "Easily add or extract GST (5%) and QST (9.975%) on Canadian dollar amounts (combined rate of 14.975%).",
            )}
          </p>
        </div>

        <TaxCalculator />

        <div className="calc-info-grid">
          <article className="panel">
            <h3>
              {pick(
                lang,
                "Comment calculer les taxes au Québec ?",
                "How are sales taxes calculated in Quebec?",
              )}
            </h3>
            <p className="muted">
              {pick(
                lang,
                "Au Québec, la TPS fédérale (5 %) et la TVQ provinciale (9,975 %) s’appliquent toutes deux sur le montant hors taxes depuis l’harmonisation, soit un taux combiné exact de ",
                "In Quebec, federal GST (5%) and provincial QST (9.975%) both apply to the pre-tax subtotal, resulting in an exact combined rate of ",
              )}
              <strong>{pick(lang, "14,975 %", "14.975%")}</strong>.
            </p>
          </article>
          <article className="panel">
            <h3>
              {pick(
                lang,
                "À partir de quand s’inscrire aux taxes ?",
                "When is tax registration required?",
              )}
            </h3>
            <p className="muted">
              {pick(
                lang,
                "En règle générale, l’inscription aux fichiers de la TPS et de la TVQ devient obligatoire lorsque vos revenus taxables dépassent ",
                "Generally, registering for GST and QST becomes mandatory once your taxable revenues exceed ",
              )}
              <strong>{pick(lang, "30 000 $", "$30,000")}</strong>{" "}
              {pick(
                lang,
                "sur quatre trimestres civils consécutifs.",
                "over four consecutive calendar quarters.",
              )}
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
