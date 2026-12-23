export type ClosureType = "FIXED" | "VARIABLE";

export const DEFAULT_CARD_COLOR = "#0b6544";

export interface CreditCardRecord {
  id: string;
  name: string;
  closureType: ClosureType;
  fixedClosureDay: number | null;
  fixedClosurePreviousMonth: boolean;
  dueDayOfMonth: number;
  closureNextMonth: boolean;
  /** Color of the card face on the Cartões screen, `#rrggbb`. */
  color: string;
  loyaltyProgramId: string | null;
  /** Loyalty points earned per US$ spent, when the card earns points. */
  pointsPerDollar: number | null;
  createdAt: Date;
}

type CreateCreditCardInput = {
  id: string;
  name: string;
  closureType: ClosureType;
  fixedClosureDay: number | null;
  fixedClosurePreviousMonth: boolean;
  dueDayOfMonth: number;
  closureNextMonth: boolean;
  color?: string;
  loyaltyProgramId?: string | null;
  pointsPerDollar?: number | null;
};

function validateClosureFields(closureType: ClosureType, fixedClosureDay: number | null): void {
  if (closureType === "FIXED") {
    if (fixedClosureDay == null) throw new Error("fixedClosureDay is required for FIXED cards");
    if (fixedClosureDay < 1 || fixedClosureDay > 31)
      throw new Error("fixedClosureDay must be between 1 and 31");
  } else {
    if (fixedClosureDay !== null && fixedClosureDay !== undefined)
      throw new Error("fixedClosureDay must be null for VARIABLE cards");
  }
}

function normalizeColor(color: string | undefined): string {
  if (color === undefined) return DEFAULT_CARD_COLOR;
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new Error("color must be a hex color like #0b6544");
  return color.toLowerCase();
}

function validateLoyalty(loyaltyProgramId: string | null, pointsPerDollar: number | null): void {
  if (pointsPerDollar === null) return;
  if (!loyaltyProgramId) throw new Error("pointsPerDollar requires a loyalty program");
  if (!(pointsPerDollar > 0)) throw new Error("pointsPerDollar must be greater than 0");
}

export function createCreditCard(input: CreateCreditCardInput): CreditCardRecord {
  const name = input.name.trim();
  if (!name) throw new Error("Name is required");

  if (input.dueDayOfMonth < 1 || input.dueDayOfMonth > 31)
    throw new Error("dueDayOfMonth must be between 1 and 31");

  validateClosureFields(input.closureType, input.fixedClosureDay);
  const color = normalizeColor(input.color);
  const loyaltyProgramId = input.loyaltyProgramId || null;
  const pointsPerDollar = input.pointsPerDollar ?? null;
  validateLoyalty(loyaltyProgramId, pointsPerDollar);

  return {
    id: input.id,
    name,
    closureType: input.closureType,
    fixedClosureDay: input.fixedClosureDay ?? null,
    fixedClosurePreviousMonth: input.fixedClosurePreviousMonth,
    dueDayOfMonth: input.dueDayOfMonth,
    closureNextMonth: input.closureNextMonth,
    color,
    loyaltyProgramId,
    pointsPerDollar,
    createdAt: new Date(),
  };
}
