import type { BillInstallmentItem } from "./BillView.types";

export function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function isCardFullyPaid(installments: Pick<BillInstallmentItem, "isPaid">[]): boolean {
  return installments.length > 0 && installments.every((i) => i.isPaid);
}
