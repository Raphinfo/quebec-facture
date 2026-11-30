import Link from "next/link";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function Page() {
  const lang = await getServerLang();
  return (
    <article className="public-document">
      <div className="page-topbar">
        <Brand />
        <LanguageToggle />
      </div>
      <h1>{pick(lang, "Conditions d’utilisation", "Terms of Service")}</h1>
      <p>
        {pick(
          lang,
          "Québec Facture fournit un outil de préparation de soumissions, d’émission de factures et de suivi des dépenses. Vous restez responsable de l’exactitude des informations et de la configuration fiscale de votre entreprise.",
          "Québec Facture provides tools for preparing quotes, issuing invoices, and tracking expenses. You remain responsible for the accuracy of your information and your business tax configuration.",
        )}
      </p>
      <h2>{pick(lang, "Votre compte", "Your Account")}</h2>
      <p>
        {pick(
          lang,
          "Utilisez une adresse courriel qui vous appartient et protégez vos accès. Vous devez être autorisé à enregistrer les renseignements de vos clients. L’envoi de messages non sollicités, les tentatives d’accès aux comptes d’autrui et l’utilisation frauduleuse du service sont interdits.",
          "Use an email address that belongs to you and protect your credentials. You must be authorized to store your clients’ information. Unsolicited messaging, unauthorized access attempts, and fraudulent use are prohibited.",
        )}
      </p>
      <h2>{pick(lang, "Forfaits et paiements", "Plans and Billing")}</h2>
      <p>
        {pick(
          lang,
          "Le forfait gratuit permet d’émettre trois factures au total. L’annulation d’une facture ne rétablit pas le quota. Le forfait Professionnel est présenté à 15 $ CA par mois et permet d’émettre des factures sans limite pendant la période active de l’abonnement. Les montants finaux et les éventuelles taxes sont affichés par Stripe avant la confirmation du paiement.",
          "The free plan includes three issued invoices total. Canceling an invoice does not restore the quota. The Professional plan is listed at $15 CAD per month and allows unlimited invoices while active. Final amounts and applicable taxes are displayed by Stripe before payment confirmation.",
        )}
      </p>
      <p>
        {pick(
          lang,
          "Un essai de trois jours peut être proposé une fois par compte, avec carte bancaire. À son terme, l’abonnement se renouvelle automatiquement sauf annulation préalable. Vous pouvez gérer les modalités et l’annulation dans le portail de facturation accessible depuis votre espace. Pour une question relative à un remboursement, contactez le support.",
          "A three-day trial may be offered once per account with a card. Afterwards, the subscription renews automatically unless canceled beforehand. You can manage billing and cancel via the billing portal in your workspace. Contact support for refund questions.",
        )}
      </p>
      <h2>{pick(lang, "Vos documents", "Your Documents")}</h2>
      <p>
        {pick(
          lang,
          "Vérifiez chaque document avant son émission ou son envoi. Les factures émises sont conservées et les soumissions envoyées sont figées. L’application n’effectue pas de déclaration fiscale et ne remplace pas l’avis d’un professionnel. Les statuts de paiement des factures clients sont renseignés manuellement par vos soins.",
          "Review every document before issuing or sending it. Issued invoices are retained and sent quotes are locked. This application does not file tax returns and does not replace professional advice. Client invoice payment statuses are recorded manually by you.",
        )}
      </p>
      <h2>{pick(lang, "Disponibilité et récupération", "Availability and Data Export")}</h2>
      <p>
        {pick(
          lang,
          "Des interruptions peuvent survenir. Vous pouvez exporter une copie de vos données et conserver les documents nécessaires à votre activité. Pour signaler un problème, utilisez le canal de support.",
          "Service interruptions may occur. You may export a copy of your data and retain copies needed for your business. Use the support channel to report issues.",
        )}
      </p>
      <h2>{pick(lang, "Exploitant et droit applicable", "Operator and Governing Law")}</h2>
      <p>
        {pick(
          lang,
          "Le service Québec Facture est exploité par ",
          "The Québec Facture service is operated by ",
        )}
        {process.env.OPERATOR_NAME || "Québec Facture"} (
        {process.env.OPERATOR_CITY || "Québec, Canada"}).{" "}
        {pick(
          lang,
          "Les présentes conditions sont régies par les lois applicables au Québec et au Canada.",
          "These terms are governed by the laws applicable in Quebec and Canada.",
        )}
      </p>
      <p>
        <Link href="/contact">
          {pick(lang, "Contacter le support", "Contact support")}
        </Link>{" "}
        ·{" "}
        <Link href="/politique-de-confidentialite">
          {pick(lang, "Politique de confidentialité", "Privacy Policy")}
        </Link>
      </p>
    </article>
  );
}
