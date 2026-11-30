import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashToken } from "@/lib/session";
import { pick } from "@/lib/i18n";
import { getServerLang } from "@/lib/i18n-server";
import { apiError, readJson } from "@/lib/http";
import { InputError } from "@/lib/validation";
export async function POST(request: Request) {
  try {
    const lang = await getServerLang();
    const b = await readJson(request, 4096);
    if (typeof b.token !== "string" || !/^[a-f0-9]{64}$/.test(b.token))
      throw new InputError(pick(lang, "Lien invalide.", "Invalid link."));
    const rows =
      await getDb()`WITH token AS (DELETE FROM "VerificationToken" WHERE "tokenHash"=${hashToken(b.token)} AND "expiresAt">NOW() RETURNING "userId") UPDATE "User" SET "emailVerifiedAt"=NOW() WHERE id IN (SELECT "userId" FROM token) RETURNING id`;
    if (!rows.length)
      throw new InputError(
        pick(
          lang,
          "Ce lien a expiré ou a déjà été utilisé.",
          "This link has expired or was already used.",
        ),
      );
    return NextResponse.json({
      message: pick(
        lang,
        "Votre adresse courriel est confirmée.",
        "Your email address is confirmed.",
      ),
    });
  } catch (error) {
    return apiError(error);
  }
}
