"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import QuotesSection from "./QuotesSection";
import TaxReportSection from "./TaxReportSection";
import TaxCalculator from "./TaxCalculator";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "./LanguageProvider";
import ClientDrawer, { type CreatedClient } from "./ClientDrawer";
import CompanyLogoUpload from "./CompanyLogoUpload";
import SubscriptionPanel from "./SubscriptionPanel";
import { formatDate, formatMoney, normalizeLang, pick, type Lang } from "@/lib/i18n";
import { calculateDocument } from "@/lib/money";
import { printDocument } from "@/lib/print";

type Profile = {
  emailVerifiedAt?: string | null;
  companyName: string;
  companyAddress: string;
  tpsNumber: string;
  tvqNumber: string;
  companyLogo: string;
  interacEmail: string;
  paymentTermsDays: number;
  locale?: Lang;
  invoicesIssued: number;
  plan: string;
  subscriptionStatus: string;
};
type Client = {
  id: number;
  name: string;
  company: string;
  email: string;
  address?: string;
  neq?: string;
  phone?: string;
};
type Line = {
  description: string;
  quantity: string;
  unitPrice: string;
  isTpsApplicable: boolean;
  isTvqApplicable: boolean;
};
type Invoice = {
  id: string;
  clientId?: number | null;
  invoiceNumber: string;
  amountSubtotal: number;
  tpsAmount: number;
  tvqAmount: number;
  amountTotal: number;
  status: string;
  dueDate?: string | null;
  notes?: string | null;
  sentAt?: string | null;
  createdAt: string;
  clientName: string;
  clientCompany: string;
  clientEmail?: string | null;
  userCompanyName: string;
  userCompanyAddress: string;
  userTpsNumber: string;
  userTvqNumber: string;
  userCompanyLogo: string;
  userInteracEmail?: string | null;
  items: {
    description: string;
    amount: number;
    quantity?: number;
    unitPrice?: number;
    isTpsApplicable?: boolean;
    isTvqApplicable?: boolean;
  }[];
};
type Expense = {
  id: string;
  description: string;
  amount: number;
  category: string;
  createdAt: string;
};
const blankLine = (): Line => ({
  description: "",
  quantity: "1",
  unitPrice: "",
  isTpsApplicable: true,
  isTvqApplicable: true,
});
const initialProfile: Profile = {
  companyName: "",
  companyAddress: "",
  tpsNumber: "",
  tvqNumber: "",
  companyLogo: "",
  interacEmail: "",
  paymentTermsDays: 30,
  locale: "fr",
  invoicesIssued: 0,
  plan: "FREE",
  subscriptionStatus: "ACTIVE",
};
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json();
  if (res.status === 401) {
    throw new Error("SESSION_EXPIRED");
  }
  if (!res.ok)
    throw new Error(data.error || "API_FAILED");
  return data as T;
}
const json = (body: unknown, method = "POST"): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
export default function DashboardWorkspace() {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const money = (v: number | string) => formatMoney(v, lang, true);
  const tab = useSearchParams().get("tab") || "billing";
  const [profile, setProfile] = useState<Profile>(initialProfile),
    [clients, setClients] = useState<Client[]>([]),
    [invoices, setInvoices] = useState<Invoice[]>([]),
    [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [query, setQuery] = useState(""),
    [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "PENDING" | "PAID" | "CANCELED">("ALL");
  const [lines, setLines] = useState<Line[]>([blankLine()]),
    [clientId, setClientId] = useState(""),
    [invoiceNotes, setInvoiceNotes] = useState("");
  const [savedLogo, setSavedLogo] = useState("");
  const [logoReading, setLogoReading] = useState(false);
  const [clientDrawerOpen, setClientDrawerOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<CreatedClient | null>(null);
  const [companyConfigured, setCompanyConfigured] = useState(false);
  const [closePassword, setClosePassword] = useState("");
  const [closeConfirm, setCloseConfirm] = useState(false);
  const requestRef = useRef<{ body: string; key: string } | null>(null);
  const load = useCallback(
    () =>
      Promise.all([
        api<Profile>("/api/profile"),
        api<Client[]>("/api/clients"),
        api<Invoice[]>("/api/invoices"),
        api<Expense[]>("/api/expenses"),
      ])
        .then(([p, c, i, e]) => {
          setProfile({ ...initialProfile, ...p });
          setSavedLogo(p.companyLogo || "");
          setCompanyConfigured(
            Boolean(p.companyName?.trim() && p.companyAddress?.trim()),
          );
          setClients(c);
          setInvoices(i);
          setExpenses(e);
          setError("");
        })
        .catch((e) => {
          const msg =
            e instanceof Error && e.message === "SESSION_EXPIRED"
              ? pick(lang, "Session expirée.", "Session expired.")
              : e instanceof Error && e.message === "API_FAILED"
                ? pick(
                    lang,
                    "Impossible de terminer cette opération.",
                    "Unable to complete this operation.",
                  )
                : e instanceof Error
                  ? e.message
                  : pick(lang, "Chargement impossible.", "Unable to load data.");
          setError(msg);
        })
        .finally(() => setLoading(false)),
    [lang],
  );
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    let active = true;
    const refreshCompletion = () => {
      if (document.visibilityState !== "visible") return;
      void api<Profile>("/api/profile")
        .then((saved) => {
          if (!active) return;
          setCompanyConfigured(
            Boolean(saved.companyName?.trim() && saved.companyAddress?.trim()),
          );
          setProfile((current) => ({
            ...current,
            emailVerifiedAt: saved.emailVerifiedAt,
          }));
        })
        .catch(() => {
          /* Keep the last confirmed state; the next normal load reports failures. */
        });
    };
    window.addEventListener("focus", refreshCompletion);
    document.addEventListener("visibilitychange", refreshCompletion);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshCompletion);
      document.removeEventListener("visibilitychange", refreshCompletion);
    };
  }, []);
  async function action(work: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await work();
    } catch (e) {
      const msg =
        e instanceof Error && e.message === "SESSION_EXPIRED"
          ? pick(lang, "Session expirée.", "Session expired.")
          : e instanceof Error && e.message === "API_FAILED"
            ? pick(
                lang,
                "Impossible de terminer cette opération.",
                "Unable to complete this operation.",
              )
            : e instanceof Error
              ? e.message
              : pick(lang, "Une erreur est survenue.", "An error occurred.");
      setError(msg);
    } finally {
      setBusy(false);
    }
  }
  async function issue(e: React.FormEvent) {
    e.preventDefault();
    await action(async () => {
      const body = JSON.stringify({
        clientId,
        items: lines,
        ...(invoiceNotes.trim() ? { notes: invoiceNotes.trim() } : {}),
      });
      if (requestRef.current?.body !== body)
        requestRef.current = { body, key: crypto.randomUUID() };
      const result = await api<{ invoiceNumber: string }>("/api/invoices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": requestRef.current.key,
        },
        body,
      });
      requestRef.current = null;
      setLines([blankLine()]);
      setClientId("");
      setInvoiceNotes("");
      await load();
      setMessage(
        pick(
          lang,
          `Facture ${result.invoiceNumber} émise et conservée.`,
          `Invoice ${result.invoiceNumber} issued and saved.`,
        ),
      );
    });
  }
  async function updateStatus(invoice: Invoice, status: string) {
    if (
      !confirm(
        status === "PAID"
          ? pick(
              lang,
              "Confirmer que cette facture a été intégralement payée ?",
              "Confirm this invoice has been paid in full?",
            )
          : pick(
              lang,
              "Annuler cette facture ? Son document et son numéro seront conservés.",
              "Cancel this invoice? The document and number will remain in history.",
            ),
      )
    )
      return;
    await action(async () => {
      await api(`/api/invoices/${invoice.id}`, json({ status }, "PATCH"));
      await load();
      setMessage(
        pick(lang, "Le statut a été mis à jour.", "Status updated."),
      );
    });
  }
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (logoReading) return;
    await action(async () => {
      await api("/api/profile", json(profile, "PUT"));
      if (profile.locale) {
        await setLang(normalizeLang(profile.locale));
      }
      setSavedLogo(profile.companyLogo || "");
      setCompanyConfigured(
        Boolean(profile.companyName.trim() && profile.companyAddress.trim()),
      );
      setMessage(
        pick(
          lang,
          "Les informations de votre entreprise ont été enregistrées. Les documents déjà émis sont inchangés.",
          "Your business profile has been saved. Previously issued documents remain unchanged.",
        ),
      );
    });
  }
  async function addExpense(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      b = Object.fromEntries(new FormData(form));
    await action(async () => {
      await api("/api/expenses", json(b));
      await load();
      form.reset();
      setMessage(pick(lang, "Dépense enregistrée.", "Expense saved."));
    });
  }
  async function sendInvoice(invoice: Invoice) {
    await action(async () => {
      const result = await api<{ message: string }>(
        `/api/invoices/${invoice.id}/send`,
        { method: "POST" },
      );
      await load();
      setMessage(result.message);
    });
  }
  function duplicateInvoice(invoice: Invoice) {
    const matchedClient =
      (invoice.clientId &&
        clients.find((c) => c.id === Number(invoice.clientId))) ||
      clients.find((c) => c.name === invoice.clientName);
    setClientId(matchedClient ? String(matchedClient.id) : "");
    setInvoiceNotes(invoice.notes || "");
    setLines(
      invoice.items?.length
        ? invoice.items.map((item) => ({
            description: item.description || "",
            quantity: String(item.quantity ?? 1),
            unitPrice: String(item.unitPrice ?? item.amount ?? ""),
            isTpsApplicable: item.isTpsApplicable ?? true,
            isTvqApplicable: item.isTvqApplicable ?? true,
          }))
        : [blankLine()],
    );
    setError("");
    setMessage(
      pick(
        lang,
        `Prestations de ${invoice.invoiceNumber} copiées dans le formulaire ci-dessus.`,
        `Line items from ${invoice.invoiceNumber} copied into the form above.`,
      ),
    );
    document
      .getElementById("create-invoice")
      ?.scrollIntoView({ behavior: "smooth" });
  }
  async function closeAccount(e: React.FormEvent) {
    e.preventDefault();
    await action(async () => {
      await api("/api/account/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password: closePassword,
          confirm: closeConfirm,
        }),
      });
      router.replace("/");
    });
  }
  function print(invoice: Invoice) {
    try {
      printDocument(
        {
          number: invoice.invoiceNumber,
          date: formatDate(invoice.createdAt, lang),
          dueDate: invoice.dueDate
            ? formatDate(invoice.dueDate, lang, true)
            : undefined,
          clientName: invoice.clientName,
          clientCompany: invoice.clientCompany,
          items: invoice.items,
          subtotal: invoice.amountSubtotal,
          tps: invoice.tpsAmount,
          tvq: invoice.tvqAmount,
          total: invoice.amountTotal,
          companyName: invoice.userCompanyName,
          companyAddress: invoice.userCompanyAddress,
          tpsNumber: invoice.userTpsNumber,
          tvqNumber: invoice.userTvqNumber,
          companyLogo: invoice.userCompanyLogo,
          interacEmail: invoice.userInteracEmail || undefined,
          notes: invoice.notes || undefined,
        },
        "Facture",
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
  let preview = {
    amountSubtotal: 0,
    tpsAmount: 0,
    tvqAmount: 0,
    amountTotal: 0,
  };
  try {
    preview = calculateDocument(lines, {
      tps: Boolean(profile.tpsNumber),
      tvq: Boolean(profile.tvqNumber),
    });
  } catch {
    /* Le formulaire n’est pas encore complet. */
  }
  const paid = invoices
      .filter((i) => i.status === "PAID")
      .reduce((s, i) => s + Number(i.amountTotal), 0),
    pending = invoices
      .filter((i) => i.status === "PENDING")
      .reduce((s, i) => s + Number(i.amountTotal), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const todayIso = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Toronto",
  });
  const overdueInvoices = invoices.filter(
    (i) =>
      i.status === "PENDING" &&
      Boolean(i.dueDate && String(i.dueDate).slice(0, 10) < todayIso),
  );
  const overdueTotal = overdueInvoices.reduce(
    (sum, i) => sum + Number(i.amountTotal),
    0,
  );
  const isPro =
    profile.plan === "PRO" &&
    ["ACTIVE", "TRIALING"].includes(profile.subscriptionStatus);
  const freeUsed = Math.min(3, Math.max(profile.invoicesIssued || 0, invoices.length));
  const titles: Record<string, string> = {
    billing: pick(lang, "Votre activité, en clair.", "Your business, crystal clear."),
    quotes: pick(lang, "Des projets qui prennent forme.", "Projects taking shape."),
    reports: pick(
      lang,
      "Vos taxes et revenus, en un coup d’œil.",
      "Your taxes and revenue at a glance.",
    ),
    calculator: pick(lang, "Calculateur rapide TPS / TVQ.", "Quick GST / QST Calculator."),
    company: pick(
      lang,
      "Une entreprise qui vous ressemble.",
      "Your business identity.",
    ),
    expenses: pick(lang, "Chaque dépense à sa place.", "Every expense in its place."),
    subscription: pick(lang, "Un forfait à votre rythme.", "A plan that fits your pace."),
  };
  return (
    <div className="dashboard-content">
      <header className="workspace-header">
        <div>
          <span className="eyebrow">
            {profile.companyName || pick(lang, "VOTRE ESPACE", "YOUR WORKSPACE")}
          </span>
          <h1>{titles[tab] || pick(lang, "Votre espace de travail.", "Your workspace.")}</h1>
          <p>
            {pick(
              lang,
              "Les bons outils pour garder le fil, du premier contact au dernier paiement.",
              "The right tools to stay on top of things, from first quote to final payment.",
            )}
          </p>
        </div>
        <div className="header-controls">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>
      {error && (
        <div role="alert" className="notice error">
          {error}{" "}
          {(error === "Session expirée." || error === "Session expired.") && (
            <Link href="/login" className="text-link">
              {pick(lang, "Se reconnecter", "Sign in again")}
            </Link>
          )}
          <button type="button" onClick={() => void load()}>
            {pick(lang, "Recharger les données", "Reload data")}
          </button>
        </div>
      )}
      {message && (
        <div role="status" className="notice success">
          {message}
        </div>
      )}
      {loading ? (
        <div className="loading-state" role="status">
          <span className="loading-dot" />
          {pick(lang, "Chargement de votre espace…", "Loading your workspace…")}
        </div>
      ) : (
        <>
          {(!companyConfigured || !profile.emailVerifiedAt) && (
            <section
              className="account-setup"
              aria-labelledby="account-setup-title"
            >
              <div>
                <h2 id="account-setup-title">
                  {pick(lang, "Finaliser votre compte", "Complete your account")}
                </h2>
                <p>
                  {pick(
                    lang,
                    "Les étapes pour préparer et envoyer vos documents.",
                    "Steps to prepare and send your documents.",
                  )}
                </p>
              </div>
              <ol>
                <li>
                  <span
                    className={`setup-state ${companyConfigured ? "complete" : ""}`}
                  >
                    {companyConfigured
                      ? pick(lang, "✓ Terminé", "✓ Done")
                      : pick(lang, "À compléter", "To complete")}
                  </span>
                  <Link href="/dashboard?tab=company" className="text-link">
                    {pick(lang, "Configurer mon entreprise", "Configure my business")}
                  </Link>
                </li>
                <li>
                  <span
                    className={`setup-state ${profile.emailVerifiedAt ? "complete" : ""}`}
                  >
                    {profile.emailVerifiedAt
                      ? pick(lang, "✓ Confirmé", "✓ Confirmed")
                      : pick(lang, "À confirmer", "To confirm")}
                  </span>
                  {profile.emailVerifiedAt ? (
                    <span>{pick(lang, "Confirmer mon courriel", "Confirm my email")}</span>
                  ) : (
                    <button
                      type="button"
                      className="text-link"
                      disabled={busy}
                      onClick={() =>
                        void action(async () => {
                          const result = await api<{ message: string }>(
                            "/api/auth/send-verification",
                            { method: "POST" },
                          );
                          setMessage(result.message);
                        })
                      }
                    >
                      {pick(lang, "Confirmer mon courriel", "Confirm my email")}
                    </button>
                  )}
                </li>
              </ol>
            </section>
          )}
          {tab === "billing" && (
            <>
              {!isPro && (
                <section
                  className="quota-banner"
                  aria-label={pick(lang, "Forfait Découverte", "Discovery Plan")}
                >
                  <div>
                    <strong>
                      {pick(
                        lang,
                        `Forfait Découverte · ${freeUsed} / 3 factures émises`,
                        `Discovery Plan · ${freeUsed} / 3 invoices issued`,
                      )}
                    </strong>
                    <p>
                      {freeUsed >= 3
                        ? pick(
                            lang,
                            "Vous avez atteint la limite gratuite. Passez Pro pour émettre sans limite.",
                            "You have reached the free limit. Upgrade to Pro for unlimited invoices.",
                          )
                        : lang === "en"
                          ? `${3 - freeUsed} free invoice${3 - freeUsed > 1 ? "s" : ""} remaining.`
                          : `Il vous reste ${3 - freeUsed} facture${3 - freeUsed > 1 ? "s" : ""} gratuite${3 - freeUsed > 1 ? "s" : ""}.`}
                    </p>
                  </div>
                  <div className="quota-actions">
                    <div className="quota-bar" aria-hidden="true">
                      <span style={{ width: `${(freeUsed / 3) * 100}%` }} />
                    </div>
                    <Link href="/choose-plan" className="button primary small-button">
                      {pick(lang, "Passer Pro (15 $/mois) →", "Go Pro ($15/mo) →")}
                    </Link>
                  </div>
                </section>
              )}
              {overdueInvoices.length > 0 && (
                <section className="overdue-banner" role="status">
                  <div>
                    <strong>
                      {lang === "en"
                        ? `${overdueInvoices.length} overdue invoice${overdueInvoices.length > 1 ? "s" : ""} (${money(overdueTotal)})`
                        : `${overdueInvoices.length} facture${overdueInvoices.length > 1 ? "s" : ""} en retard de paiement (${money(overdueTotal)})`}
                    </strong>
                    <p>
                      {pick(
                        lang,
                        "Cliquez sur « Renvoyer » ou « Envoyer » dans votre historique pour relancer votre client en 1 clic.",
                        "Click “Resend” or “Send” in your history to follow up with your client in 1 click.",
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button secondary small-button"
                    onClick={() => setStatusFilter("PENDING")}
                  >
                    {pick(lang, "Voir en attente ↓", "View pending ↓")}
                  </button>
                </section>
              )}
              <section
                className="metrics"
                aria-label={pick(lang, "Résumé de l’activité", "Activity summary")}
              >
                <article className="metric-paid">
                  <span>{pick(lang, "Encaissé · toutes périodes", "Collected · all time")}</span>
                  <strong>{money(paid)}</strong>
                  <small>
                    {pick(
                      lang,
                      "Factures marquées payées, taxes incluses",
                      "Invoices marked paid, taxes included",
                    )}
                  </small>
                </article>
                <article className="metric-pending">
                  <span>{pick(lang, "À recevoir", "Receivable")}</span>
                  <strong>{money(pending)}</strong>
                  <small>
                    {pick(
                      lang,
                      "Factures en attente de paiement",
                      "Invoices awaiting payment",
                    )}
                  </small>
                </article>
                <article>
                  <span>{pick(lang, "Dépenses enregistrées", "Recorded expenses")}</span>
                  <strong>{money(totalExpenses)}</strong>
                  <small>
                    {lang === "en"
                      ? `${expenses.length} expense${expenses.length > 1 ? "s" : ""} in your workspace`
                      : `${expenses.length} dépense${expenses.length > 1 ? "s" : ""} dans votre espace`}
                  </small>
                </article>
              </section>
              <div className="invoice-workspace">
                <section className="panel" id="create-invoice">
                  <div className="panel-heading">
                    <div>
                      <span className="eyebrow">
                        {pick(lang, "UN NOUVEAU DOCUMENT", "A NEW DOCUMENT")}
                      </span>
                      <h2>{pick(lang, "Créer une facture", "Create an invoice")}</h2>
                    </div>
                    <span className="badge">CAD</span>
                  </div>
                  <form
                    className="form-stack document-form invoice-form"
                    onSubmit={issue}
                  >
                    <fieldset className="form-section">
                      <legend>Client</legend>
                      <div className="client-picker">
                        <label>
                          {pick(lang, "Destinataire", "Bill to")}
                          <select
                            aria-label={pick(lang, "Destinataire", "Bill to")}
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
                                {c.company ? ` · ${c.company}` : ""}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          type="button"
                          className="button secondary"
                          aria-haspopup="dialog"
                          onClick={() => {
                            setEditingClient(null);
                            setClientDrawerOpen(true);
                          }}
                        >
                          {pick(lang, "+ Nouveau client", "+ New client")}
                        </button>
                      </div>
                    </fieldset>
                    <fieldset className="form-section">
                      <legend>{pick(lang, "Prestations", "Line items")}</legend>
                      {lines.map((line, index) => (
                        <div className="invoice-line-editor" key={index}>
                          <div className="line-fields invoice-line-grid">
                            <label>
                              {pick(lang, "Service ou produit", "Service or product")}
                              <input
                                required
                                maxLength={1000}
                                placeholder={pick(
                                  lang,
                                  "Ex. Consultation horaire",
                                  "e.g. Hourly consulting",
                                )}
                                value={line.description}
                                onChange={(e) =>
                                  setLines(
                                    lines.map((l, i) =>
                                      i === index
                                        ? { ...l, description: e.target.value }
                                        : l,
                                    ),
                                  )
                                }
                              />
                            </label>
                            <label>
                              {pick(lang, "Quantité", "Quantity")}
                              <input
                                type="number"
                                min="0.001"
                                max="999999"
                                step="0.001"
                                required
                                value={line.quantity}
                                onChange={(e) =>
                                  setLines(
                                    lines.map((l, i) =>
                                      i === index
                                        ? { ...l, quantity: e.target.value }
                                        : l,
                                    ),
                                  )
                                }
                              />
                            </label>
                            <label>
                              {pick(lang, "Prix unit. CAD", "Unit price CAD")}
                              <input
                                type="number"
                                min="0"
                                max="99999999"
                                step="0.01"
                                required
                                placeholder="0.00"
                                value={line.unitPrice}
                                onChange={(e) =>
                                  setLines(
                                    lines.map((l, i) =>
                                      i === index
                                        ? { ...l, unitPrice: e.target.value }
                                        : l,
                                    ),
                                  )
                                }
                              />
                            </label>
                          </div>
                          <div className="line-options">
                            {(
                              ["isTpsApplicable", "isTvqApplicable"] as const
                            ).map((key, k) => (
                              <label className="checkbox-label" key={key}>
                                <input
                                  type="checkbox"
                                  checked={line[key]}
                                  disabled={
                                    !profile[
                                      k === 0 ? "tpsNumber" : "tvqNumber"
                                    ]
                                  }
                                  onChange={(e) =>
                                    setLines(
                                      lines.map((l, i) =>
                                        i === index
                                          ? { ...l, [key]: e.target.checked }
                                          : l,
                                      ),
                                    )
                                  }
                                />
                                {k === 0 ? pick(lang, "TPS", "GST") : pick(lang, "TVQ", "QST")}
                              </label>
                            ))}
                            {lines.length > 1 && (
                              <button
                                type="button"
                                className="text-link"
                                onClick={() =>
                                  setLines(lines.filter((_, i) => i !== index))
                                }
                              >
                                {pick(lang, "Retirer la ligne", "Remove line")}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="button secondary"
                        disabled={lines.length >= 100}
                        onClick={() => setLines([...lines, blankLine()])}
                      >
                        {pick(lang, "+ Ajouter une ligne", "+ Add a line")}
                      </button>
                    </fieldset>
                    <fieldset className="form-section">
                      <legend>{pick(lang, "Notes (facultatif)", "Notes (optional)")}</legend>
                      <label>
                        {pick(lang, "Conditions ou message sur la facture", "Terms or note on invoice")}
                        <textarea
                          rows={2}
                          maxLength={5000}
                          placeholder={pick(
                            lang,
                            "Ex. Merci de votre confiance. Paiement par virement Interac.",
                            "e.g. Thank you for your business. Interac e-Transfer accepted.",
                          )}
                          value={invoiceNotes}
                          onChange={(e) => setInvoiceNotes(e.target.value)}
                        />
                      </label>
                    </fieldset>
                    <fieldset className="form-section document-summary">
                      <legend>{pick(lang, "Récapitulatif", "Summary")}</legend>
                      <div className="document-totals">
                        <p>
                          <span>{pick(lang, "Sous-total", "Subtotal")}</span>
                          <span>{money(preview.amountSubtotal)}</span>
                        </p>
                        <p>
                          <span>{pick(lang, "TPS / TVQ", "GST / QST")}</span>
                          <span>
                            {money(preview.tpsAmount + preview.tvqAmount)}
                          </span>
                        </p>
                        <p>
                          <strong>Total</strong>
                          <strong>{money(preview.amountTotal)}</strong>
                        </p>
                      </div>
                      <p className="field-help">
                        {pick(
                          lang,
                          "Les taxes sont calculées selon les numéros renseignés dans votre profil et les cases cochées. Une facture émise est conservée et ne peut pas être supprimée.",
                          "Taxes are calculated from your business profile numbers and checked boxes. Once issued, an invoice is permanent and cannot be deleted.",
                        )}
                      </p>
                      <button
                        className="button primary"
                        disabled={busy || !clients.length}
                      >
                        {busy
                          ? pick(lang, "Enregistrement…", "Saving…")
                          : pick(lang, "Émettre la facture →", "Issue invoice →")}
                      </button>
                    </fieldset>
                  </form>
                </section>
                <ClientDrawer
                  open={clientDrawerOpen}
                  client={editingClient}
                  onClose={() => {
                    setClientDrawerOpen(false);
                    setEditingClient(null);
                  }}
                  onCreated={(client, mode) => {
                    setClients((current) => [
                      client,
                      ...current.filter(
                        (existing) => existing.id !== client.id,
                      ),
                    ]);
                    setClientId(String(client.id));
                    setMessage(
                      mode === "edit"
                        ? pick(
                            lang,
                            "Les coordonnées du client ont été mises à jour.",
                            "Client details updated.",
                          )
                        : pick(
                            lang,
                            "Votre client a été ajouté et sélectionné.",
                            "Client added and selected.",
                          ),
                    );
                  }}
                />
                <details className="client-directory">
                  <summary>
                    {pick(lang, "Carnet de clients", "Client directory")} ({clients.length})
                  </summary>
                  <div className="client-list">
                    {clients.map((c) => (
                      <div key={c.id}>
                        <span className="avatar">
                          {c.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span>
                          <strong>{c.name}</strong>
                          <small>
                            {c.email ||
                              c.company ||
                              pick(lang, "Client enregistré", "Saved client")}
                          </small>
                        </span>
                        <div className="client-item-actions">
                          <button
                            type="button"
                            className="text-link"
                            onClick={() => {
                              setEditingClient(c);
                              setClientDrawerOpen(true);
                            }}
                          >
                            {pick(lang, "Modifier", "Edit")}
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            aria-label={`${pick(lang, "Supprimer", "Delete")} ${c.name}`}
                            onClick={() => {
                              if (
                                confirm(
                                  pick(
                                    lang,
                                    "Supprimer ce client ? Les clients liés à des documents sont conservés.",
                                    "Delete this client? Clients linked to existing documents are kept.",
                                  ),
                                )
                              )
                                void action(async () => {
                                  await api(`/api/clients/${c.id}`, {
                                    method: "DELETE",
                                  });
                                  await load();
                                });
                            }}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">
                      {pick(lang, "VOTRE HISTORIQUE", "YOUR HISTORY")}
                    </span>
                    <h2>{pick(lang, "Les factures", "Invoices")}</h2>
                  </div>
                  <label className="search-field">
                    <span className="sr-only">
                      {pick(lang, "Rechercher une facture", "Search an invoice")}
                    </span>
                    <input
                      placeholder={pick(
                        lang,
                        "Rechercher un client ou un numéro…",
                        "Search by client or invoice #…",
                      )}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                </div>
                {!invoices.length ? (
                  <div className="empty-state">
                    <span>▤</span>
                    <h3>
                      {pick(
                        lang,
                        "Votre première facture vous attend.",
                        "Your first invoice awaits.",
                      )}
                    </h3>
                    <p>
                      {pick(
                        lang,
                        "Ajoutez un client, décrivez votre service et créez votre premier document.",
                        "Add a client, describe your service, and issue your first document.",
                      )}
                    </p>
                  </div>
                ) : (
                  <>
                    <div
                      className="status-filters"
                      role="group"
                      aria-label={pick(lang, "Filtrer par statut", "Filter by status")}
                    >
                      {(
                        [
                          ["ALL", `${pick(lang, "Toutes", "All")} (${invoices.length})`],
                          [
                            "ACTIVE",
                            `${pick(lang, "Actives", "Active")} (${invoices.filter((i) => i.status !== "CANCELED").length})`,
                          ],
                          [
                            "PENDING",
                            `${pick(lang, "En attente", "Pending")} (${invoices.filter((i) => i.status === "PENDING").length})`,
                          ],
                          [
                            "PAID",
                            `${pick(lang, "Payées", "Paid")} (${invoices.filter((i) => i.status === "PAID").length})`,
                          ],
                          [
                            "CANCELED",
                            `${pick(lang, "Annulées", "Canceled")} (${invoices.filter((i) => i.status === "CANCELED").length})`,
                          ],
                        ] as const
                      ).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          className={`chip-button ${statusFilter === id ? "active" : ""}`}
                          aria-pressed={statusFilter === id}
                          onClick={() => setStatusFilter(id)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Document</th>
                          <th>Client</th>
                          <th>{pick(lang, "Montant", "Amount")}</th>
                          <th>{pick(lang, "Statut", "Status")}</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices
                          .filter((i) => {
                            if (statusFilter === "ACTIVE" && i.status === "CANCELED") return false;
                            if (statusFilter === "PENDING" && i.status !== "PENDING") return false;
                            if (statusFilter === "PAID" && i.status !== "PAID") return false;
                            if (statusFilter === "CANCELED" && i.status !== "CANCELED") return false;
                            return `${i.invoiceNumber} ${i.clientName}`
                              .toLowerCase()
                              .includes(query.toLowerCase());
                          })
                          .map((i) => {
                            const dueIso = i.dueDate
                              ? String(i.dueDate).slice(0, 10)
                              : null;
                            const overdue =
                              i.status === "PENDING" &&
                              Boolean(dueIso && dueIso < todayIso);
                            return (
                              <tr key={i.id}>
                                <td>
                                  <strong>{i.invoiceNumber}</strong>
                                  <small>
                                    {formatDate(i.createdAt, lang)}
                                    {dueIso
                                      ? ` · ${pick(lang, "Éch.", "Due")} ${formatDate(`${dueIso}T00:00:00Z`, lang, true)}`
                                      : ""}
                                  </small>
                                </td>
                                <td>
                                  {i.clientName}
                                  {i.sentAt && (
                                    <small>
                                      {pick(lang, "Envoyée le", "Sent on")}{" "}
                                      {formatDate(i.sentAt, lang)}
                                    </small>
                                  )}
                                </td>
                                <td>{money(i.amountTotal)}</td>
                                <td>
                                  <span
                                    className={`status-badge ${overdue ? "past_due" : i.status.toLowerCase()}`}
                                  >
                                    {i.status === "PAID"
                                      ? pick(lang, "Payée", "Paid")
                                      : i.status === "CANCELED"
                                        ? pick(lang, "Annulée", "Canceled")
                                        : overdue
                                          ? pick(lang, "En retard", "Overdue")
                                          : pick(lang, "En attente", "Pending")}
                                  </span>
                                </td>
                                <td>
                                  <div className="table-actions">
                                    <a
                                      href={`/api/invoices/${i.id}/pdf`}
                                      className="button secondary small-button"
                                    >
                                      PDF ↓
                                    </a>
                                    <button
                                      type="button"
                                      className="button secondary small-button"
                                      onClick={() => print(i)}
                                    >
                                      {pick(lang, "Imprimer", "Print")}
                                    </button>
                                    <button
                                      type="button"
                                      className="button secondary small-button"
                                      onClick={() => duplicateInvoice(i)}
                                    >
                                      {pick(lang, "Dupliquer", "Duplicate")}
                                    </button>
                                    {i.status !== "CANCELED" && (
                                      <button
                                        type="button"
                                        disabled={busy}
                                        className="button secondary small-button"
                                        onClick={() => void sendInvoice(i)}
                                      >
                                        {i.sentAt
                                          ? pick(lang, "Renvoyer", "Resend")
                                          : pick(lang, "Envoyer", "Send")}
                                      </button>
                                    )}
                                    {i.status === "PENDING" && (
                                      <>
                                        <button
                                          type="button"
                                          disabled={busy}
                                          className="text-link"
                                          onClick={() =>
                                            void updateStatus(i, "PAID")
                                          }
                                        >
                                          {pick(lang, "Marquer payée", "Mark paid")}
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busy}
                                          className="text-link danger-text"
                                          onClick={() =>
                                            void updateStatus(i, "CANCELED")
                                          }
                                        >
                                          {pick(lang, "Annuler", "Cancel")}
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                    </div>
                  </>
                )}
              </section>
            </>
          )}
          {tab === "quotes" && (
            <div className="quotes-panel">
              <QuotesSection />
            </div>
          )}
          {tab === "reports" && (
            <TaxReportSection invoices={invoices} expenses={expenses} />
          )}
          {tab === "calculator" && <TaxCalculator authenticated />}
          {["company", "profile", "settings"].includes(tab) && (
            <section className="panel profile-panel">
              <span className="eyebrow">
                {pick(lang, "L’IDENTITÉ DE VOS DOCUMENTS", "DOCUMENT IDENTITY")}
              </span>
              <h2>{pick(lang, "Votre entreprise", "Your business")}</h2>
              <p className="muted">
                {pick(
                  lang,
                  "Ces informations seront utilisées pour vos prochains documents.",
                  "This information will appear on your future documents.",
                )}
              </p>
              <form className="form-stack" onSubmit={saveProfile}>
                <label>
                  {pick(lang, "Nom de l’entreprise", "Company name")}
                  <input
                    required
                    maxLength={200}
                    value={profile.companyName || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, companyName: e.target.value })
                    }
                  />
                </label>
                <label>
                  {pick(lang, "Adresse complète", "Full address")}
                  <textarea
                    required
                    maxLength={500}
                    rows={3}
                    value={profile.companyAddress || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, companyAddress: e.target.value })
                    }
                  />
                </label>
                <div className="two-fields">
                  <label>
                    {pick(lang, "Numéro de TPS", "GST number")}
                    <input
                      placeholder="123456789RT0001"
                      value={profile.tpsNumber || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, tpsNumber: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {pick(lang, "Numéro de TVQ", "QST number")}
                    <input
                      placeholder="1234567890TQ0001"
                      value={profile.tvqNumber || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, tvqNumber: e.target.value })
                      }
                    />
                  </label>
                </div>
                <p className="field-help">
                  {pick(
                    lang,
                    "Laissez le champ vide si la taxe correspondante ne s’applique pas à votre entreprise. Faites confirmer votre situation fiscale au besoin.",
                    "Leave blank if the corresponding tax does not apply to your business. Confirm your tax status if needed.",
                  )}
                </p>
                <div className="two-fields">
                  <label>
                    {pick(
                      lang,
                      "Courriel pour Virement Interac (facultatif)",
                      "Interac e-Transfer email (optional)",
                    )}
                    <input
                      type="email"
                      placeholder="paiements@monentreprise.ca"
                      value={profile.interacEmail || ""}
                      onChange={(e) =>
                        setProfile({ ...profile, interacEmail: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    {pick(
                      lang,
                      "Délai de paiement par défaut (jours)",
                      "Default payment terms (days)",
                    )}
                    <input
                      type="number"
                      min={0}
                      max={365}
                      value={profile.paymentTermsDays ?? 30}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          paymentTermsDays: Number(e.target.value || 0),
                        })
                      }
                    />
                  </label>
                </div>
                <label>
                  {pick(
                    lang,
                    "Langue de l’interface, des PDF et des courriels",
                    "Interface, PDF, and email language",
                  )}
                  <select
                    value={profile.locale || lang}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        locale: normalizeLang(e.target.value),
                      })
                    }
                  >
                    <option value="fr">Français (Québec · fr-CA)</option>
                    <option value="en">English (Canada · en-CA)</option>
                  </select>
                </label>
                <p className="field-help">
                  {pick(
                    lang,
                    "Votre courriel Interac s’affichera automatiquement dans les instructions de paiement sur vos factures imprimées et envoyées.",
                    "Your Interac email automatically appears in payment instructions on printed and emailed invoices.",
                  )}
                </p>
                <CompanyLogoUpload
                  value={profile.companyLogo || ""}
                  savedValue={savedLogo}
                  disabled={busy}
                  onReadingChange={setLogoReading}
                  onChange={(companyLogo) =>
                    setProfile((current) => ({ ...current, companyLogo }))
                  }
                />
                <button
                  className="button primary"
                  disabled={busy || logoReading}
                >
                  {pick(lang, "Enregistrer mon entreprise", "Save my business")}
                </button>
              </form>
            </section>
          )}
          {["company", "profile", "settings"].includes(tab) && (
            <section className="panel profile-panel danger-zone">
              <span className="eyebrow">
                {pick(lang, "GESTION DU COMPTE · LOI 25", "ACCOUNT MANAGEMENT · LAW 25")}
              </span>
              <h2>{pick(lang, "Fermer mon compte", "Close my account")}</h2>
              <p className="muted">
                {pick(
                  lang,
                  "Téléchargez d’abord vos exports comptables (Revenu Québec recommande de conserver vos factures 6 ans). La fermeture annule votre abonnement Stripe actif et supprime définitivement vos accès et données hébergées.",
                  "Download your accounting exports first (Revenu Québec recommends keeping invoices for 6 years). Closing your account cancels any active Stripe subscription and permanently deletes hosted data.",
                )}
              </p>
              <div className="table-actions" style={{ marginBottom: 18 }}>
                <a href="/api/export" className="button secondary small-button">
                  {pick(lang, "Exporter archive JSON ↓", "Export JSON backup ↓")}
                </a>
                <a
                  href="/api/export/csv?type=invoices"
                  className="button secondary small-button"
                >
                  {pick(lang, "Exporter factures CSV ↓", "Export invoices CSV ↓")}
                </a>
              </div>
              <form className="form-stack" onSubmit={closeAccount}>
                <label>
                  {pick(
                    lang,
                    "Confirmez votre mot de passe actuel",
                    "Confirm your current password",
                  )}
                  <input
                    type="password"
                    required
                    value={closePassword}
                    onChange={(e) => setClosePassword(e.target.value)}
                  />
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={closeConfirm}
                    onChange={(e) => setCloseConfirm(e.target.checked)}
                  />
                  {pick(
                    lang,
                    "Je comprends que cette action est définitive et annule mon abonnement en cours.",
                    "I understand this action is permanent and cancels my active subscription.",
                  )}
                </label>
                <button
                  className="button danger-button"
                  disabled={busy || !closeConfirm || !closePassword}
                >
                  {busy
                    ? pick(lang, "Suppression…", "Closing…")
                    : pick(
                        lang,
                        "Fermer définitivement mon compte",
                        "Permanently close my account",
                      )}
                </button>
              </form>
            </section>
          )}
          {tab === "expenses" && (
            <>
              <section className="panel">
                <span className="eyebrow">
                  {pick(lang, "LES SORTIES DE VOTRE ACTIVITÉ", "BUSINESS EXPENSES")}
                </span>
                <h2>{pick(lang, "Enregistrer une dépense", "Record an expense")}</h2>
                <form onSubmit={addExpense} className="expense-form">
                  <label>
                    Description
                    <input name="description" maxLength={1000} required />
                  </label>
                  <label>
                    {pick(lang, "Montant CAD", "Amount CAD")}
                    <input
                      name="amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      max="99999999.99"
                      required
                    />
                  </label>
                  <label>
                    {pick(lang, "Catégorie", "Category")}
                    <select name="category">
                      <option value="Général">{pick(lang, "Général", "General")}</option>
                      <option value="Matériel">{pick(lang, "Matériel", "Equipment")}</option>
                      <option value="Logiciels">{pick(lang, "Logiciels", "Software")}</option>
                      <option value="Déplacements">{pick(lang, "Déplacements", "Travel")}</option>
                      <option value="Services professionnels">
                        {pick(lang, "Services professionnels", "Professional services")}
                      </option>
                    </select>
                  </label>
                  <button disabled={busy} className="button primary">
                    {pick(lang, "Enregistrer", "Save")}
                  </button>
                </form>
              </section>
              <section className="panel">
                <div className="panel-heading">
                  <h2>{pick(lang, "Vos dépenses", "Your expenses")}</h2>
                  <strong>{money(totalExpenses)}</strong>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th>{pick(lang, "Catégorie", "Category")}</th>
                        <th>Date</th>
                        <th>{pick(lang, "Montant", "Amount")}</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map((e) => (
                        <tr key={e.id}>
                          <td>{e.description}</td>
                          <td>{e.category}</td>
                          <td>{formatDate(e.createdAt, lang)}</td>
                          <td>{money(e.amount)}</td>
                          <td>
                            <button
                              className="text-link danger-text"
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    pick(
                                      lang,
                                      "Supprimer cette dépense saisie par erreur ?",
                                      "Delete this mistakenly entered expense?",
                                    ),
                                  )
                                )
                                  void action(async () => {
                                    await api(`/api/expenses/${e.id}`, {
                                      method: "DELETE",
                                    });
                                    await load();
                                  });
                              }}
                            >
                              {pick(lang, "Supprimer", "Delete")}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!expenses.length && (
                    <p className="empty-state">
                      {pick(
                        lang,
                        "Aucune dépense enregistrée pour le moment.",
                        "No expenses recorded yet.",
                      )}
                    </p>
                  )}
                </div>
              </section>
            </>
          )}
          {tab === "subscription" && <SubscriptionPanel />}
          {tab === "privacy" && (
            <section className="panel">
              <h2>
                {pick(
                  lang,
                  "Vos données et votre confidentialité",
                  "Your data and privacy",
                )}
              </h2>
              <p>
                {pick(
                  lang,
                  "Retrouvez notre politique et téléchargez une copie de vos données.",
                  "Review our privacy policy and download a copy of your data.",
                )}
              </p>
              <div className="table-actions">
                <Link
                  className="button secondary"
                  href="/politique-de-confidentialite"
                >
                  {pick(lang, "Lire la politique", "Read privacy policy")}
                </Link>
                <a href="/api/export" className="button primary">
                  {pick(lang, "Exporter mes données", "Export my data")}
                </a>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
