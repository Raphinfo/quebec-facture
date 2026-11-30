import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { pick } from "@/lib/i18n";
import { getUserLang } from "@/lib/i18n-server";
import { apiError } from "@/lib/http";
import { InputError } from "@/lib/validation";
export async function DELETE(
  _: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await requireUser(),
      { id } = await context.params,
      lang = await getUserLang(userId);
    const rows =
      await getDb()`DELETE FROM "Expense" WHERE id=${id} AND "userId"=${userId} RETURNING id`;
    if (!rows.length)
      throw new InputError(
        pick(lang, "Dépense introuvable.", "Expense not found."),
        404,
      );
    return NextResponse.json({
      message: pick(lang, "Dépense supprimée.", "Expense deleted."),
    });
  } catch (error) {
    return apiError(error);
  }
}
