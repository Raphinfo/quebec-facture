import Link from "next/link";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";

export default async function NotFound() {
  const lang = await getServerLang();
  return (
    <section className="public-document">
      <span className="eyebrow">404</span>
      <h1>
        {pick(
          lang,
          "Cette page a pris un autre chemin.",
          "This page went a different way.",
        )}
      </h1>
      <p>
        {pick(
          lang,
          "Retrouvez votre espace de facturation ou revenez à l’accueil.",
          "Return to your invoicing workspace or go back home.",
        )}
      </p>
      <Link href="/" className="button primary">
        {pick(lang, "Retour à l’accueil", "Back to home")}
      </Link>
    </section>
  );
}
