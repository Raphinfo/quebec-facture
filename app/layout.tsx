import type { Metadata } from "next";

import Footer from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";
import { isDemoMode } from "@/lib/config";
import { intlLocale, pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import "./globals.css";

const appBase = (() => {
  try {
    return new URL(process.env.APP_URL || "https://quebecfacture.com");
  } catch {
    return new URL("https://quebecfacture.com");
  }
})();

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getServerLang();
  const demo = isDemoMode();
  const title = pick(
    lang,
    "Québec Facture — Facturation, Soumissions & TPS/TVQ",
    "Québec Facture — Invoicing, Quotes & GST/QST",
  );
  const description = demo
    ? pick(
        lang,
        "Projet portfolio et démonstration technique de facturation québécoise : soumissions, factures PDF, calcul TPS/TVQ, Virement Interac et intégration Stripe en mode test.",
        "Portfolio & technical demo for Quebec invoicing: quotes, PDF invoices, GST/QST calculation, Interac e-Transfer, and Stripe test-mode billing.",
      )
    : pick(
        lang,
        "Créez et envoyez vos soumissions et factures PDF conformes au Québec : calcul automatique TPS/TVQ, Virement Interac et rapports fiscaux.",
        "Create and send Quebec-compliant quotes and PDF invoices: automatic GST/QST math, Interac e-Transfer, and tax reports.",
      );

  return {
    metadataBase: appBase,
    title,
    description,
    ...(demo
      ? {
          robots: {
            index: false,
            follow: false,
            nocache: true,
            googleBot: {
              index: false,
              follow: false,
            },
          },
        }
      : {
          robots: {
            index: true,
            follow: true,
          },
        }),
    openGraph: {
      title,
      description: pick(
        lang,
        "Créez et envoyez vos soumissions et factures PDF avec calcul exact TPS/TVQ, Virement Interac et rapports fiscaux pour le Québec.",
        "Create and send quotes and PDF invoices with accurate GST/QST calculation, Interac e-Transfer, and tax reports for Quebec.",
      ),
      type: "website",
      locale: lang === "en" ? "en_CA" : "fr_CA",
      siteName: "Québec Facture",
    },
    twitter: {
      card: "summary_large_image",
      title: pick(
        lang,
        "Québec Facture — Facturation & TPS/TVQ",
        "Québec Facture — Invoicing & GST/QST",
      ),
      description: pick(
        lang,
        "Facturation simple pour travailleurs autonomes et PME du Québec. 3 factures gratuites.",
        "Simple invoicing for Quebec freelancers and SMBs. 3 free invoices.",
      ),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getServerLang();
  const demo = isDemoMode();

  return (
    <html
      lang={intlLocale(lang)}
      className="h-full"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var theme = localStorage.getItem('theme') || 'system';

                  var resolvedTheme =
                    theme === 'system'
                      ? (
                          window.matchMedia('(prefers-color-scheme: dark)').matches
                            ? 'dark'
                            : 'light'
                        )
                      : theme;

                  document.documentElement.setAttribute(
                    'data-theme',
                    resolvedTheme
                  );
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>

      <body className="antialiased min-h-screen flex flex-col justify-between">
        <LanguageProvider initialLang={lang}>
          <a className="skip-link" href="#main-content">
            {pick(lang, "Aller au contenu", "Skip to content")}
          </a>
          {demo && (
            <div className="demo-banner" role="note">
              <strong>
                {pick(
                  lang,
                  "Mode portfolio & démonstration",
                  "Portfolio & Demo Mode",
                )}
              </strong>{" "}
              {pick(
                lang,
                "— Projet étudiant non commercialisé · Paiements Stripe en mode test uniquement (aucune carte réelle débitée).",
                "— Non-commercial student project · Stripe test-mode payments only (no real card charged).",
              )}
            </div>
          )}
          <main id="main-content" className="flex-grow">
            {children}
          </main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
