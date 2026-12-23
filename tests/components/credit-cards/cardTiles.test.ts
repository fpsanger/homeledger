import {
  closingLabel,
  dueLabel,
  loyaltyLabel,
  summarizeBills,
} from "@/components/credit-cards/cardTiles";

const fixed = {
  closureType: "FIXED" as const,
  fixedClosureDay: 8,
  fixedClosurePreviousMonth: false,
  closureNextMonth: false,
  dueDayOfMonth: 5,
};

describe("closingLabel", () => {
  it("names the closing day of a fixed card, zero-padded", () => {
    expect(closingLabel(fixed)).toBe("dia 08");
  });

  it("says when a fixed card closes in the month before or after", () => {
    expect(closingLabel({ ...fixed, fixedClosurePreviousMonth: true })).toBe(
      "dia 08 do mês anterior",
    );
    expect(closingLabel({ ...fixed, closureNextMonth: true })).toBe("dia 08 do mês seguinte");
  });

  it("says the bill is picked per purchase for variable cards", () => {
    expect(closingLabel({ ...fixed, closureType: "VARIABLE", fixedClosureDay: null })).toBe(
      "escolhida na compra",
    );
  });
});

describe("dueLabel", () => {
  it("names the due day, zero-padded", () => {
    expect(dueLabel(fixed)).toBe("dia 05");
    expect(dueLabel({ ...fixed, dueDayOfMonth: 20 })).toBe("dia 20");
  });
});

describe("loyaltyLabel", () => {
  it("joins the program and points per dollar", () => {
    expect(loyaltyLabel("Smiles", 1)).toBe("Smiles · 1,0 pt por US$");
    expect(loyaltyLabel("LATAM Pass", 2.2)).toBe("LATAM Pass · 2,2 pts por US$");
    expect(loyaltyLabel("Livelo", 1.25)).toBe("Livelo · 1,25 pt por US$");
  });

  it("shows only the program when the rate is unknown", () => {
    expect(loyaltyLabel("Smiles", null)).toBe("Smiles");
  });
});

describe("summarizeBills", () => {
  const entry = (
    id: string,
    total: number,
    installments: { amount: number; isPaid: boolean }[],
    refunds: { amount: number }[] = [],
  ) => ({ card: { id }, total, installments, refunds });

  it("keeps each card's total and what is still open", () => {
    const { byCard } = summarizeBills([
      entry("a", 150, [
        { amount: 100, isPaid: true },
        { amount: 50, isPaid: false },
      ]),
    ]);
    expect(byCard.get("a")).toEqual({ total: 150, remaining: 50 });
  });

  it("adds up what is open across cards", () => {
    const { openTotal } = summarizeBills([
      entry("a", 100, [{ amount: 100, isPaid: false }], [{ amount: 20 }]),
      entry("b", 40, [{ amount: 40, isPaid: false }]),
      entry("c", 70, [{ amount: 70, isPaid: true }]),
    ]);
    expect(openTotal).toBe(120);
  });

  it("is empty with no bills", () => {
    const { byCard, openTotal } = summarizeBills([]);
    expect(byCard.size).toBe(0);
    expect(openTotal).toBe(0);
  });
});
