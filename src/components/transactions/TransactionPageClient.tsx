"use client";

import { useEffect, useMemo, useState } from "react";
import { MonthNav } from "@/components/monthly-view/MonthNav";
import { Sheet } from "@/components/ui/sheet";
import { usePendingCount } from "@/hooks/usePendingCount";
import { EditRecurringDialog } from "./EditRecurringDialog";
import type { ChipOption } from "./ledger/FilterChip";
import { LedgerList } from "./ledger/LedgerList";
import {
  MobileTypeChips,
  SearchField,
  TransactionFiltersBar,
} from "./ledger/TransactionFiltersBar";
import { MobileMonthSummary, TransactionsHeader } from "./ledger/TransactionsHeader";
import { type LedgerRow, ledgerTotals, paymentOptions, toLedgerRows } from "./ledgerRows";
import { NewTransactionSheet } from "./NewTransactionSheet";
import { RecurringTransactionForm } from "./RecurringTransactionForm";
import {
  EditInstallmentDialog,
  EditPurchaseDialog,
  EditTransactionDialog,
} from "./TransactionEditDialogs";
import type { Category, CreditCard, Installment, Person, Transaction } from "./types";
import { useLedgerActions } from "./useLedgerActions";
import { useLedgerList } from "./useLedgerList";

type Props = {
  year: number;
  month: number;
  people: Person[];
  currentPersonId?: string;
  categories: Category[];
  creditCards: CreditCard[];
  transactions: Transaction[];
  installments: Installment[];
  openNewTransaction?: boolean;
};

type Editing =
  | { kind: "transaction"; t: Transaction }
  | { kind: "recurring"; t: Transaction }
  | { kind: "installment"; i: Installment }
  | { kind: "purchase"; i: Installment }
  | null;

function categoryOptions(rows: LedgerRow[]): ChipOption[] {
  const seen = new Map<string, string>();
  for (const r of rows) {
    if (r.categoryParentId && r.categoryLabel) seen.set(r.categoryParentId, r.categoryLabel);
  }
  return Array.from(seen).map(([value, label]) => ({ value, label }));
}

/** People to filter by: only in the household view, and only those with rows this month. */
function personOptions(rows: LedgerRow[], people: Person[], currentPersonId: string) {
  if (currentPersonId) return [];
  const present = new Set(rows.map((r) => r.personId));
  return people.filter((p) => present.has(p.id)).map((p) => ({ value: p.id, label: p.name }));
}

export function TransactionPageClient(props: Props) {
  const { year, month, people, currentPersonId = "", categories, creditCards } = props;
  const [newOpen, setNewOpen] = useState(props.openNewTransaction ?? false);
  // Reopen when "+" is tapped while already on this page (no remount).
  useEffect(() => {
    if (props.openNewTransaction) setNewOpen(true);
  }, [props.openNewTransaction]);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const [editing, setEditing] = useState<Editing>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const pendingCount = usePendingCount("transactions");

  const rows = useMemo(
    () =>
      toLedgerRows({
        transactions: props.transactions,
        installments: props.installments,
        categories,
        creditCards,
      }),
    [props.transactions, props.installments, categories, creditCards],
  );
  const totals = ledgerTotals(rows);
  const list = useLedgerList(rows);
  const { actionsFor, busyKey } = useLedgerActions({
    onEdit: (t) => setEditing({ kind: "transaction", t }),
    onEditRecurring: (t) => setEditing({ kind: "recurring", t }),
    onEditInstallment: (i) => setEditing({ kind: "installment", i }),
    onEditPurchase: (i) => setEditing({ kind: "purchase", i }),
  });
  const byPersonId = new Map(people.map((p) => [p.id, p.name]));
  const shared = { people, categories, creditCards };

  return (
    <div className="flex flex-col gap-3.5 lg:gap-5">
      <TransactionsHeader
        year={year}
        month={month}
        count={rows.length}
        totals={totals}
        onNew={() => setNewOpen(true)}
        onNewRecurring={() => setRecurringOpen(true)}
        onToggleSearch={() => setSearchOpen((o) => !o)}
      />
      <MobileMonthSummary year={year} month={month} count={rows.length} totals={totals} />

      <ListFilters
        list={list}
        rows={rows}
        year={year}
        month={month}
        people={people}
        currentPersonId={currentPersonId}
        searchOpen={searchOpen}
        pendingCount={pendingCount}
      />

      <LedgerList
        {...list}
        rows={list.pageRows}
        onSort={list.pickSort}
        totalCount={rows.length}
        onClearFilters={list.clearFilters}
        personName={(id) => (id ? (byPersonId.get(id) ?? "—") : "—")}
        actionsFor={actionsFor}
        busyKey={busyKey}
      />
      <p className="text-xs text-muted-foreground">
        Compras feitas no mês. Para o que vence em cada fatura, veja Faturas.
      </p>

      <TransactionSheets
        newOpen={newOpen}
        onCloseNew={() => setNewOpen(false)}
        recurringOpen={recurringOpen}
        onCloseRecurring={() => setRecurringOpen(false)}
        editing={editing}
        onCloseEditing={() => setEditing(null)}
        currentPersonId={currentPersonId}
        {...shared}
      />
    </div>
  );
}

function TransactionSheets({
  newOpen,
  onCloseNew,
  recurringOpen,
  onCloseRecurring,
  editing,
  onCloseEditing,
  currentPersonId,
  ...shared
}: {
  newOpen: boolean;
  onCloseNew: () => void;
  recurringOpen: boolean;
  onCloseRecurring: () => void;
  editing: Editing;
  onCloseEditing: () => void;
  currentPersonId: string;
  people: Person[];
  categories: Category[];
  creditCards: CreditCard[];
}) {
  const { people, categories, creditCards } = shared;
  return (
    <>
      <NewTransactionSheet
        open={newOpen}
        onClose={onCloseNew}
        defaultPersonId={currentPersonId}
        {...shared}
      />
      <Sheet open={recurringOpen} onClose={onCloseRecurring} title="Nova transação recorrente">
        <RecurringTransactionForm
          people={people}
          categories={categories}
          defaultPersonId={currentPersonId}
          onSuccess={onCloseRecurring}
        />
      </Sheet>
      <EditTransactionDialog
        transaction={editing?.kind === "transaction" ? editing.t : null}
        onClose={onCloseEditing}
        {...shared}
      />
      <EditRecurringDialog
        transaction={editing?.kind === "recurring" ? editing.t : null}
        people={people}
        categories={categories}
        onClose={onCloseEditing}
      />
      <EditInstallmentDialog
        installment={editing?.kind === "installment" ? editing.i : null}
        people={people}
        creditCards={creditCards}
        onClose={onCloseEditing}
      />
      <EditPurchaseDialog
        purchase={editing?.kind === "purchase" ? editing.i : null}
        onClose={onCloseEditing}
        {...shared}
      />
    </>
  );
}

function ListFilters({
  list,
  rows,
  year,
  month,
  people,
  currentPersonId,
  searchOpen,
  pendingCount,
}: {
  list: ReturnType<typeof useLedgerList>;
  rows: LedgerRow[];
  year: number;
  month: number;
  people: Person[];
  currentPersonId: string;
  searchOpen: boolean;
  pendingCount: number;
}) {
  return (
    <>
      <div className="flex flex-col gap-3.5 lg:hidden">
        {(searchOpen || list.filters.search) && (
          <SearchField
            autoFocus
            value={list.filters.search}
            onChange={(v) => list.setFilter("search", v)}
          />
        )}
        <MobileTypeChips
          type={list.filters.type}
          onChange={(t) => list.setFilter("type", t)}
          pendingCount={pendingCount}
        />
      </div>
      <div className="hidden lg:block">
        <TransactionFiltersBar
          monthNav={
            <MonthNav
              year={year}
              month={month}
              basePath="/transactions"
              labelClassName="min-w-32 select-none px-1.5 text-center text-sm font-medium"
            />
          }
          filters={list.filters}
          setFilter={list.setFilter}
          categoryOptions={categoryOptions(rows)}
          personOptions={personOptions(rows, people, currentPersonId)}
          paymentOptions={paymentOptions(rows).map((p) => ({ value: p, label: p }))}
        />
      </div>
    </>
  );
}
