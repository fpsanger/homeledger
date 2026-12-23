import { remainingAmount } from "./BillView.helpers";
import type { BillCardRules } from "./BillView.types";

function day(value: number): string {
  return `dia ${String(value).padStart(2, "0")}`;
}

/** When a card's bill closes, as the Cartões tile shows it. */
export function closingLabel(card: BillCardRules): string {
  if (card.closureType !== "FIXED" || card.fixedClosureDay == null) return "escolhida na compra";
  const base = day(card.fixedClosureDay);
  if (card.fixedClosurePreviousMonth) return `${base} do mês anterior`;
  if (card.closureNextMonth) return `${base} do mês seguinte`;
  return base;
}

export function dueLabel(card: Pick<BillCardRules, "dueDayOfMonth">): string {
  return day(card.dueDayOfMonth);
}

/** "Smiles · 1,0 pt por US$"; just the program name when the rate is unknown. */
export function loyaltyLabel(programName: string, pointsPerDollar: number | null): string {
  if (pointsPerDollar == null) return programName;
  const rate = pointsPerDollar.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  });
  return `${programName} · ${rate} ${pointsPerDollar >= 2 ? "pts" : "pt"} por US$`;
}

type BillLike = {
  card: { id: string };
  total: number;
  installments: { amount: number; isPaid: boolean }[];
  refunds: { amount: number }[];
};

export type BillSummary = {
  byCard: Map<string, { total: number; remaining: number }>;
  openTotal: number;
};

/** Each card's bill total and open amount for one month, and the open amount of all cards. */
export function summarizeBills(bill: BillLike[]): BillSummary {
  const byCard = new Map<string, { total: number; remaining: number }>();
  let openTotal = 0;
  for (const entry of bill) {
    const remaining = remainingAmount(entry.installments, entry.refunds);
    byCard.set(entry.card.id, { total: entry.total, remaining });
    openTotal += remaining;
  }
  return { byCard, openTotal: Math.round(openTotal * 100) / 100 };
}
