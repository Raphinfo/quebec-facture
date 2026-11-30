export const dynamic = "force-dynamic";
import Brand from "@/components/Brand";
import ContactForm from "@/components/ContactForm";
import LanguageToggle from "@/components/LanguageToggle";
import Link from "next/link";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function Page() {
  const lang = await getServerLang();
  const email = process.env.SUPPORT_EMAIL;
  const privacyEmail = process.env.PRIVACY_EMAIL || email;
  return (
    <section className="public-document">
      <div className="page-topbar">
        <Brand />
        <LanguageToggle />
      </div>
      <span className="eyebrow" style={{ marginTop: 40 }}>
        {pick(lang, "PARLONS DE VOTRE ESPACE", "LET’S TALK ABOUT YOUR ACCOUNT")}
      </span>
      <h1>
        {pick(lang, "Un coup de main,", "A helping hand,")}
        <br />
        {pick(lang, "au bon moment.", "right when you need it.")}
      </h1>
      <div className="contact-grid">
        <div>
          <h2>{pick(lang, "Nous contacter", "Contact us")}</h2>
          <p>
            {pick(
              lang,
              "Une question sur vos documents, votre compte ou votre abonnement ? Décrivez votre demande et le problème rencontré.",
              "Have a question about your documents, account, or subscription? Describe your request and any issue encountered.",
            )}
          </p>
          {email && (
            <p>
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          )}
          <h2>{pick(lang, "Vos renseignements personnels", "Personal information")}</h2>
          <p>
            {pick(
              lang,
              "Les demandes relatives à vos renseignements personnels ne nécessitent pas de compte. Consultez les coordonnées du responsable dans la ",
              "Requests regarding your personal information do not require an account. Review the privacy contact details in our ",
            )}
            <Link href="/politique-de-confidentialite">
              {pick(lang, "politique de confidentialité", "privacy policy")}
            </Link>
            .
          </p>
          {privacyEmail && (
            <p>
              <a href={`mailto:${privacyEmail}`}>
                {pick(
                  lang,
                  "Écrire au responsable de la protection des renseignements personnels",
                  "Email the Privacy Officer",
                )}
              </a>
            </p>
          )}
          <p>
            <Link href="/login">
              {pick(lang, "Se connecter à mon compte →", "Sign in to my account →")}
            </Link>
          </p>
          <p className="field-help">
            {pick(
              lang,
              "Pour gérer un paiement ou annuler un abonnement, utilisez le portail Stripe depuis votre espace.",
              "To manage a payment or cancel a subscription, use the Stripe portal from your workspace.",
            )}
          </p>
        </div>
        <div className="panel">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
