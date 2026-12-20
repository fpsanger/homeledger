"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { PENDING_HREF } from "@/components/layout/PendingCountBadge";
import { cn } from "@/lib/utils";
import type { LedgerFilters, LedgerTypeFilter } from "../ledgerRows";
import { type ChipOption, FilterChip } from "./FilterChip";

const TYPE_OPTIONS: ChipOption[] = [
  { value: "EXPENSE", label: "Despesas" },
  { value: "INCOME", label: "Receitas" },
  { value: "INVESTMENT", label: "Investimentos" },
];

type SetFilter = <K extends keyof LedgerFilters>(key: K, value: LedgerFilters[K]) => void;

export function SearchField({
  value,
  onChange,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-2.5 text-muted-foreground focus-within:ring-2 focus-within:ring-ring lg:h-[34px] lg:rounded-lg",
        className,
      )}
    >
      <Search className="h-[15px] w-[15px] shrink-0" aria-hidden="true" />
      <input
        type="search"
        // biome-ignore lint/a11y/noAutofocus: opened on purpose by the search button on phones.
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Buscar descrição, valor ou categoria"
        aria-label="Buscar"
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
    </label>
  );
}

/** Desktop filter strip: month, search and one chip per filter. */
export function TransactionFiltersBar({
  monthNav,
  filters,
  setFilter,
  categoryOptions,
  personOptions,
  paymentOptions,
}: {
  monthNav: React.ReactNode;
  filters: LedgerFilters;
  setFilter: SetFilter;
  categoryOptions: ChipOption[];
  /** Empty when the page already shows one person (the person switcher), which hides the chip. */
  personOptions: ChipOption[];
  paymentOptions: ChipOption[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2.5">
      {monthNav}
      <SearchField
        value={filters.search}
        onChange={(v) => setFilter("search", v)}
        className="flex-[1_1_220px]"
      />
      <FilterChip
        label="Tipo"
        options={TYPE_OPTIONS}
        value={filters.type}
        onChange={(v) => setFilter("type", v as LedgerTypeFilter)}
      />
      <FilterChip
        label="Categoria"
        options={categoryOptions}
        value={filters.categoryId}
        onChange={(v) => setFilter("categoryId", v)}
      />
      <FilterChip
        label="Pessoa"
        options={personOptions}
        value={filters.personId}
        onChange={(v) => setFilter("personId", v)}
      />
      <FilterChip
        label="Pagamento"
        options={paymentOptions}
        value={filters.payment}
        onChange={(v) => setFilter("payment", v)}
      />
    </div>
  );
}

const MOBILE_TYPES: { value: LedgerTypeFilter; label: string }[] = [
  { value: "", label: "Todas" },
  { value: "EXPENSE", label: "Despesas" },
  { value: "INCOME", label: "Receitas" },
];

const chipClass =
  "inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-xl border px-3 text-sm transition-colors";

/** Phone filter strip: quick type chips, plus a shortcut to purchases waiting for review. */
export function MobileTypeChips({
  type,
  onChange,
  pendingCount,
}: {
  type: LedgerTypeFilter;
  onChange: (type: LedgerTypeFilter) => void;
  pendingCount: number;
}) {
  return (
    <div className="-mx-[18px] flex gap-2 overflow-x-auto px-[18px] [scrollbar-width:none]">
      {MOBILE_TYPES.map((t) => {
        const active = t.value === type;
        return (
          <button
            key={t.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(t.value)}
            className={cn(
              chipClass,
              active
                ? "border-primary bg-accent font-semibold text-accent-foreground"
                : "border-border bg-card",
            )}
          >
            {t.label}
          </button>
        );
      })}
      {pendingCount > 0 && (
        <Link href={PENDING_HREF} className={cn(chipClass, "gap-1.5 border-border bg-card")}>
          A revisar
          <span className="rounded-full bg-warning-bg px-1.5 text-xs font-semibold tabular-nums text-warning">
            {pendingCount}
          </span>
        </Link>
      )}
    </div>
  );
}
