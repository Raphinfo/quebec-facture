import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { Resend } from "resend";
import { requireUser, hashToken } from "@/lib/session";
import { getDb } from "@/lib/db";
import { apiError } from "@/lib/http";
import { InputError } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { appOrigin } from "@/lib/stripe";
import { normalizeLang, pick } from "@/lib/i18n";
import { buildBrandEmailHtml } from "@/lib/email-signature";
export async function POST() {
  try {
    const userId = await requireUser();
    await rateLimit(`verify:${userId}`, 3, 3600);
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL)
      throw new InputError(
        "Le service de courriel n’est pas encore configuré.",
        503,
      );
    const sql = getDb(),
      [user] =
        await sql`SELECT email,"emailVerifiedAt",locale FROM "User" WHERE id=${userId}`;
    const lang = normalizeLang(user?.locale);
    if (user.emailVerifiedAt)
      return NextResponse.json({
        message: pick(
          lang,
          "Votre adresse est déjà vérifiée.",
          "Your email address is already verified.",
        ),
      });
    const token = randomBytes(32).toString("hex");
    await sql.transaction([
      sql`DELETE FROM "VerificationToken" WHERE "userId"=${userId}`,
      sql`INSERT INTO "VerificationToken" ("tokenHash","userId","expiresAt") VALUES (${hashToken(token)},${userId},NOW()+INTERVAL '1 hour')`,
    ]);
    const url = `${appOrigin()}/verify-email?token=${token}`;
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: user.email,
      subject: pick(
        lang,
        "Confirmez votre adresse courriel",
        "Confirm your email address",
      ),
      html: buildBrandEmailHtml({
        eyebrow: pick(lang, "CONFIRMATION COURRIEL", "EMAIL CONFIRMATION"),
        title: pick(
          lang,
          "Confirmez votre adresse courriel",
          "Confirm your email address",
        ),
        bodyHtml: `<p>${pick(lang, "Confirmez votre adresse pour activer l’envoi de vos soumissions et factures par courriel.", "Confirm your email address to enable sending quotes and invoices by email.")}</p>
          <p style="font-size:13px;color:#475569">${pick(lang, "Ce lien expire dans une heure.", "This link expires in one hour.")}</p>`,
        ctaLabel: pick(lang, "Confirmer mon adresse →", "Confirm my email →"),
        ctaUrl: url,
        lang,
      }),
    });
    if (error)
      throw new InputError(
        pick(
          lang,
          "Le courriel n’a pas pu être envoyé. Réessayez plus tard.",
          "The email could not be sent. Please try again later.",
        ),
        502,
      );
    return NextResponse.json({
      message: pick(
        lang,
        "Un lien de confirmation a été envoyé à votre adresse.",
        "A confirmation link has been sent to your email address.",
      ),
    });
  } catch (error) {
    return apiError(error);
  }
}
