"use client";

import { ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useMoney } from "@/components/dashboard/useMoney";
import { MonthNav } from "@/components/monthly-view/MonthNav";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { MONTHS_LONG } from "@/lib/months";
import { countLabel } from "./LedgerList";

type Totals = { income: number; expenses: number; balance: number };

/** Page title; on desktop also the month's numbers and the entry actions. */
export function TransactionsHeader({
  year,
  month,
  count,
  totals,
  onNew,
  onNewRecurring,
  onToggleSearch,
}: {
  year: number;
  month: number;
  count: number;
  totals: Totals;
  onNew: () => void;
  onNewRecurring: () => void;
  onToggleSearch: () => void;
}) {
  const { signed } = useMoney();
  return (
    <header className="flex flex-wrap items-center gap-2.5 lg:gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h1 className="text-[22px] font-semibold tracking-tight lg:text-2xl">Transações</h1>
        <span className="hidden text-[13px] text-muted-foreground tabular-nums lg:block">
          {MONTHS_LONG[month - 1]} {year} · {countLabel(count, count)} ·{" "}
          {signed(totals.expenses, "expense")} · {signed(totals.income, "income")}
        </span>
      </div>
      <button
        type="button"
        onClick={onToggleSearch}
        aria-label="Buscar"
        className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-card lg:hidden"
      >
        <Search className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>
      <div className="hidden items-center gap-2 lg:flex">
        <Link
          href="/transactions/bulk-add"
          className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-sm font-medium transition-colors hover:bg-muted"
        >
          Lançar vários
        </Link>
        <div className="flex">
          <button
            type="button"
            onClick={onNew}
            className="inline-flex h-9 items-center rounded-l-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            + Nova transação
          </button>
          <DropdownMenu
            align="right"
            items={[{ label: "Recorrente", onClick: onNewRecurring }]}
            trigger={
              <button
                type="button"
                aria-label="Mais tipos de lançamento"
                className="inline-flex h-9 items-center rounded-r-lg border-l border-primary-foreground/25 bg-primary px-2 text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
            }
          />
        </div>
      </div>
    </header>
  );
}

/** Phones: big month switcher with the entry count, then income, expenses and balance. */
export function MobileMonthSummary({
  year,
  month,
  count,
  totals,
}: {
  year: number;
  month: number;
  count: number;
  totals: Totals;
}) {
  const { signed } = useMoney();
  // Three amounts share a phone's width: the column labels already say it is money.
  const bare = (text: string) => text.replace(/R\$\s/, "");
  const cell = "flex min-w-0 flex-1 flex-col gap-0.5";
  const value = "truncate text-[15px] font-semibold tabular-nums";
  return (
    <div className="flex flex-col gap-3.5 lg:hidden">
      <MonthNav
        year={year}
        month={month}
        basePath="/transactions"
        subtitle={countLabel(count, count)}
        labelClassName="flex-1 select-none text-center text-[17px] font-semibold leading-tight"
      />
      <section
        aria-label="Resumo do mês"
        className="flex rounded-2xl border border-border bg-card px-4 py-3.5"
      >
        <div className={cell}>
          <span className="text-xs text-muted-foreground">Receitas</span>
          <span className={`${value} text-income`}>{bare(signed(totals.income, "income"))}</span>
        </div>
        <div className={`${cell} border-l border-border pl-3`}>
          <span className="text-xs text-muted-foreground">Despesas</span>
          <span className={value}>{bare(signed(totals.expenses, "expense"))}</span>
        </div>
        <div className={`${cell} border-l border-border pl-3`}>
          <span className="text-xs text-muted-foreground">Saldo</span>
          <span className={value}>{bare(signed(totals.balance, "balance"))}</span>
        </div>
      </section>
    </div>
  );
}
