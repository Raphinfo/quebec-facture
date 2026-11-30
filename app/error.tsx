"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { pick } from "@/lib/i18n";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { lang } = useLanguage();
  return (
    <section className="public-document">
      <span className="eyebrow">
        {pick(lang, "UN IMPRÉVU", "UNEXPECTED ERROR")}
      </span>
      <h1>
        {pick(
          lang,
          "Nous n’avons pas pu charger cette page.",
          "We couldn’t load this page.",
        )}
      </h1>
      <p>
        {pick(
          lang,
          "Vos données n’ont pas été effacées. Réessayez dans un instant.",
          "Your data has not been lost. Please try again in a moment.",
        )}
      </p>
      <button className="button primary" onClick={reset}>
        {pick(lang, "Réessayer", "Try again")}
      </button>
    </section>
  );
}
