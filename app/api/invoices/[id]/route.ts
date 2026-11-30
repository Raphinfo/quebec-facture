import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { pick } from "@/lib/i18n";
import { getUserLang } from "@/lib/i18n-server";
import { apiError, readJson } from "@/lib/http";
import { InputError } from "@/lib/validation";
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const userId = await requireUser(),
      { id } = await context.params,
      lang = await getUserLang(userId);
    const b = await readJson(request);
    if (!["PENDING", "PAID", "CANCELED"].includes(String(b.status)))
      throw new InputError(pick(lang, "Statut invalide.", "Invalid status."));
    const rows =
      await getDb()`UPDATE "Invoice" SET status=${String(b.status)}::"InvoiceStatus","updatedAt"=NOW()
      WHERE id=${id} AND "userId"=${userId} AND status<>'CANCELED' AND (status<>'PAID' OR ${String(b.status)}='PAID') RETURNING id`;
    if (!rows.length)
      throw new InputError(
        pick(
          lang,
          "Facture introuvable ou statut définitif. Une facture payée ou annulée ne peut plus être modifiée ici.",
          "Invoice not found or status locked. Paid or canceled invoices cannot be changed here.",
        ),
        409,
      );
    return NextResponse.json({
      message: pick(lang, "Statut enregistré.", "Status updated."),
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE() {
  try {
    const userId = await requireUser();
    const lang = await getUserLang(userId);
    throw new InputError(
      pick(
        lang,
        "Les factures émises sont conservées. Annulez une facture en attente plutôt que de la supprimer.",
        "Issued invoices are permanent. Cancel a pending invoice instead of deleting it.",
      ),
      409,
    );
  } catch (error) {
    return apiError(error);
  }
}
