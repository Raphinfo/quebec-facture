import { cookies } from "next/headers";
import { getDb } from "./db";
import { LANG_COOKIE, normalizeLang, type Lang } from "./i18n";
import { getSessionUserId } from "./session";

export async function getServerLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(LANG_COOKIE)?.value;
  if (cookieVal === "fr" || cookieVal === "en") return cookieVal;

  try {
    const userId = await getSessionUserId();
    if (userId) {
      const [row] =
        await getDb()`SELECT locale FROM "User" WHERE id=${userId}`;
      if (row?.locale) return normalizeLang(row.locale);
    }
  } catch {
    /* Ignorer en contexte hors requête ou test sans DB. */
  }
  return "fr";
}

export async function getUserLang(userId: string): Promise<Lang> {
  try {
    const [row] = await getDb()`SELECT locale FROM "User" WHERE id=${userId}`;
    if (row?.locale) return normalizeLang(row.locale);
  } catch {
    /* Repli sur le cookie ou fr par défaut. */
  }
  const cookieVal = (await cookies()).get(LANG_COOKIE)?.value;
  return normalizeLang(cookieVal);
}
