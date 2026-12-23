import { createCreditCard } from "../../../src/domain/entities/CreditCard";

const baseFixed = {
  id: "card-1",
  name: "Nubank",
  closureType: "FIXED" as const,
  fixedClosureDay: 25,
  dueDayOfMonth: 10,
  closureNextMonth: false,
  fixedClosurePreviousMonth: false,
};

const baseVariable = {
  id: "card-2",
  name: "Itaú",
  closureType: "VARIABLE" as const,
  fixedClosureDay: null,
  dueDayOfMonth: 5,
  closureNextMonth: false,
  fixedClosurePreviousMonth: false,
};

describe("createCreditCard", () => {
  it("creates a FIXED card with all fields", () => {
    const card = createCreditCard(baseFixed);
    expect(card.id).toBe("card-1");
    expect(card.name).toBe("Nubank");
    expect(card.closureType).toBe("FIXED");
    expect(card.fixedClosureDay).toBe(25);
    expect(card.dueDayOfMonth).toBe(10);
  });

  it("creates a VARIABLE card with null fixedClosureDay", () => {
    const card = createCreditCard(baseVariable);
    expect(card.closureType).toBe("VARIABLE");
    expect(card.fixedClosureDay).toBeNull();
  });

  it("throws when name is empty", () => {
    expect(() => createCreditCard({ ...baseFixed, name: "" })).toThrow("Name is required");
  });

  it("throws when name is only whitespace", () => {
    expect(() => createCreditCard({ ...baseFixed, name: "   " })).toThrow("Name is required");
  });

  it("throws when FIXED card has no fixedClosureDay", () => {
    expect(() => createCreditCard({ ...baseFixed, fixedClosureDay: null })).toThrow(
      "fixedClosureDay is required for FIXED cards",
    );
  });

  it("throws when VARIABLE card has fixedClosureDay set", () => {
    expect(() => createCreditCard({ ...baseVariable, fixedClosureDay: 15 })).toThrow(
      "fixedClosureDay must be null for VARIABLE cards",
    );
  });

  it("throws when fixedClosureDay is below 1", () => {
    expect(() => createCreditCard({ ...baseFixed, fixedClosureDay: 0 })).toThrow(
      "fixedClosureDay must be between 1 and 31",
    );
  });

  it("throws when fixedClosureDay is above 31", () => {
    expect(() => createCreditCard({ ...baseFixed, fixedClosureDay: 32 })).toThrow(
      "fixedClosureDay must be between 1 and 31",
    );
  });

  it("throws when dueDayOfMonth is below 1", () => {
    expect(() => createCreditCard({ ...baseFixed, dueDayOfMonth: 0 })).toThrow(
      "dueDayOfMonth must be between 1 and 31",
    );
  });

  it("throws when dueDayOfMonth is above 31", () => {
    expect(() => createCreditCard({ ...baseFixed, dueDayOfMonth: 32 })).toThrow(
      "dueDayOfMonth must be between 1 and 31",
    );
  });

  it("creates FIXED card with fixedClosurePreviousMonth true", () => {
    const card = createCreditCard({ ...baseFixed, fixedClosurePreviousMonth: true });
    expect(card.fixedClosurePreviousMonth).toBe(true);
  });

  it("creates FIXED card with fixedClosurePreviousMonth false by default", () => {
    const card = createCreditCard(baseFixed);
    expect(card.fixedClosurePreviousMonth).toBe(false);
  });

  it("defaults the color to Ledger Green and leaves the loyalty fields empty", () => {
    const card = createCreditCard(baseFixed);
    expect(card.color).toBe("#0b6544");
    expect(card.loyaltyProgramId).toBeNull();
    expect(card.pointsPerDollar).toBeNull();
  });

  it("keeps a valid hex color, lowercased", () => {
    const card = createCreditCard({ ...baseFixed, color: "#6B2FA8" });
    expect(card.color).toBe("#6b2fa8");
  });

  it("throws when the color is not a #rrggbb hex", () => {
    expect(() => createCreditCard({ ...baseFixed, color: "purple" })).toThrow(
      "color must be a hex color like #0b6544",
    );
  });

  it("keeps the loyalty program and points per dollar", () => {
    const card = createCreditCard({
      ...baseFixed,
      loyaltyProgramId: "prog-1",
      pointsPerDollar: 2.2,
    });
    expect(card.loyaltyProgramId).toBe("prog-1");
    expect(card.pointsPerDollar).toBe(2.2);
  });

  it("allows a loyalty program without points per dollar", () => {
    const card = createCreditCard({ ...baseFixed, loyaltyProgramId: "prog-1" });
    expect(card.pointsPerDollar).toBeNull();
  });

  it("throws when points per dollar is set without a loyalty program", () => {
    expect(() => createCreditCard({ ...baseFixed, pointsPerDollar: 1 })).toThrow(
      "pointsPerDollar requires a loyalty program",
    );
  });

  it("throws when points per dollar is not positive", () => {
    expect(() =>
      createCreditCard({ ...baseFixed, loyaltyProgramId: "prog-1", pointsPerDollar: 0 }),
    ).toThrow("pointsPerDollar must be greater than 0");
  });
});
