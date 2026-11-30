import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { hashToken } from "@/lib/session";
import { apiError, readJson } from "@/lib/http";
import { InputError, emailAddress } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { appOrigin } from "@/lib/stripe";
import { normalizeLang, pick } from "@/lib/i18n";
import { buildBrandEmailHtml } from "@/lib/email-signature";
import { Resend } from "resend";
import { randomBytes } from "node:crypto";
export async function POST(request: Request) {
  try {
    const b = await readJson(request, 4096),
      email = emailAddress(b.email);
    await rateLimit(`reset:${email}`, 3, 3600);
    await rateLimit("reset:global", 100, 3600);
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL)
      throw new InputError(
        "La récupération de compte n’est pas encore configurée.",
        503,
      );
    const sql = getDb(),
      [user] =
        await sql`SELECT id,locale FROM "User" WHERE LOWER(TRIM(email))=${email}`;
    const lang = normalizeLang(b.locale ?? user?.locale);
    if (user) {
      const token = randomBytes(32).toString("hex");
      await sql.transaction([
        sql`DELETE FROM "PasswordReset" WHERE "userId"=${user.id}`,
        sql`INSERT INTO "PasswordReset" ("tokenHash","userId","expiresAt") VALUES (${hashToken(token)},${user.id},NOW()+INTERVAL '30 minutes')`,
      ]);
      const url = `${appOrigin()}/reset-password?token=${token}`;
      const { error } = await new Resend(
        process.env.RESEND_API_KEY,
      ).emails.send({
        from: process.env.RESEND_FROM_EMAIL,
        to: email,
        subject: pick(
          lang,
          "Réinitialiser votre mot de passe",
          "Reset your password",
        ),
        html: buildBrandEmailHtml({
          eyebrow: pick(lang, "SÉCURITÉ DU COMPTE", "ACCOUNT SECURITY"),
          title: pick(
            lang,
            "Réinitialisation de votre mot de passe",
            "Reset your password",
          ),
          bodyHtml: `<p>${pick(lang, "Vous avez demandé à réinitialiser votre mot de passe Québec Facture.", "You requested to reset your Québec Facture password.")}</p>
            <p>${pick(lang, "Ce lien est valable <strong>30 minutes</strong> et utilisable une seule fois.", "This link is valid for <strong>30 minutes</strong> and can only be used once.")}</p>
            <p style="font-size:13px;color:#475569">${pick(lang, "Si vous n’êtes pas à l’origine de cette demande, ignorez simplement ce message.", "If you did not request this, you can safely ignore this email.")}</p>`,
          ctaLabel: pick(
            lang,
            "Choisir un nouveau mot de passe →",
            "Choose a new password →",
          ),
          ctaUrl: url,
          lang,
        }),
      });
      if (error) console.error("Échec d’envoi du courriel de récupération.");
    }
    return NextResponse.json({
      message: pick(
        lang,
        "Si un compte correspond à ce courriel, un lien de récupération vous sera envoyé.",
        "If an account matches this email, a recovery link will be sent.",
      ),
    });
  } catch (error) {
    return apiError(error);
  }
}
