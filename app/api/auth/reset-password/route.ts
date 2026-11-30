import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashToken } from "@/lib/session";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import { apiError, readJson } from "@/lib/http";
import { InputError, passwordValue } from "@/lib/validation";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const lang = await getServerLang();
    const b = await readJson(request, 4096);
    if (typeof b.token !== "string" || !/^[a-f0-9]{64}$/.test(b.token))
      throw new InputError(
        pick(lang, "Lien invalide ou expiré.", "Invalid or expired link."),
      );
    const password = passwordValue(b.password, true),
      hash = await bcrypt.hash(password, 12),
      sql = getDb();
    const rows =
      await sql`WITH token AS (DELETE FROM "PasswordReset" WHERE "tokenHash"=${hashToken(b.token)} AND "expiresAt">NOW() RETURNING "userId"),
      updated AS (UPDATE "User" SET password=${hash} WHERE id IN (SELECT "userId" FROM token) RETURNING id),
      revoked AS (DELETE FROM "Session" WHERE "userId" IN (SELECT id FROM updated)) SELECT id FROM updated`;
    if (!rows.length)
      throw new InputError(
        pick(lang, "Lien invalide ou expiré.", "Invalid or expired link."),
      );
    return NextResponse.json({
      message: pick(
        lang,
        "Mot de passe modifié. Reconnectez-vous sur vos appareils.",
        "Password updated. Sign in again on your devices.",
      ),
    });
  } catch (error) {
    return apiError(error);
  }
}
