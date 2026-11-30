"use client";
import { useCallback, useEffect, useState } from "react";
import { calculateDocument } from "@/lib/money";
import { printDocument } from "@/lib/print";
import { useLanguage } from "./LanguageProvider";
import { formatDate, formatMoney, pick } from "@/lib/i18n";

type Item = {
  description: string;
  quantity: number;
  unitPrice: number;
  amount?: number;
  isTpsApplicable?: boolean;
  isTvqApplicable?: boolean;
};

type Profile = {
  companyName?: string;
  companyAddress?: string;
  tpsNumber?: string;
  tvqNumber?: string;
  companyLogo?: string;
};

type Quote = {
  id: string;
  quoteNumber: string;
  clientId: number;
  clientName: string;
  clientEmail: string;
  items: Item[];
  status: string;
  validUntil: string | null;
  notes: string;
  createdAt: string;
  version: number;
  amountSubtotal: number;
  tpsAmount: number;
  tvqAmount: number;
  amountTotal: number;
  issuerSnapshot?: Profile | null;
};

type Client = { id: number; name: string };

const blank = (): Item => ({
  description: "",
  quantity: 1,
  unitPrice: 0,
  isTpsApplicable: true,
  isTvqApplicable: true,
});

async function api<T>(
  url: string,
  fallbackError: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const res = await fetch(url, {
      method,
      ...(body
        ? {
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          }
        : {}),
    }),
    d = await res.json();
  if (!res.ok) throw new Error(d.error || fallbackError);
  return d;
}

export default function QuotesSection() {
  const { lang } = useLanguage();
  const money = (n: number) => formatMoney(n, lang, true);
  const labels: Record<string, string> = {
    DRAFT: pick(lang, "Brouillon", "Draft"),
    SENDING: pick(lang, "Envoi à confirmer", "Confirming send"),
    SENT: pick(lang, "Envoyée", "Sent"),
    ACCEPTED: pick(lang, "Acceptée", "Accepted"),
    REJECTED: pick(lang, "Refusée", "Rejected"),
    EXPIRED: pick(lang, "Expirée", "Expired"),
    CONVERTED: pick(lang, "Convertie", "Converted"),
  };
  const fallbackErr = pick(lang, "Opération impossible.", "Operation failed.");

  const [quotes, setQuotes] = useState<Quote[]>([]),
    [clients, setClients] = useState<Client[]>([]),
    [profile, setProfile] = useState<Profile>({}),
    [editing, setEditing] = useState<Quote | null>(null),
    [clientId, setClientId] = useState(""),
    [items, setItems] = useState<Item[]>([blank()]),
    [notes, setNotes] = useState(""),
    [validUntil, setValidUntil] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      Promise.all([
        api<{ quotes: Quote[] }>("/api/quotes", fallbackErr),
        api<Client[]>("/api/clients", fallbackErr),
        api<Profile>("/api/profile", fallbackErr),
      ])
        .then(([q, c, p]) => {
          setQuotes(q.quotes);
          setClients(c);
          setProfile(p);
        })
        .catch((e) =>
          setError(
            e instanceof Error
              ? e.message
              : pick(lang, "Chargement impossible.", "Unable to load data."),
          ),
        )
        .finally(() => setLoading(false)),
    [fallbackErr, lang],
  );

  useEffect(() => {
    void load();
  }, [load]);

  async function action(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await work();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : fallbackErr);
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setEditing(null);
    setClientId("");
    setItems([blank()]);
    setNotes("");
    setValidUntil("");
  }

  function edit(q: Quote) {
    setEditing(q);
    setClientId(String(q.clientId));
    setItems(q.items);
    setNotes(q.notes || "");
    setValidUntil(q.validUntil?.slice(0, 10) || "");
    document
      .getElementById("quote-editor")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await action(async () => {
      await api(
        editing ? `/api/quotes/${editing.id}` : "/api/quotes",
        fallbackErr,
        editing ? "PATCH" : "POST",
        {
          clientId,
          items,
          notes,
          validUntil: validUntil || null,
          status: "DRAFT",
          version: editing?.version,
        },
      );
      reset();
      setMessage(
        pick(
          lang,
          "Brouillon enregistré. Vérifiez-le avant de l’envoyer.",
          "Draft saved. Review it before sending.",
        ),
      );
    });
  }

  function print(q: Quote) {
    const p = q.issuerSnapshot || profile;
    try {
      printDocument(
        {
          number: q.quoteNumber,
          date: formatDate(q.createdAt, lang),
          clientName: q.clientName,
          items: q.items,
          subtotal: q.amountSubtotal,
          tps: q.tpsAmount,
          tvq: q.tvqAmount,
          total: q.amountTotal,
          ...p,
          notes: `${q.validUntil ? pick(lang, "Valide jusqu’au ", "Valid until ") + q.validUntil.slice(0, 10) + "\n" : ""}${q.notes || ""}`,
        },
        "Soumission",
        lang,
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : pick(lang, "Impression impossible.", "Unable to print."),
      );
    }
  }

  let summary = {
    amountSubtotal: 0,
    tpsAmount: 0,
    tvqAmount: 0,
    amountTotal: 0,
  };
  try {
    summary = calculateDocument(items, {
      tps: Boolean(profile.tpsNumber),
      tvq: Boolean(profile.tvqNumber),
    });
  } catch {}

  return (
    <>
      {error && (
        <div role="alert" className="notice error">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="notice success">
          {message}
        </div>
      )}
      <section className="panel" id="quote-editor">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              {pick(lang, "PRÉPAREZ VOTRE PROCHAIN PROJET", "PREPARE YOUR NEXT PROJECT")}
            </span>
            <h2>
              {editing
                ? pick(lang, `Modifier ${editing.quoteNumber}`, `Edit ${editing.quoteNumber}`)
                : pick(lang, "Nouvelle soumission", "New quote")}
            </h2>
          </div>
          {editing && (
            <button className="text-link" onClick={reset}>
              {pick(lang, "Annuler la modification", "Cancel edit")}
            </button>
          )}
        </div>
        <form className="form-stack document-form" onSubmit={save}>
          <fieldset className="form-section">
            <legend>
              {pick(lang, "Client et validité", "Client and validity")}
            </legend>
            <div className="two-fields">
              <label>
                Client
                <select
                  aria-label="Client"
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                >
                  <option value="">
                    {pick(lang, "Choisir un client", "Select a client")}
                  </option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {pick(lang, "Date de validité", "Valid until")}
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                />
              </label>
            </div>
          </fieldset>
          <fieldset className="form-section">
            <legend>{pick(lang, "Prestations", "Line items")}</legend>
            {items.map((item, index) => (
              <div className="invoice-line-editor" key={index}>
                <div className="quote-lines">
                  <label>
                    Description
                    <input
                      required
                      maxLength={1000}
                      value={item.description}
                      onChange={(e) =>
                        setItems(
                          items.map((v, i) =>
                            i === index
                              ? { ...v, description: e.target.value }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    {pick(lang, "Quantité", "Quantity")}
                    <input
                      required
                      type="number"
                      min="0.001"
                      max="1000000"
                      step="0.001"
                      value={item.quantity}
                      onChange={(e) =>
                        setItems(
                          items.map((v, i) =>
                            i === index
                              ? { ...v, quantity: Number(e.target.value) }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    {pick(lang, "Prix CAD", "Price CAD")}
                    <input
                      required
                      type="number"
                      min="0"
                      max="99999999"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) =>
                        setItems(
                          items.map((v, i) =>
                            i === index
                              ? { ...v, unitPrice: Number(e.target.value) }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <div className="line-options">
                    {(["isTpsApplicable", "isTvqApplicable"] as const).map(
                      (key, k) => (
                        <label className="checkbox-label" key={key}>
                          <input
                            type="checkbox"
                            checked={item[key] !== false}
                            disabled={
                              !profile[k === 0 ? "tpsNumber" : "tvqNumber"]
                            }
                            onChange={(e) =>
                              setItems(
                                items.map((v, i) =>
                                  i === index
                                    ? { ...v, [key]: e.target.checked }
                                    : v,
                                ),
                              )
                            }
                          />
                          {k === 0 ? pick(lang, "TPS", "GST") : pick(lang, "TVQ", "QST")}
                        </label>
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    className="text-link"
                    disabled={items.length === 1}
                    onClick={() =>
                      setItems(items.filter((_, i) => i !== index))
                    }
                  >
                    {pick(lang, "Retirer", "Remove")}
                  </button>
                </div>
              </div>
            ))}
            <button
              className="button secondary"
              type="button"
              disabled={items.length >= 100}
              onClick={() => setItems([...items, blank()])}
            >
              {pick(lang, "+ Ajouter une ligne", "+ Add a line")}
            </button>
          </fieldset>
          <fieldset className="form-section">
            <legend>Notes</legend>
            <label>
              {pick(lang, "Notes et conditions", "Notes and terms")}
              <textarea
                rows={3}
                maxLength={5000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
          </fieldset>
          <fieldset className="form-section document-summary">
            <legend>{pick(lang, "Récapitulatif", "Summary")}</legend>
            <div className="summary-breakdown">
              <p>
                <span>{pick(lang, "Sous-total", "Subtotal")}</span>
                <span>{money(summary.amountSubtotal)}</span>
              </p>
              <p>
                <span>{pick(lang, "TPS", "GST")}</span>
                <span>{money(summary.tpsAmount)}</span>
              </p>
              <p>
                <span>{pick(lang, "TVQ", "QST")}</span>
                <span>{money(summary.tvqAmount)}</span>
              </p>
            </div>
            <div className="document-submit">
              <div className="grand-total">
                <span>Total CAD</span>
                <strong>{money(summary.amountTotal)}</strong>
              </div>
              <button className="button primary" disabled={busy}>
                {busy
                  ? pick(lang, "Enregistrement…", "Saving…")
                  : pick(lang, "Enregistrer le brouillon", "Save draft")}
              </button>
            </div>
          </fieldset>
        </form>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">
              {pick(lang, "DU PREMIER ÉCHANGE À LA FACTURE", "FROM FIRST QUOTE TO INVOICE")}
            </span>
            <h2>{pick(lang, "Vos soumissions", "Your quotes")}</h2>
          </div>
          <button
            className="text-link danger-text"
            disabled={busy || !quotes.some((q) => q.status === "DRAFT")}
            onClick={() => {
              if (
                confirm(
                  pick(lang, "Supprimer tous les brouillons ?", "Delete all drafts?"),
                )
              )
                void action(async () => {
                  await api("/api/quotes", fallbackErr, "DELETE");
                  reset();
                  setMessage(
                    pick(lang, "Brouillons supprimés.", "Drafts deleted."),
                  );
                });
            }}
          >
            {pick(lang, "Vider les brouillons", "Clear drafts")}
          </button>
        </div>
        <p className="field-help">
          {pick(
            lang,
            "Après envoi, le contenu est figé. Marquez une soumission acceptée uniquement après avoir reçu l’accord du client. La conversion conserve les montants proposés.",
            "Once sent, quote contents are locked. Mark a quote as accepted only after client approval. Conversion preserves the quoted amounts.",
          )}
        </p>
        {loading ? (
          <p>{pick(lang, "Chargement…", "Loading…")}</p>
        ) : !quotes.length ? (
          <div className="empty-state">
            <h3>
              {pick(
                lang,
                "Vos prochains projets commencent ici.",
                "Your next projects start here.",
              )}
            </h3>
            <p>
              {pick(
                lang,
                "Préparez votre première soumission dans le formulaire ci-dessus.",
                "Prepare your first quote using the form above.",
              )}
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Client</th>
                  <th>Total</th>
                  <th>{pick(lang, "Statut", "Status")}</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <strong>{q.quoteNumber}</strong>
                      <small>
                        {q.validUntil
                          ? `${pick(lang, "Valide jusqu’au", "Valid until")} ${q.validUntil.slice(0, 10)}`
                          : pick(lang, "Sans échéance", "No expiration")}
                      </small>
                    </td>
                    <td>{q.clientName}</td>
                    <td>{money(q.amountTotal)}</td>
                    <td>
                      <span
                        className={`status-badge ${q.status.toLowerCase()}`}
                      >
                        {labels[q.status] || q.status}
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button className="text-link" onClick={() => print(q)}>
                          {pick(lang, "Imprimer", "Print")}
                        </button>
                        {q.status === "DRAFT" && (
                          <>
                            <button
                              className="text-link"
                              disabled={busy}
                              onClick={() => edit(q)}
                            >
                              {pick(lang, "Modifier", "Edit")}
                            </button>
                            <button
                              className="text-link danger-text"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    pick(
                                      lang,
                                      "Supprimer ce brouillon ?",
                                      "Delete this draft?",
                                    ),
                                  )
                                )
                                  void action(async () => {
                                    await api(
                                      `/api/quotes/${q.id}`,
                                      fallbackErr,
                                      "DELETE",
                                    );
                                    if (editing?.id === q.id) reset();
                                  });
                              }}
                            >
                              {pick(lang, "Supprimer", "Delete")}
                            </button>
                          </>
                        )}
                        {["DRAFT", "SENDING"].includes(q.status) && (
                          <button
                            className="button primary small-button"
                            disabled={busy}
                            onClick={() => {
                              if (
                                confirm(
                                  lang === "en"
                                    ? `Send this quote to ${q.clientEmail || "the client's email"}? Its content will be locked.`
                                    : `Envoyer cette soumission à ${q.clientEmail || "l’adresse du client"} ? Son contenu sera figé.`,
                                )
                              )
                                void action(async () => {
                                  await api(
                                    `/api/quotes/${q.id}`,
                                    fallbackErr,
                                    "POST",
                                  );
                                  setMessage(
                                    pick(lang, "Soumission envoyée.", "Quote sent."),
                                  );
                                });
                            }}
                          >
                            {q.status === "SENDING"
                              ? pick(lang, "Reprendre l’envoi", "Resume sending")
                              : pick(lang, "Envoyer", "Send")}
                          </button>
                        )}
                        {q.status === "SENT" &&
                          ["ACCEPTED", "REJECTED", "EXPIRED"].map((status) => (
                            <button
                              key={status}
                              className="text-link"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    lang === "en"
                                      ? `Mark quote as “${labels[status]}”?`
                                      : `Marquer la soumission « ${labels[status]} » ?`,
                                  )
                                )
                                  void action(async () => {
                                    await api(
                                      `/api/quotes/${q.id}`,
                                      fallbackErr,
                                      "PATCH",
                                      {
                                        status,
                                        version: q.version,
                                      },
                                    );
                                  });
                              }}
                            >
                              {labels[status]}
                            </button>
                          ))}
                        {q.status === "ACCEPTED" && (
                          <button
                            className="button primary small-button"
                            disabled={busy}
                            onClick={() =>
                              void action(async () => {
                                const result = await api<{
                                  invoiceNumber: string;
                                }>(
                                  `/api/quotes/${q.id}/convert`,
                                  fallbackErr,
                                  "POST",
                                );
                                setMessage(
                                  lang === "en"
                                    ? `Invoice ${result.invoiceNumber} created. Find it under Invoicing.`
                                    : `Facture ${result.invoiceNumber} créée. Retrouvez-la dans Facturation.`,
                                );
                              })
                            }
                          >
                            {pick(
                              lang,
                              "Convertir en facture",
                              "Convert to invoice",
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
