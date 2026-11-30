import Link from "next/link";
import Brand from "@/components/Brand";
import LanguageToggle from "@/components/LanguageToggle";
import { isDemoMode } from "@/lib/config";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function Home() {
  const lang = await getServerLang();
  const demo = isDemoMode();

  const faqs: [string, string][] =
    lang === "en"
      ? [
          [
            "How does the free Discovery plan work?",
            "You can create an account without a credit card, configure your business profile, manage clients, and issue up to 3 complete invoices (with unlimited quotes, expense tracking, and full data export).",
          ],
          [
            "Are GST (5%) and QST (9.975%) calculated automatically?",
            "Yes. Once you add your GST and QST registration numbers in My Business, taxes are calculated to the cent on your invoices and quotes, with per-line tax exemptions if needed.",
          ],
          [
            "How do my clients pay me?",
            "Simply enter your Interac e-Transfer email in My Business: transfer instructions appear automatically on every PDF invoice and in emails sent to clients.",
          ],
          [
            "Can I cancel my Professional subscription anytime?",
            "Yes, in two clicks from the Subscription tab via Stripe’s secure customer portal. You keep full access to your history and CSV/JSON exports.",
          ],
          [
            "How do I prepare my GST/QST filing?",
            "The Reports & Taxes tab summarizes pre-tax sales, GST collected, QST collected, and expenses by quarter or year, with CSV exports ready for your accountant.",
          ],
        ]
      : [
          [
            "Comment fonctionne le forfait gratuit Découverte ?",
            "Vous pouvez créer votre compte sans carte bancaire, configurer votre entreprise, gérer vos clients et émettre jusqu’à 3 factures complètes (avec soumissions illimitées, suivi des dépenses et export de vos données).",
          ],
          [
            "La TPS (5 %) et la TVQ (9,975 %) sont-elles calculées automatiquement ?",
            "Oui. Dès que vous inscrivez vos numéros de TPS et TVQ dans Mon entreprise, les taxes sont calculées au cent près sur vos factures et soumissions, avec possibilité d’exempter une ligne si besoin.",
          ],
          [
            "Comment mes clients me paient-ils ?",
            "Indiquez simplement votre courriel pour Virement Interac dans Mon entreprise : vos instructions de virement s’affichent automatiquement sur chaque facture PDF et dans les courriels envoyés à vos clients.",
          ],
          [
            "Puis-je annuler mon abonnement Professionnel à tout moment ?",
            "Oui, en deux clics depuis l’onglet Abonnement via le portail sécurisé Stripe. Vous conservez l’accès à votre historique et l’export complet (CSV et JSON) de toutes vos données.",
          ],
          [
            "Comment préparer ma déclaration de TPS/TVQ ?",
            "L’onglet Rapports & Taxes compile vos ventes hors taxes, la TPS perçue, la TVQ perçue et vos dépenses par trimestre ou année, avec export CSV prêt pour votre comptable.",
          ],
        ];

  const steps: [string, string, string][] =
    lang === "en"
      ? [
          [
            "01",
            "Configure your business",
            "Add your logo, GST/QST numbers, payment terms, and Interac e-Transfer email in under a minute.",
          ],
          [
            "02",
            "Send quotes & invoices",
            "Create clean documents, convert accepted quotes in one click, and send them by email with PDF attached.",
          ],
          [
            "03",
            "Prepare tax filings stress-free",
            "Review quarterly GST/QST totals, track expenses, and export everything as CSV for your accountant.",
          ],
        ]
      : [
          [
            "01",
            "Configurez votre entreprise",
            "Ajoutez votre logo, vos numéros TPS/TVQ, votre délai de paiement et votre courriel Interac en une minute.",
          ],
          [
            "02",
            "Envoyez soumissions et factures",
            "Créez des documents professionnels, convertissez vos soumissions acceptées et envoyez-les par courriel ou PDF.",
          ],
          [
            "03",
            "Préparez vos impôts sans stress",
            "Consultez vos totaux trimestriels de TPS/TVQ, suivez vos dépenses et exportez tout en CSV pour votre comptable.",
          ],
        ];

  return (
    <div className="landing">
      <header className="marketing-nav">
        <Brand />
        <nav aria-label={pick(lang, "Navigation principale", "Main navigation")}>
          <a href="#fonctionnement">
            {pick(lang, "Fonctionnement", "How it works")}
          </a>
          <Link href="/calculateur-tps-tvq">
            {pick(lang, "Calculateur TPS/TVQ", "GST/QST Calculator")}
          </Link>
          <a href="#tarifs">{pick(lang, "Tarifs", "Pricing")}</a>
          <Link href="/login">{pick(lang, "Connexion", "Log in")}</Link>
          <Link className="button primary small-button" href="/register">
            {pick(lang, "Commencer →", "Get started →")}
          </Link>
          <LanguageToggle />
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="status-dot" />{" "}
            {pick(lang, "CONÇU POUR LE QUÉBEC", "BUILT FOR QUEBEC")}
          </span>
          <h1>
            {pick(lang, "Votre talent mérite", "Your craft deserves")}
            <br />
            {pick(lang, "une belle ", "a clean ")}
            <em>{pick(lang, "facture.", "invoice.")}</em>
          </h1>
          <p>
            {pick(
              lang,
              "De la première soumission à la facture payée par Virement Interac, suivez vos revenus, votre TPS/TVQ et vos dépenses dans un espace moderne et clair.",
              "From your first quote to an Interac-paid invoice, track your revenue, GST/QST taxes, and expenses in one clean workspace.",
            )}
          </p>
          <div className="hero-actions">
            <Link href="/register" className="button primary">
              {pick(lang, "Créer ma première facture", "Create my first invoice")}{" "}
              <span>↗</span>
            </Link>
            <Link href="/calculateur-tps-tvq" className="button secondary">
              {pick(lang, "Calculateur TPS/TVQ gratuit", "Free GST/QST calculator")}
            </Link>
          </div>
          <p className="hero-note">
            {pick(
              lang,
              "3 factures gratuites · Aucune carte requise pour commencer",
              "3 free invoices · No credit card required to start",
            )}
          </p>
        </div>

        <div
          className="hero-preview"
          aria-label={pick(
            lang,
            "Exemple illustratif de facture",
            "Sample invoice preview",
          )}
        >
          <div className="preview-top">
            <span className="preview-dot" />
            <span className="preview-dot" />
            <span className="preview-dot" />
            <span>
              {pick(
                lang,
                "Aperçu instantané · Prêt à envoyer",
                "Instant preview · Ready to send",
              )}
            </span>
          </div>
          <div className="invoice-preview">
            <div className="preview-heading">
              <span className="example-brand">
                Atelier Nord<span>DESIGN &amp; CRÉATION</span>
              </span>
              <span className="badge">{pick(lang, "PAYÉE", "PAID")}</span>
            </div>
            <div className="preview-invoice-title">
              <h2>{pick(lang, "Facture", "Invoice")}</h2>
              <span>FAC-2026-000001</span>
            </div>
            <div className="preview-client">
              <span className="small muted">
                {pick(lang, "FACTURÉ À", "BILLED TO")}
              </span>
              <strong>Studio Boréal</strong>
              <span>
                {pick(lang, "Projet d’identité visuelle", "Brand identity project")}
              </span>
            </div>
            <div className="preview-line">
              <span>{pick(lang, "Direction artistique", "Art direction")}</span>
              <strong>{pick(lang, "800,00 $", "$800.00")}</strong>
            </div>
            <div className="preview-line">
              <span>{pick(lang, "Création graphique", "Graphic design")}</span>
              <strong>{pick(lang, "400,00 $", "$400.00")}</strong>
            </div>
            <div className="preview-totals">
              <p>
                <span>{pick(lang, "Sous-total", "Subtotal")}</span>
                <span>{pick(lang, "1 200,00 $", "$1,200.00")}</span>
              </p>
              <p>
                <span>{pick(lang, "TPS (5 %)", "GST (5%)")}</span>
                <span>{pick(lang, "60,00 $", "$60.00")}</span>
              </p>
              <p>
                <span>{pick(lang, "TVQ (9,975 %)", "QST (9.975%)")}</span>
                <span>{pick(lang, "119,70 $", "$119.70")}</span>
              </p>
              <p className="preview-total">
                <span>Total CAD</span>
                <strong>{pick(lang, "1 379,70 $", "$1,379.70")}</strong>
              </p>
            </div>
            <div className="preview-bottom">
              {pick(
                lang,
                "Virement Interac accepté · Merci de votre confiance.",
                "Interac e-Transfer accepted · Thank you for your business.",
              )}
            </div>
          </div>
          <div className="floating-note">
            <span>✓</span>
            <div>
              <strong>
                {pick(lang, "Taxes & rapports prêts", "Taxes & reports ready")}
              </strong>
              <small>
                {pick(
                  lang,
                  "TPS/TVQ calculées et exportables en CSV.",
                  "GST/QST calculated and CSV-ready.",
                )}
              </small>
            </div>
          </div>
        </div>
      </section>

      <div className="value-strip">
        <span>
          {pick(
            lang,
            "Soumissions & conversion en 1 clic",
            "Quotes & 1-click conversion",
          )}
        </span>
        <span>{pick(lang, "Calcul exact TPS / TVQ", "Exact GST / QST math")}</span>
        <span>
          {pick(
            lang,
            "Envoi courriel & Virement Interac",
            "Email delivery & Interac e-Transfer",
          )}
        </span>
        <span>
          {pick(lang, "Rapports fiscaux & Export CSV", "Tax reports & CSV export")}
        </span>
      </div>

      <section id="fonctionnement" className="marketing-section">
        <div className="section-heading">
          <span className="eyebrow">
            {pick(lang, "DE L’IDÉE AU PAIEMENT", "FROM IDEA TO PAYMENT")}
          </span>
          <h2>
            {pick(lang, "Moins de paperasse.", "Less paperwork.")}
            <br />
            {pick(
              lang,
              "Plus de clarté pour votre entreprise.",
              "More clarity for your business.",
            )}
          </h2>
        </div>
        <div className="steps-grid">
          {steps.map(([n, t, d]) => (
            <article key={n}>
              <span className="step-number">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="tarifs" className="marketing-section pricing-section">
        <div>
          <span className="eyebrow">
            {pick(lang, "UN FORFAIT TRANSPARENT", "SIMPLE PRICING")}
          </span>
          <h2>
            {pick(lang, "Commencez gratuitement.", "Start for free.")}
            <br />
            {pick(
              lang,
              "Passez Pro quand vous facturez plus.",
              "Upgrade when you bill more.",
            )}
          </h2>
          <p>
            {pick(
              lang,
              "Testez toutes les fonctionnalités sur vos trois premières factures, sans engagement.",
              "Try every feature on your first three invoices with no commitment.",
            )}
          </p>
          <Link href="/register" className="text-link">
            {pick(lang, "Créer mon espace →", "Create my workspace →")}
          </Link>
        </div>

        <article className="price-card">
          <span className="eyebrow">{pick(lang, "DÉCOUVERTE", "DISCOVERY")}</span>
          <h3>
            {pick(lang, "0 $", "$0")} <small>CAD</small>
          </h3>
          <p>
            {pick(
              lang,
              "Idéal pour démarrer votre activité.",
              "Ideal to get your business started.",
            )}
          </p>
          <ul>
            <li>{pick(lang, "3 factures émises au total", "3 invoices issued total")}</li>
            <li>
              {pick(
                lang,
                "Soumissions illimitées et carnet clients",
                "Unlimited quotes & client directory",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Suivi des dépenses et rapport TPS/TVQ",
                "Expense tracking & GST/QST report",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Export CSV et JSON de vos données",
                "CSV and JSON data export",
              )}
            </li>
          </ul>
          <Link href="/register" className="button secondary">
            {pick(lang, "Commencer gratuitement", "Start for free")}
          </Link>
        </article>

        <article className="price-card pro">
          <div className="price-card-top">
            <span className="eyebrow">
              {pick(lang, "PROFESSIONNEL", "PROFESSIONAL")}
            </span>
            <span className="badge popular-badge">
              {pick(lang, "Populaire", "Popular")}
            </span>
          </div>
          <h3>
            {pick(lang, "15 $", "$15")}{" "}
            <small>{pick(lang, "CA / mois", "CAD / month")}</small>
          </h3>
          <p>
            {pick(
              lang,
              "Pour facturer toute l’année sans limite.",
              "Bill clients all year without limits.",
            )}
          </p>
          <ul>
            <li>
              {pick(
                lang,
                "Toutes les fonctions du forfait Découverte",
                "Everything in Discovery",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Factures illimitées et envoi par courriel",
                "Unlimited invoices & email delivery",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Instructions Virement Interac intégrées",
                "Built-in Interac e-Transfer instructions",
              )}
            </li>
            <li>
              {pick(
                lang,
                "Essai de 3 jours disponible via Stripe",
                "3-day trial available via Stripe",
              )}
            </li>
          </ul>
          <Link href="/register" className="button primary">
            {pick(lang, "Essayer Pro (3 jours gratuits)", "Try Pro (3 days free)")}
          </Link>
          <small>
            {demo
              ? pick(
                  lang,
                  "Démonstration uniquement (environnement Stripe Test). Aucun paiement réel n’est encaissé sur cette version portfolio.",
                  "Demo only (Stripe Test environment). No real charges are processed in this portfolio build.",
                )
              : pick(
                  lang,
                  "Résiliable en tout temps en deux clics depuis votre espace via Stripe.",
                  "Cancel anytime in two clicks from your workspace via Stripe.",
                )}
          </small>
        </article>
      </section>

      <section id="faq" className="marketing-section faq-section">
        <div className="section-heading">
          <span className="eyebrow">
            {pick(lang, "QUESTIONS FRÉQUENTES", "FREQUENTLY ASKED QUESTIONS")}
          </span>
          <h2>
            {pick(
              lang,
              "Tout ce qu’il faut savoir avant de commencer.",
              "Everything you need to know before getting started.",
            )}
          </h2>
        </div>
        <div className="faq-list">
          {faqs.map(([question, answer]) => (
            <details key={question} className="faq-item">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="closing-band">
        <div>
          <span className="eyebrow">
            {pick(lang, "PRÊT À FACTURER PLUS VITE ?", "READY TO BILL FASTER?")}
          </span>
          <h2>
            {pick(
              lang,
              "Ouvrez votre espace Québec Facture",
              "Open your Québec Facture workspace",
            )}
            <br />
            {pick(
              lang,
              "et émettez votre première facture en 2 minutes.",
              "and issue your first invoice in 2 minutes.",
            )}
          </h2>
        </div>
        <Link href="/register" className="button primary">
          {pick(
            lang,
            "Ouvrir mon espace gratuitement →",
            "Open my free workspace →",
          )}
        </Link>
      </section>
    </div>
  );
}
