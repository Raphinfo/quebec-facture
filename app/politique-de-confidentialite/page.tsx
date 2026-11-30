export const dynamic = "force-dynamic";
import Link from "next/link";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function Page() {
  const lang = await getServerLang();
  const contact = process.env.PRIVACY_EMAIL || process.env.SUPPORT_EMAIL;
  return (
    <article className="public-document">
      <div className="page-topbar">
        <Brand />
        <LanguageToggle />
      </div>
      <h1>
        {pick(
          lang,
          "Vos données, en toute clarté.",
          "Your data, clearly explained.",
        )}
      </h1>
      <p>
        {pick(
          lang,
          "Cette page décrit les traitements mis en œuvre par Québec Facture pour fournir son espace de facturation.",
          "This page describes how Québec Facture processes information to provide your invoicing workspace.",
        )}
      </p>
      <h2>{pick(lang, "Les informations utilisées", "Information We Use")}</h2>
      <p>
        {pick(
          lang,
          "Le service utilise votre courriel, un hachage de votre mot de passe, les coordonnées de votre entreprise ainsi que les clients, soumissions, factures et dépenses que vous saisissez. Ces données servent à gérer votre compte, produire vos documents et répondre à vos demandes.",
          "The service stores your email, hashed password, business details, and the clients, quotes, invoices, and expenses you enter. This data is used to operate your account, generate documents, and respond to support requests.",
        )}
      </p>
      <h2>{pick(lang, "Les services techniques", "Technical Providers")}</h2>
      <p>
        {pick(
          lang,
          "Les données sont enregistrées dans une base PostgreSQL hébergée par Neon. Stripe assure la gestion des abonnements ; l’application ne reçoit pas vos numéros complets de carte. Resend traite les courriels de vérification, de récupération et les documents envoyés. Selon la configuration et les sous-traitants, des données peuvent être traitées à l’extérieur du Québec.",
          "Data is stored in a PostgreSQL database hosted by Neon. Stripe processes subscriptions; the app never receives full card numbers. Resend delivers verification, reset, and document emails. Depending on infrastructure configuration, some data may be processed outside Quebec.",
        )}
      </p>
      <h2>{pick(lang, "Sessions et préférences", "Sessions and Preferences")}</h2>
      <p>
        {pick(
          lang,
          "Un témoin de session permet de maintenir votre connexion pendant sept jours au maximum. Votre préférence de langue est enregistrée dans un témoin fonctionnel et votre thème d’affichage dans votre navigateur. La déconnexion révoque la session utilisée ; la réinitialisation du mot de passe révoque les sessions du compte.",
          "A session cookie keeps you signed in for up to seven days. Your language preference is stored in a functional cookie and your display theme in browser storage. Signing out revokes the active session; resetting your password revokes all account sessions.",
        )}
      </p>
      <h2>{pick(lang, "Documents et demandes", "Documents and Requests")}</h2>
      <p>
        {pick(
          lang,
          "Les factures émises restent dans l’historique, y compris lorsqu’elles sont annulées. Vous pouvez exporter les données du compte depuis votre espace. Pour une demande d’accès, de correction ou de suppression, contactez le responsable de la protection des renseignements personnels. Vous pouvez aussi lui adresser une demande de portabilité ou de retrait de votre consentement à une utilisation ou une communication. Le retrait peut empêcher la fourniture d’un service qui nécessite ces renseignements. Il ne supprime pas les obligations légales de conservation. Une demande de suppression doit tenir compte des obligations de conservation applicables.",
          "Issued invoices remain in history, including when canceled. You can export your account data from your workspace. To request access, correction, portability, deletion, or withdrawal of consent, contact the Privacy Officer. Withdrawing consent may prevent delivery of services relying on that data and remains subject to legal retention obligations.",
        )}
      </p>
      <p>
        {pick(lang, "Exploitant : ", "Operator: ")}
        {process.env.OPERATOR_NAME || "Québec Facture"} (
        {process.env.OPERATOR_CITY || "Québec, Canada"}).
      </p>
      <p>
        {pick(lang, "Responsable : ", "Privacy Officer: ")}
        {process.env.PRIVACY_OFFICER_TITLE ||
          pick(
            lang,
            "Responsable de la protection des renseignements personnels",
            "Privacy Officer",
          )}
        .
      </p>
      {contact ? (
        <p>
          Contact : <a href={`mailto:${contact}`}>{contact}</a>
        </p>
      ) : (
        <p>
          {pick(
            lang,
            "Les coordonnées du responsable ne sont pas encore renseignées sur ce site. Le formulaire de support réservé aux comptes connectés ne remplace pas ce canal pour les personnes sans compte.",
            "Privacy contact details are not yet configured on this site.",
          )}
        </p>
      )}
      <h2>{pick(lang, "Protéger votre compte", "Protecting Your Account")}</h2>
      <p>
        {pick(
          lang,
          "Utilisez un mot de passe unique et gardez vos liens de récupération confidentiels. Signalez rapidement toute activité inhabituelle par le canal de support.",
          "Use a unique password and keep recovery links confidential. Report unusual activity promptly through support.",
        )}
      </p>
      <p>
        <Link href="/dashboard">
          {pick(lang, "Revenir à mon espace →", "Back to my workspace →")}
        </Link>
      </p>
    </article>
  );
}
