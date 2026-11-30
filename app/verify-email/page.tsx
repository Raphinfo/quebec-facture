"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";
import { pick } from "@/lib/i18n";

function Verify() {
  const { lang } = useLanguage();
  const params = useSearchParams(),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function verify() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: params.get("token") }),
        }),
        d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessage(d.message);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : pick(lang, "Vérification impossible.", "Verification failed."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="public-document">
      <div className="page-topbar">
        <Brand />
        <LanguageToggle />
      </div>
      <span className="eyebrow" style={{ marginTop: 24 }}>{pick(lang, "VOTRE COMPTE", "YOUR ACCOUNT")}</span>
      <h1>
        {pick(
          lang,
          "Confirmez votre adresse courriel.",
          "Confirm your email address.",
        )}
      </h1>
      <p>
        {pick(
          lang,
          "Cette étape permet de vérifier que cette adresse vous appartient avant l’envoi de documents.",
          "This step verifies that this email address belongs to you before sending documents.",
        )}
      </p>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {message ? (
        <p role="status" className="notice success">
          {message}
        </p>
      ) : (
        <button
          className="button primary"
          disabled={busy}
          onClick={() => void verify()}
        >
          {busy
            ? pick(lang, "Vérification…", "Verifying…")
            : pick(lang, "Confirmer mon adresse", "Confirm my email")}
        </button>
      )}
      <p>
        <Link href="/dashboard">
          {pick(lang, "Revenir à mon espace →", "Back to my workspace →")}
        </Link>
      </p>
    </section>
  );
}

export default function Page() {
  const { lang } = useLanguage();
  return (
    <Suspense fallback={<p>{pick(lang, "Chargement…", "Loading…")}</p>}>
      <Verify />
    </Suspense>
  );
}
