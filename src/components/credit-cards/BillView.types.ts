import type { ClosureType } from "@/domain/entities/CreditCard";

/** The card fields that decide when one of its bills closes and is due. */
export type BillCardRules = {
  closureType: ClosureType;
  fixedClosureDay: number | null;
  fixedClosurePreviousMonth: boolean;
  closureNextMonth: boolean;
  dueDayOfMonth: number;
};

export type BillInstallmentItem = {
  id: string;
  creditCardPurchaseId: string;
  installmentNumber: number;
  amount: number;
  dueYear: number;
  dueMonth: number;
  isPaid: boolean;
  purchaseDescription: string;
  personId: string;
  categoryId: string | null;
  numberOfInstallments: number;
  purchaseDate: string;
};

export type Person = { id: string; name: string };
export type Category = { id: string; name: string; parentId: string | null };
export type CreditCardFull = {
  id: string;
  name: string;
  closureType: "FIXED" | "VARIABLE";
  fixedClosureDay: number | null;
  fixedClosurePreviousMonth: boolean;
  closureNextMonth: boolean;
};

export type PurchaseRecord = {
  id: string;
  personId: string;
  creditCardId: string | null;
  description: string;
  totalAmount: number;
  numberOfInstallments: number;
  purchaseDate: string;
  categoryId: string | null;
  /** "YYYY-MM" fatura of installment 1. */
  billingMonth?: string;
};

export type RefundItem = {
  id: string;
  creditCardId: string;
  personId: string;
  description: string;
  amount: number;
  refundDate: string;
  categoryId: string | null;
};

export type BillEntry = {
  card: { id: string; name: string } & BillCardRules;
  dueDayOfMonth: number;
  installments: BillInstallmentItem[];
  refunds: RefundItem[];
  total: number;
};
