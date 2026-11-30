"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { intlLocale, normalizeLang, type Lang } from "@/lib/i18n";

type LanguageContextValue = {
  lang: Lang;
  setLang: (next: Lang) => Promise<void>;
  updating: boolean;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "fr",
  setLang: async () => {},
  updating: false,
});

export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: Lang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [prevInitial, setPrevInitial] = useState<Lang>(initialLang);
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  if (prevInitial !== initialLang) {
    setPrevInitial(initialLang);
    setLangState(initialLang);
  }

  useEffect(() => {
    document.documentElement.lang = intlLocale(lang);
  }, [lang]);

  const setLang = useCallback(
    async (next: Lang) => {
      const normalized = normalizeLang(next);
      if (normalized === lang) return;
      setLangState(normalized);
      document.documentElement.lang = intlLocale(normalized);
      setUpdating(true);
      try {
        await fetch("/api/language", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang: normalized }),
        });
        router.refresh();
      } catch {
        /* Conserver le changement visuel local si la requête réseau échoue. */
      } finally {
        setUpdating(false);
      }
    },
    [lang, router],
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, updating }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
