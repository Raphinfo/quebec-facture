"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";
import { pick } from "@/lib/i18n";

export default function ChoosePlanClient({ demo }: { demo: boolean }) {
  const router = useRouter();
  const { lang } = useLanguage();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function checkout(trial: boolean) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/stripe/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ trial }),
        }),
        d = await r.json();
      if (r.status === 401) {
        router.replace("/login");
        return;
      }
      if (!r.ok) throw new Error(d.error);
      window.location.assign(d.url);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : pick(lang, "Service indisponible.", "Service unavailable."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="plans-page">
      <div className="page-topbar">
        <Brand />
        <LanguageToggle />
      </div>
      <div className="section-heading">
        <span className="eyebrow">
          {pick(lang, "CHOISISSEZ VOTRE RYTHME", "CHOOSE YOUR PACE")}
        </span>
        <h1>
          {pick(
            lang,
            "Une place pour chaque étape",
            "A plan for every stage",
          )}
          <br />
          {pick(lang, "de votre entreprise.", "of your business.")}
        </h1>
        <p>
          {pick(
            lang,
            "Commencez avec trois factures gratuites ou passez à une facturation régulière.",
            "Start with three free invoices or upgrade to unlimited billing.",
          )}
        </p>
      </div>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      <div className="plan-grid">
        <article className="price-card">
          <span className="eyebrow">{pick(lang, "DÉCOUVERTE", "DISCOVERY")}</span>
          <h2>
            {pick(lang, "0 $", "$0")} <small>CAD</small>
          </h2>
          <p>
            {pick(
              lang,
              "Trois factures au total, sans carte bancaire.",
              "Three invoices total, no credit card required.",
            )}
          </p>
          <ul>
            <li>{pick(lang, "Clients et soumissions", "Clients and quotes")}</li>
            <li>{pick(lang, "Suivi des dépenses", "Expense tracking")}</li>
            <li>
              {pick(
                lang,
                "Impression et export des données",
                "Printing and data export",
              )}
            </li>
          </ul>
          <Link href="/dashboard" className="button secondary">
            {pick(lang, "Continuer gratuitement →", "Continue for free →")}
          </Link>
        </article>
        <article className="price-card pro">
          <span className="eyebrow">
            {pick(lang, "PROFESSIONNEL", "PROFESSIONAL")}
          </span>
          <h2>
            {pick(lang, "15 $", "$15")}{" "}
            <small>{pick(lang, "CA / mois", "CAD / month")}</small>
          </h2>
          <p>
            {pick(
              lang,
              "Des factures illimitées avec un abonnement actif.",
              "Unlimited invoices with an active subscription.",
            )}
          </p>
          <ul>
            <li>
              {pick(
                lang,
                "Toutes les fonctions du forfait gratuit",
                "All Free plan features",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Gestion de l’abonnement dans Stripe",
                "Manage subscription via Stripe",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Essai de trois jours disponible une fois",
                "Three-day trial available once",
              )}
            </li>
          </ul>
          <button
            disabled={busy}
            className="button primary"
            onClick={() => void checkout(true)}
          >
            {pick(lang, "Essayer Pro pendant 3 jours", "Try Pro for 3 days")}
          </button>
          <button
            disabled={busy}
            className="text-link"
            onClick={() => void checkout(false)}
          >
            {pick(lang, "M’abonner immédiatement", "Subscribe immediately")}
          </button>
          <small>
            {demo
              ? pick(
                  lang,
                  "Environnement de démonstration Stripe Test uniquement : aucun paiement réel n’est effectué (utilisez uniquement une carte de test Stripe).",
                  "Stripe Test demo environment only: no real charges occur (use Stripe test cards only).",
                )
              : pick(
                  lang,
                  "Paiement sécurisé via Stripe. Annulable à tout moment depuis le portail de facturation.",
                  "Secured by Stripe. Cancel anytime from the billing portal.",
                )}
          </small>
        </article>
      </div>
      <Link href="/dashboard" className="text-link">
        {pick(lang, "← Retour à mon espace", "← Back to my workspace")}
      </Link>
    </section>
  );
}
