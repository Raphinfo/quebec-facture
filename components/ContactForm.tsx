"use client";
import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { pick } from "@/lib/i18n";

export default function ContactForm() {
  const { lang } = useLanguage();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const r = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.fromEntries(new FormData(form))),
        }),
        d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setMessage(pick(lang, "Votre message a été envoyé.", "Your message has been sent."));
      form.reset();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : pick(lang, "Envoi impossible.", "Unable to send."),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="form-stack" onSubmit={submit}>
      {error && (
        <p role="alert" className="notice error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="notice success">
          {message}
        </p>
      )}
      <p className="field-help">
        {pick(
          lang,
          "Votre nom, votre courriel et votre message servent à traiter votre demande. Ils sont transmis au support par Resend et peuvent être traités hors Québec. Pour connaître les traitements et vos droits, consultez la ",
          "Your name, email, and message are used to handle your request. They are delivered via Resend and may be processed outside Quebec. For details on processing and your rights, see our ",
        )}
        <Link href="/politique-de-confidentialite">
          {pick(lang, "politique de confidentialité", "privacy policy")}
        </Link>
        .
      </p>
      <label>
        {pick(lang, "Votre nom", "Your name")}
        <input name="name" required maxLength={150} autoComplete="name" />
      </label>
      <label>
        {pick(lang, "Votre courriel", "Your email")}
        <input
          name="email"
          required
          type="email"
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label>
        {pick(lang, "Comment pouvons-nous vous aider ?", "How can we help?")}
        <textarea name="message" required rows={6} maxLength={5000} />
      </label>
      <button className="button primary" disabled={busy}>
        {busy
          ? pick(lang, "Envoi…", "Sending…")
          : pick(lang, "Envoyer mon message →", "Send message →")}
      </button>
      <p className="field-help">
        {pick(
          lang,
          "Le formulaire est réservé aux utilisateurs connectés. N’incluez aucun mot de passe ni renseignement bancaire.",
          "This form is for signed-in users. Do not include passwords or banking details.",
        )}
      </p>
    </form>
  );
}
