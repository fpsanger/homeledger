import { PAYMENT_LABELS } from "@/components/monthly-view/transactionTableFilters";
import { MONTHS_SHORT } from "@/lib/months";
import type { Category, Installment, Transaction } from "./types";

/**
 * One line of the Transações list. Transactions and card installments are different records,
 * but the page shows them as one list, so both are normalized to this shape; `source` keeps the
 * original record for the row's actions.
 */
export type LedgerRow =
  | (LedgerRowBase & { kind: "transaction"; source: Transaction })
  | (LedgerRowBase & { kind: "installment"; source: Installment });

export type LedgerDetail =
  | { kind: "recurring" }
  | { kind: "installment"; number: number; of: number | null; total: number | null }
  | null;

type LedgerRowBase = {
  key: string;
  type: Transaction["type"];
  /** YYYY-MM-DD; for an installment, the purchase date. Null when unknown. */
  dateIso: string | null;
  description: string;
  detail: LedgerDetail;
  categoryId: string | null;
  /** Top-level category: the list shows and filters by it. */
  categoryParentId: string | null;
  categoryLabel: string | null;
  personId: string | null;
  payment: string;
  /** Always positive; the sign comes from `type`. */
  amount: number;
};

export type LedgerSortKey = "date" | "amount";
export type LedgerSortDir = "asc" | "desc";
export type LedgerTypeFilter = "" | Transaction["type"];

export type LedgerFilters = {
  search: string;
  type: LedgerTypeFilter;
  /** Parent category id. */
  categoryId: string;
  personId: string;
  /** Payment label, as shown in the list. */
  payment: string;
};

export const EMPTY_LEDGER_FILTERS: LedgerFilters = {
  search: "",
  type: "",
  categoryId: "",
  personId: "",
  payment: "",
};

type Card = { id: string; name: string };

function toIsoDay(date: Date | string | undefined): string | null {
  if (!date) return null;
  const iso = typeof date === "string" ? date : date.toISOString();
  return iso.slice(0, 10);
}

function parentOf(categories: Category[], id: string | null | undefined): Category | null {
  if (!id) return null;
  const cat = categories.find((c) => c.id === id);
  if (!cat) return null;
  return cat.parentId ? (categories.find((c) => c.id === cat.parentId) ?? cat) : cat;
}

function categoryFields(categories: Category[], id: string | null | undefined) {
  const parent = parentOf(categories, id);
  return {
    categoryId: id ?? null,
    categoryParentId: parent?.id ?? null,
    categoryLabel: parent?.name ?? null,
  };
}

function fromTransaction(t: Transaction, categories: Category[]): LedgerRow {
  return {
    kind: "transaction",
    source: t,
    key: `transaction:${t.id}`,
    type: t.type,
    dateIso: toIsoDay(t.date),
    description: t.description || "—",
    detail: t.isRecurring ? { kind: "recurring" } : null,
    ...categoryFields(categories, t.categoryId),
    personId: t.personId,
    payment: PAYMENT_LABELS[t.paymentMethod] ?? t.paymentMethod,
    amount: Math.abs(t.amount),
  };
}

function fromInstallment(i: Installment, categories: Category[], cards: Card[]): LedgerRow {
  const card = i.creditCardId ? cards.find((c) => c.id === i.creditCardId) : undefined;
  return {
    kind: "installment",
    source: i,
    key: `installment:${i.id}`,
    type: "EXPENSE",
    dateIso: toIsoDay(i.purchaseDate),
    description: i.purchaseDescription || "Sem descrição",
    detail: {
      kind: "installment",
      number: i.installmentNumber,
      of: i.numberOfInstallments ?? null,
      total: i.purchaseTotalAmount ?? null,
    },
    ...categoryFields(categories, i.categoryId),
    personId: i.personId ?? null,
    payment: card?.name ?? "Cartão",
    amount: Math.abs(i.amount),
  };
}

export function toLedgerRows(input: {
  transactions: Transaction[];
  installments: Installment[];
  categories: Category[];
  creditCards: Card[];
}): LedgerRow[] {
  const { transactions, installments, categories, creditCards } = input;
  return [
    ...transactions.map((t) => fromTransaction(t, categories)),
    ...installments.map((i) => fromInstallment(i, categories, creditCards)),
  ];
}

function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

const AMOUNT_QUERY = /^[\d.,]+$/;

function amountDigits(amount: number): string {
  return amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 }).replace(/\./g, "");
}

function matchesSearch(row: LedgerRow, search: string): boolean {
  const query = search.trim();
  if (!query) return true;
  if (AMOUNT_QUERY.test(query)) return amountDigits(row.amount).includes(query.replace(/\./g, ""));
  const q = fold(query);
  return fold(row.description).includes(q) || fold(row.categoryLabel ?? "").includes(q);
}

function matchesFilters(row: LedgerRow, filters: LedgerFilters): boolean {
  if (filters.type && row.type !== filters.type) return false;
  if (filters.personId && row.personId !== filters.personId) return false;
  if (filters.payment && row.payment !== filters.payment) return false;
  if (filters.categoryId && row.categoryParentId !== filters.categoryId) return false;
  return matchesSearch(row, filters.search);
}

export function filterLedgerRows(rows: LedgerRow[], filters: LedgerFilters): LedgerRow[] {
  return rows.filter((row) => matchesFilters(row, filters));
}

export function sortLedgerRows(
  rows: LedgerRow[],
  key: LedgerSortKey,
  dir: LedgerSortDir,
): LedgerRow[] {
  const sign = dir === "asc" ? 1 : -1;
  const value = (r: LedgerRow) => (key === "amount" ? r.amount : (r.dateIso ?? ""));
  return [...rows].sort((a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va === vb) return 0;
    return (va < vb ? -1 : 1) * sign;
  });
}

export function ledgerTotals(rows: LedgerRow[]) {
  let income = 0;
  let expenses = 0;
  for (const r of rows) {
    if (r.type === "INCOME") income += r.amount;
    else if (r.type === "EXPENSE") expenses += r.amount;
  }
  return { income, expenses, balance: income - expenses };
}

export function paymentOptions(rows: LedgerRow[]): string[] {
  return Array.from(new Set(rows.map((r) => r.payment)));
}

/** "19 dez": the list is always one month, so the year is noise. */
export function shortDate(iso: string | null): string {
  if (!iso) return "—";
  const [, m, d] = iso.split("-");
  return `${d} ${MONTHS_SHORT[Number(m) - 1]}`;
}

/** Second line under a row's description. `brl` formats money (and honors privacy). */
export function describeDetail(detail: LedgerDetail, brl: (n: number) => string): string | null {
  if (!detail) return null;
  if (detail.kind === "recurring") return "recorrente";
  const of = detail.of ? ` de ${detail.of}` : "";
  const total = detail.total !== null ? ` · total ${brl(detail.total)}` : "";
  return `parcela ${detail.number}${of}${total}`;
}
