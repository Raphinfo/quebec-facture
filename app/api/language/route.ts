import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";
import { LANG_COOKIE, normalizeLang } from "@/lib/i18n";
import { apiError, readJson } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await readJson(request, 1024);
    const lang = normalizeLang(body.lang);

    const userId = await getSessionUserId();
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
    await rateLimit(`lang:${userId || clientIp}`, 30, 60);

    if (userId) {
      await getDb()`UPDATE "User" SET locale=${lang} WHERE id=${userId}`;
    }

    const response = NextResponse.json({ lang });
    response.cookies.set(LANG_COOKIE, lang, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (error) {
    return apiError(error);
  }
}
