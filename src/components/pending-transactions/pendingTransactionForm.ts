export type ReviewCard = { id: string; name: string };

export type PendingItem = {
  id: string;
  amount: number;
  occurredOn: string;
  merchant: string;
  cardName: string;
  creditCardId: string | null;
  suggestedCategoryId: string | null;
};

export type ConfirmBody = {
  categoryId: string | null;
  creditCardId: string | null;
  billingMonth?: string;
  paymentMethod?: string;
};

const CARD_PREFIX = "card:";
const DEFAULT_PAYMENT_METHOD = "DEBIT_CARD";

/** Payment choices that are not a registered credit card. */
export const NON_CREDIT_OPTIONS = [
  { value: "DEBIT_CARD", label: "Débito" },
  { value: "PIX", label: "Pix" },
  { value: "CASH", label: "Dinheiro" },
] as const;

export function cardChoice(cardId: string): string {
  return `${CARD_PREFIX}${cardId}`;
}

function cardIdOf(choice: string): string | null {
  return choice.startsWith(CARD_PREFIX) ? choice.slice(CARD_PREFIX.length) : null;
}

export function initialPaymentChoice(item: PendingItem): string {
  return item.creditCardId ? cardChoice(item.creditCardId) : DEFAULT_PAYMENT_METHOD;
}

/** A card purchase always needs its bill picked; other payments have none. */
export function requiresBillingMonth(choice: string): boolean {
  return cardIdOf(choice) !== null;
}

export function canConfirm(choice: string, billingMonth: string): boolean {
  return !requiresBillingMonth(choice) || billingMonth !== "";
}

export function buildConfirmBody(input: {
  choice: string;
  categoryId: string;
  billingMonth: string;
}): ConfirmBody {
  const categoryId = input.categoryId || null;
  const cardId = cardIdOf(input.choice);
  if (cardId === null) {
    return { categoryId, creditCardId: null, paymentMethod: input.choice };
  }
  return { categoryId, creditCardId: cardId, billingMonth: input.billingMonth };
}
