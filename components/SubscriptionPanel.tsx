"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { formatDate, pick } from "@/lib/i18n";

type Info = {
  plan: string;
  subscriptionStatus: string;
  trialEnd: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string | null;
};

export default function SubscriptionPanel() {
  const { lang } = useLanguage();
  const [info, setInfo] = useState<Info | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/stripe/subscription")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setInfo(d);
      })
      .catch((e) => setError(e.message));
  }, []);

  async function portal() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/stripe/portal", { method: "POST" }),
        d = await r.json();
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

  const labels: Record<string, string> = {
    ACTIVE: pick(lang, "Actif", "Active"),
    TRIALING: pick(lang, "Essai en cours", "Trialing"),
    PAST_DUE: pick(lang, "Paiement à régulariser", "Past due"),
    CANCELED: pick(lang, "Terminé", "Canceled"),
  };

  return (
    <section className="panel profile-panel">
      <span className="eyebrow">
        {pick(lang, "VOTRE ABONNEMENT", "YOUR SUBSCRIPTION")}
      </span>
      <h2>
        {info?.plan === "PRO"
          ? pick(lang, "Professionnel", "Professional")
          : pick(lang, "Découverte", "Discovery")}
      </h2>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {!info && !error ? (
        <p>{pick(lang, "Chargement…", "Loading…")}</p>
      ) : (
        info && (
          <>
            <span
              className={`status-badge ${info.subscriptionStatus.toLowerCase()}`}
            >
              {labels[info.subscriptionStatus] || info.subscriptionStatus}
            </span>
            <p>
              {info.plan === "PRO"
                ? pick(
                    lang,
                    "Émettez des factures sans limite tant que votre abonnement est actif.",
                    "Issue unlimited invoices while your subscription is active.",
                  )
                : pick(
                    lang,
                    "Votre forfait gratuit comprend trois factures émises au total.",
                    "Your free plan includes three issued invoices total.",
                  )}
            </p>
            {info.trialEnd && (
              <p>
                {pick(lang, "Fin de l’essai :", "Trial ends:")}{" "}
                {formatDate(info.trialEnd, lang)}
              </p>
            )}
            {info.currentPeriodEnd && (
              <p>
                {info.cancelAtPeriodEnd
                  ? pick(lang, "Fin prévue de l’abonnement", "Scheduled end date")
                  : pick(lang, "Fin de la période en cours", "Current period ends")}{" "}
                : {formatDate(info.currentPeriodEnd, lang)}
              </p>
            )}
            <div className="table-actions">
              {info.stripeCustomerId && (
                <button
                  className="button primary"
                  disabled={busy}
                  onClick={() => void portal()}
                >
                  {busy
                    ? pick(lang, "Ouverture…", "Opening…")
                    : pick(lang, "Gérer dans Stripe ↗", "Manage in Stripe ↗")}
                </button>
              )}
              {info.plan !== "PRO" && (
                <Link className="button secondary" href="/choose-plan">
                  {pick(lang, "Voir les forfaits", "View plans")}
                </Link>
              )}
            </div>
            <p className="field-help">
              {pick(
                lang,
                "Après un paiement, la confirmation peut prendre quelques instants. Rechargez la page si nécessaire. L’export de vos documents reste disponible.",
                "After a payment, confirmation may take a few moments. Reload the page if needed. Document exports remain available.",
              )}
            </p>
          </>
        )
      )}
    </section>
  );
}
