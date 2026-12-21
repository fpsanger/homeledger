"use client";

import { MoreHorizontal } from "lucide-react";
import { useMoney } from "@/components/dashboard/useMoney";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { BillEntry, BillInstallmentItem } from "./BillView.types";
import { billCsvFileName, buildBillCsv, downloadCsv } from "./billCsv";

const MONTHS_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** "19 dez" from an ISO date. */
function shortDate(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split("-");
  return `${d} ${MONTHS_SHORT[Number(m) - 1]}`;
}

const CELL =
  "border-t border-border px-2 py-2.5 align-middle first:pl-4 last:pr-4 lg:px-[7px] lg:first:pl-5 lg:last:pr-5";
const DESKTOP_ONLY = "hidden lg:table-cell";

type Row = {
  key: string;
  dateIso: string;
  description: string;
  detail: string | null;
  category: string | null;
  amount: string;
  isRefund: boolean;
  busy: boolean;
  actions: { label: string; onClick: () => void; variant?: "destructive" }[];
};

function CategoryPill({ label }: { label: string | null }) {
  return (
    <span
      className={cn(
        "inline-block max-w-full truncate rounded-full bg-surface-2 px-2 py-0.5 text-xs",
        !label && "text-muted-foreground",
      )}
    >
      {label ?? "Sem categoria"}
    </span>
  );
}

function BillRow({ row }: { row: Row }) {
  const mobileMeta = [shortDate(row.dateIso), row.category, row.detail].filter(Boolean).join(" · ");
  return (
    <tr className={cn("text-sm transition-colors hover:bg-background", row.busy && "opacity-50")}>
      <td
        className={cn(CELL, DESKTOP_ONLY, "whitespace-nowrap text-muted-foreground tabular-nums")}
      >
        {shortDate(row.dateIso)}
      </td>
      <td className={cn(CELL, "max-w-0")}>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{row.description}</span>
          <span className="truncate text-xs text-muted-foreground tabular-nums lg:hidden">
            {mobileMeta}
          </span>
          {row.detail && (
            <span className="hidden truncate text-xs text-muted-foreground tabular-nums lg:block">
              {row.detail}
            </span>
          )}
        </span>
      </td>
      <td className={cn(CELL, DESKTOP_ONLY, "max-w-0")}>
        <CategoryPill label={row.category} />
      </td>
      <td
        className={cn(
          CELL,
          "whitespace-nowrap text-right font-semibold tabular-nums",
          row.isRefund && "text-income",
        )}
      >
        {row.amount}
      </td>
      <td className={cn(CELL, "w-9 text-right")}>
        <DropdownMenu
          align="right"
          items={row.actions}
          trigger={
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 text-muted-foreground"
              aria-label={`Ações de ${row.description}`}
              disabled={row.busy}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          }
        />
      </td>
    </tr>
  );
}

function installmentDetail(inst: BillInstallmentItem, person: string | null): string | null {
  const parts: string[] = [];
  if (inst.numberOfInstallments > 1)
    parts.push(`parcela ${inst.installmentNumber} de ${inst.numberOfInstallments}`);
  if (person) parts.push(person);
  return parts.length > 0 ? parts.join(" · ") : null;
}

/**
 * One card's bill when open: its actions (export, mark as paid, undo payment), every
 * installment and refund, and the total.
 */
export function CardInstallmentTable({
  entry,
  year,
  month,
  personMap,
  categoryMap,
  showPerson,
  onEdit,
  onDelete,
  deletingId,
  onDeleteRefund,
  deletingRefundId,
  paying,
  unpaying,
  onPay,
  onUnpay,
}: {
  entry: BillEntry;
  year: number;
  month: number;
  personMap: Map<string, string>;
  categoryMap: Map<string, string>;
  /** Show whose each entry is (when the screen is not filtered to one person). */
  showPerson: boolean;
  onEdit: (purchaseId: string) => void;
  onDelete: (purchaseId: string) => void;
  deletingId: string | null;
  onDeleteRefund: (refundId: string) => void;
  deletingRefundId: string | null;
  paying: boolean;
  unpaying: boolean;
  onPay: () => void;
  onUnpay: () => void;
}) {
  const { brl } = useMoney();
  const person = (id: string) => (showPerson ? (personMap.get(id) ?? null) : null);
  const category = (id: string | null) => (id ? (categoryMap.get(id) ?? null) : null);

  const rows: Row[] = [
    ...entry.installments.map((inst) => {
      const busy = deletingId === inst.creditCardPurchaseId;
      return {
        key: inst.id,
        dateIso: inst.purchaseDate,
        description: inst.purchaseDescription || "Sem descrição",
        detail: installmentDetail(inst, person(inst.personId)),
        category: category(inst.categoryId),
        amount: brl(inst.amount),
        isRefund: false,
        busy,
        actions: [
          { label: "Editar compra", onClick: () => onEdit(inst.creditCardPurchaseId) },
          {
            label: busy ? "Excluindo…" : "Excluir compra",
            onClick: () => onDelete(inst.creditCardPurchaseId),
            variant: "destructive" as const,
          },
        ],
      };
    }),
    ...entry.refunds.map((refund) => {
      const busy = deletingRefundId === refund.id;
      return {
        key: refund.id,
        dateIso: refund.refundDate,
        description: refund.description || "Estorno",
        detail: ["Estorno", person(refund.personId)].filter(Boolean).join(" · "),
        category: category(refund.categoryId),
        amount: `+ ${brl(refund.amount)}`,
        isRefund: true,
        busy,
        actions: [
          {
            label: busy ? "Excluindo…" : "Excluir estorno",
            onClick: () => onDeleteRefund(refund.id),
            variant: "destructive" as const,
          },
        ],
      };
    }),
  ];

  const hasUnpaid = entry.installments.some((i) => !i.isPaid);
  const hasPaid = entry.installments.some((i) => i.isPaid);

  function exportCsv() {
    downloadCsv(
      billCsvFileName(entry.card.name, year, month),
      buildBillCsv(entry, personMap, categoryMap),
    );
  }

  return (
    <div>
      <div className="flex items-center justify-end gap-2 px-4 pb-3 lg:px-5">
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-sm font-medium transition-colors hover:bg-muted"
        >
          Exportar
        </button>
        {hasUnpaid && (
          <button
            type="button"
            onClick={onPay}
            disabled={paying}
            className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {paying ? "Pagando…" : "Marcar como paga"}
          </button>
        )}
        {hasPaid && (
          <DropdownMenu
            align="right"
            items={[
              {
                label: unpaying ? "Desfazendo…" : "Desfazer pagamento",
                onClick: onUnpay,
                variant: "destructive",
              },
            ]}
            trigger={
              <button
                type="button"
                aria-label={`Mais ações de ${entry.card.name}`}
                disabled={unpaying}
                className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-card transition-colors hover:bg-muted disabled:opacity-60"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
            }
          />
        )}
      </div>
      <table
        aria-label={`Lançamentos de ${entry.card.name}`}
        className="w-full border-separate border-spacing-0 lg:table-fixed"
      >
        <thead className="hidden lg:table-header-group">
          <tr className="text-left text-xs font-medium text-muted-foreground">
            <th scope="col" className={cn(CELL, "w-[84px] py-1.5 font-medium")}>
              Data
            </th>
            <th scope="col" className={cn(CELL, "py-1.5 font-medium")}>
              Descrição
            </th>
            <th scope="col" className={cn(CELL, "w-[164px] py-1.5 font-medium")}>
              Categoria
            </th>
            <th scope="col" className={cn(CELL, "w-[134px] py-1.5 text-right font-medium")}>
              Valor
            </th>
            <th scope="col" className={cn(CELL, "w-[54px] py-1.5")}>
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <BillRow key={row.key} row={row} />
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-background">
            <td className={cn(CELL, DESKTOP_ONLY, "py-3")} />
            <th scope="row" className={cn(CELL, "py-3 text-left text-sm font-semibold")}>
              Total da fatura
            </th>
            <td className={cn(CELL, DESKTOP_ONLY, "py-3")} />
            <td
              className={cn(
                CELL,
                "whitespace-nowrap py-3 text-right text-base font-bold tabular-nums",
              )}
            >
              {brl(entry.total)}
            </td>
            <td className={cn(CELL, "py-3")} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
