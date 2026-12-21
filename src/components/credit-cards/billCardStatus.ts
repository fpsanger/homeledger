import { isCardFullyPaid } from "./BillView.helpers";
import type { BillCardRules } from "./BillView.types";

export type { BillCardRules };

export type BillStatus = "open" | "closed" | "paid";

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

const DAY_MS = 24 * 60 * 60 * 1000;

/** Local date for `day` of the month, clamped to the month's last day (31 → 28 in February). */
function clampedDate(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month, 0).getDate();
  return new Date(year, month - 1, Math.min(day, lastDay));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * When the bill of `month` (its due month, as installments store it) closes and is due.
 * The closing date is known only for FIXED cards: on the closure day of the bill month, or of
 * the month before when the card closes in the previous month. Cards that close in the month
 * after the purchase have no closing date shown, since it would fall after the due date.
 */
export function billDates(
  card: BillCardRules,
  year: number,
  month: number,
): { due: Date; closing: Date | null } {
  const due = clampedDate(year, month, card.dueDayOfMonth);
  if (card.closureType !== "FIXED" || card.fixedClosureDay == null || card.closureNextMonth) {
    return { due, closing: null };
  }
  if (!card.fixedClosurePreviousMonth) {
    return { due, closing: clampedDate(year, month, card.fixedClosureDay) };
  }
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  return { due, closing: clampedDate(prevYear, prevMonth, card.fixedClosureDay) };
}

/**
 * Paid when every installment is paid; closed from the closing day on (purchases made that day
 * already go to the next bill); open otherwise.
 */
export function billStatus(
  card: BillCardRules,
  year: number,
  month: number,
  installments: { isPaid: boolean }[],
  today: Date,
): BillStatus {
  if (isCardFullyPaid(installments)) return "paid";
  const { closing } = billDates(card, year, month);
  if (closing && startOfDay(today) >= closing) return "closed";
  return "open";
}

function shortDay(date: Date): string {
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS_SHORT[date.getMonth()]}`;
}

function inDays(days: number): string {
  return days === 1 ? "amanhã" : `em ${days} dias`;
}

/** Second line of a card's header: "fecha 28 dez (em 9 dias) · vence 05 jan". */
export function billDatesLine(card: BillCardRules, year: number, month: number, today: Date) {
  const { due, closing } = billDates(card, year, month);
  const dueText = `vence ${shortDay(due)}`;
  if (!closing) return dueText;
  const days = Math.round((closing.getTime() - startOfDay(today).getTime()) / DAY_MS);
  const closingText =
    days > 0 ? `fecha ${shortDay(closing)} (${inDays(days)})` : `fechou ${shortDay(closing)}`;
  return `${closingText} · ${dueText}`;
}
