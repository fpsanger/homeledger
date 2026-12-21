import {
  type BulkRow,
  cardIdOf,
  countPatch,
  createEmptyRow,
  duplicateRow,
  installmentPatch,
  isBlankRow,
  paymentPatch,
  totalPatch,
  validateBillingMonth,
  validateRow,
  withDefaults,
} from "@/components/transactions/bulk-add/types";

const DEFAULTS = { personId: "person-1", date: "2026-08-17", payment: "PIX" };
const CLOSURES = { "card-1": "FIXED", "card-2": "VARIABLE" } as const;

function validRow(patch: Partial<BulkRow> = {}): BulkRow {
  return { ...createEmptyRow(DEFAULTS), amount: "100,00", ...patch };
}

describe("createEmptyRow", () => {
  it("starts from the defaults as a single-installment expense", () => {
    const row = createEmptyRow({ ...DEFAULTS, payment: "card:card-1" });

    expect(row).toMatchObject({
      type: "expense",
      personId: "person-1",
      date: "2026-08-17",
      payment: "card:card-1",
      numberOfInstallments: "1",
      billingMonth: "",
      status: "pending",
    });
    expect(row.clientId).toBeTruthy();
  });
});

describe("cardIdOf", () => {
  it("reads the card from a card payment on an expense", () => {
    expect(cardIdOf(validRow({ payment: "card:card-1" }))).toBe("card-1");
  });

  it("is null for other payment methods and for incomes", () => {
    expect(cardIdOf(validRow({ payment: "PIX" }))).toBeNull();
    expect(cardIdOf(validRow({ type: "income", payment: "card:card-1" }))).toBeNull();
  });
});

describe("validateRow", () => {
  it.each([
    ["missing person", { personId: "" }, "Selecione a pessoa."],
    ["missing amount", { amount: "" }, "Informe um valor válido."],
    ["zero amount", { amount: "0" }, "Informe um valor válido."],
    ["missing date", { date: "" }, "Informe a data."],
  ])("rejects %s", (_name, patch, expected) => {
    expect(validateRow(validRow(patch), CLOSURES)).toBe(expected);
  });

  it("accepts a complete expense and a complete income", () => {
    expect(validateRow(validRow(), CLOSURES)).toBeNull();
    expect(validateRow(validRow({ type: "income" }), CLOSURES)).toBeNull();
  });

  it("lets a FIXED card compute its own bill", () => {
    expect(validateRow(validRow({ payment: "card:card-1" }), CLOSURES)).toBeNull();
  });

  it("asks for the bill on a VARIABLE card", () => {
    const row = validRow({ payment: "card:card-2" });
    expect(validateRow(row, CLOSURES)).toBe("Informe a fatura (mês).");
    expect(validateRow({ ...row, billingMonth: "2026-09" }, CLOSURES)).toBeNull();
  });

  it("ignores card fields on an income", () => {
    const row = validRow({ type: "income", payment: "card:card-2" });
    expect(validateRow(row, CLOSURES)).toBeNull();
  });
});

describe("validateBillingMonth", () => {
  it("rejects a malformed month", () => {
    expect(validateBillingMonth("2026-13", "FIXED")).toBe("Fatura inválida.");
  });
});

describe("isBlankRow", () => {
  it("is blank until an amount, description or category is entered", () => {
    const empty = createEmptyRow(DEFAULTS);
    expect(isBlankRow(empty)).toBe(true);
    expect(isBlankRow(validRow())).toBe(false);
    expect(isBlankRow({ ...empty, description: "Mercado" })).toBe(false);
    expect(isBlankRow({ ...empty, categoryId: "c1" })).toBe(false);
    expect(isBlankRow({ ...empty, installmentAmount: "10,00" })).toBe(false);
  });

  it("does not count a changed type, payment or date as input", () => {
    const row = { ...createEmptyRow(DEFAULTS), type: "income" as const, payment: "BOLETO" };
    expect(isBlankRow({ ...row, date: "2026-08-20" })).toBe(true);
  });
});

describe("paymentPatch", () => {
  it("drops installments and the bill when leaving a card", () => {
    const row = validRow({
      payment: "card:card-1",
      ...countPatch(validRow(), "3"),
      billingMonth: "2026-09",
    });

    expect(paymentPatch(row, "PIX")).toEqual({
      payment: "PIX",
      ...totalPatch({ ...row, numberOfInstallments: "1" }, row.amount),
      billingMonth: "",
    });
  });

  it("clears the bill when switching to another card", () => {
    const row = validRow({ payment: "card:card-1", billingMonth: "2026-09" });
    expect(paymentPatch(row, "card:card-2")).toEqual({ payment: "card:card-2", billingMonth: "" });
  });
});

describe("amount patches", () => {
  it("keeps the total and the installment amount in step", () => {
    const row = validRow({ amount: "", numberOfInstallments: "3" });
    expect(totalPatch(row, "90,00")).toMatchObject({ amount: "90,00", installmentAmount: "30,00" });
    expect(installmentPatch(row, "25,00")).toMatchObject({ amount: "75,00" });
    expect(countPatch(validRow({ amount: "100,00" }), "4")).toMatchObject({
      installmentAmount: "25,00",
      numberOfInstallments: "4",
    });
  });
});

describe("duplicateRow", () => {
  it("copies everything but the amount and the save status", () => {
    const row = validRow({
      type: "expense",
      payment: "card:card-2",
      categoryId: "c1",
      description: "Uber",
      numberOfInstallments: "2",
      billingMonth: "2026-09",
      status: "error",
      error: "x",
    });
    const copy = duplicateRow(row);

    expect(copy).toMatchObject({
      payment: "card:card-2",
      personId: "person-1",
      categoryId: "c1",
      description: "Uber",
      numberOfInstallments: "2",
      billingMonth: "2026-09",
      amount: "",
      installmentAmount: "",
      status: "pending",
    });
    expect(copy.error).toBeUndefined();
    expect(copy.clientId).not.toBe(row.clientId);
  });
});

describe("withDefaults", () => {
  it("applies new defaults to a blank row", () => {
    const row = createEmptyRow(DEFAULTS);
    expect(withDefaults(row, { personId: "person-2", payment: "card:card-1" })).toMatchObject({
      personId: "person-2",
      payment: "card:card-1",
    });
  });

  it("leaves a row with input alone", () => {
    const row = validRow();
    expect(withDefaults(row, { personId: "person-2" })).toBe(row);
  });
});
