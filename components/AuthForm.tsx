"use client";
import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Brand from "./Brand";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import { normalizeLang, pick } from "@/lib/i18n";

type Mode = "login" | "register" | "forgot" | "reset";

function Form({ mode }: { mode: Mode }) {
  const params = useSearchParams();
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");

  const title = {
    login: pick(lang, "Heureux de vous retrouver.", "Welcome back."),
    register: pick(
      lang,
      "Votre prochaine facture commence ici.",
      "Your next invoice starts here.",
    ),
    forgot: pick(lang, "Retrouvez votre accès.", "Recover your access."),
    reset: pick(lang, "Un nouveau départ.", "A fresh start."),
  }[mode];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const endpoint = {
        login: "login",
        register: "register",
        forgot: "forgot-password",
        reset: "reset-password",
      }[mode];
      const res = await fetch(`/api/auth/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          locale: lang,
          token: params.get("token"),
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data.error || pick(lang, "Impossible de continuer.", "Unable to continue."),
        );
      if (data.lang) await setLang(normalizeLang(data.lang));
      if (mode === "login" || mode === "register")
        router.replace(mode === "register" ? "/choose-plan" : "/dashboard");
      else setMessage(data.message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pick(lang, "Une erreur est survenue.", "An error occurred."),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-layout">
      <aside className="auth-story">
        <Brand />
        <div>
          <span className="eyebrow">
            {pick(lang, "Votre entreprise. Votre rythme.", "Your business. Your pace.")}
          </span>
          <h1>
            {pick(lang, "Moins de paperasse.", "Less paperwork.")}
            <br />
            {pick(lang, "Plus de place", "More time")}
            <br />
            <em>{pick(lang, "pour votre métier.", "for your craft.")}</em>
          </h1>
          <p>
            {pick(
              lang,
              "Clients, soumissions et factures réunis dans un espace pensé pour votre quotidien.",
              "Clients, quotes, and invoices gathered in one workspace built for your day-to-day.",
            )}
          </p>
        </div>
        <span className="small">
          {pick(
            lang,
            "Pensé au Québec · Montants en dollars canadiens",
            "Built in Quebec · Amounts in Canadian dollars",
          )}
        </span>
      </aside>
      <section className="auth-panel">
        <div className="page-topbar">
          <Link href="/" className="text-link">
            {pick(lang, "← Retour à l’accueil", "← Back to home")}
          </Link>
          <LanguageToggle />
        </div>
        <div className="auth-card">
          <span className="eyebrow">QUÉBEC FACTURE</span>
          <h2>{title}</h2>
          <p className="muted">
            {mode === "register"
              ? pick(
                  lang,
                  "Créez votre compte et émettez vos trois premières factures gratuitement.",
                  "Create your account and issue your first three invoices for free.",
                )
              : mode === "login"
                ? pick(
                    lang,
                    "Connectez-vous à votre espace de travail.",
                    "Sign in to your workspace.",
                  )
                : pick(
                    lang,
                    "Nous vous accompagnons pour récupérer votre compte.",
                    "Let us help you recover your account.",
                  )}
          </p>
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="notice success" role="status">
              {message}{" "}
              <Link href="/login">{pick(lang, "Se connecter", "Sign in")}</Link>
            </div>
          )}
          <form onSubmit={submit} className="form-stack">
            {mode === "register" && (
              <p className="field-help">
                {pick(
                  lang,
                  "Votre courriel et votre mot de passe servent à créer et sécuriser votre compte. Le mot de passe est conservé sous forme hachée. Des prestataires techniques traitent ces renseignements, notamment à l’extérieur du Québec. Consultez les destinataires et les moyens d’exercer vos droits dans la ",
                  "Your email and password are used to create and secure your account. Passwords are stored hashed. Technical providers may process this data outside Quebec. Review recipients and how to exercise your rights in the ",
                )}
                <Link href="/politique-de-confidentialite">
                  {pick(lang, "politique de confidentialité", "privacy policy")}
                </Link>
                .
              </p>
            )}
            {mode !== "reset" && (
              <label>
                {pick(lang, "Adresse courriel", "Email address")}
                <input
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
            )}
            {mode !== "forgot" && (
              <label>
                {pick(lang, "Mot de passe", "Password")}
                <input
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  minLength={mode === "login" ? 1 : 12}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {mode !== "login" && (
                  <span className="field-help">
                    {pick(
                      lang,
                      "Au moins 12 caractères. Utilisez une phrase facile à retenir.",
                      "At least 12 characters. Use a memorable passphrase.",
                    )}
                  </span>
                )}
              </label>
            )}
            {mode === "register" && (
              <label className="checkbox-label">
                <input type="checkbox" required />
                {pick(lang, "J’ai lu les ", "I have read the ")}
                <Link href="/conditions">{pick(lang, "conditions", "terms")}</Link>
                {pick(lang, " et la ", " and the ")}
                <Link href="/politique-de-confidentialite">
                  {pick(lang, "politique de confidentialité", "privacy policy")}
                </Link>
                .
              </label>
            )}
            <button className="button primary" disabled={busy}>
              {busy
                ? pick(lang, "Un instant…", "One moment…")
                : {
                    login: pick(lang, "Se connecter →", "Sign in →"),
                    register: pick(lang, "Créer mon compte →", "Create my account →"),
                    forgot: pick(lang, "Recevoir un lien", "Send reset link"),
                    reset: pick(lang, "Enregistrer le mot de passe", "Save password"),
                  }[mode]}
            </button>
          </form>
          <div className="auth-links">
            {mode === "login" ? (
              <>
                <Link href="/forgot-password">
                  {pick(lang, "Mot de passe oublié ?", "Forgot password?")}
                </Link>
                <p>
                  {pick(lang, "Pas encore de compte ?", "No account yet?")}{" "}
                  <Link href="/register">
                    {pick(lang, "Commencer gratuitement", "Start for free")}
                  </Link>
                </p>
              </>
            ) : (
              <Link href="/login">
                {pick(
                  lang,
                  "Vous avez déjà un compte ? Se connecter",
                  "Already have an account? Sign in",
                )}
              </Link>
            )}
          </div>
        </div>
        <span className="small muted">
          {pick(
            lang,
            "Un espace pour garder votre administration en ordre.",
            "A workspace built to keep your billing organized.",
          )}
        </span>
      </section>
    </div>
  );
}

export default function AuthForm({ mode }: { mode: Mode }) {
  const { lang } = useLanguage();
  return (
    <Suspense fallback={<p>{pick(lang, "Chargement…", "Loading…")}</p>}>
      <Form mode={mode} />
    </Suspense>
  );
}
