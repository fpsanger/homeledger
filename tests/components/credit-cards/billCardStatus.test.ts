import {
  type BillCardRules,
  billDates,
  billDatesLine,
  billStatus,
} from "@/components/credit-cards/billCardStatus";

const fixed = (overrides: Partial<BillCardRules> = {}): BillCardRules => ({
  closureType: "FIXED",
  fixedClosureDay: 28,
  fixedClosurePreviousMonth: false,
  closureNextMonth: false,
  dueDayOfMonth: 5,
  ...overrides,
});

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

describe("billDates", () => {
  it("is due on the due day of the bill month", () => {
    expect(billDates(fixed({ fixedClosureDay: 3, dueDayOfMonth: 10 }), 2027, 1).due).toEqual(
      day(2027, 1, 10),
    );
  });

  it("closes on the closure day of the bill month for a plain FIXED card", () => {
    expect(billDates(fixed({ fixedClosureDay: 3, dueDayOfMonth: 10 }), 2027, 1).closing).toEqual(
      day(2027, 1, 3),
    );
  });

  it("closes in the previous month when the card says so, across the year boundary", () => {
    expect(billDates(fixed({ fixedClosurePreviousMonth: true }), 2027, 1).closing).toEqual(
      day(2026, 12, 28),
    );
  });

  it("has no closing date for a card that closes in the month after the purchase", () => {
    expect(billDates(fixed({ closureNextMonth: true }), 2027, 1).closing).toBeNull();
  });

  it("has no closing date for a VARIABLE card", () => {
    const card = fixed({ closureType: "VARIABLE", fixedClosureDay: null });
    expect(billDates(card, 2027, 1).closing).toBeNull();
  });

  it("clamps days past the end of the month", () => {
    const dates = billDates(fixed({ fixedClosureDay: 31, dueDayOfMonth: 31 }), 2027, 2);
    expect(dates.closing).toEqual(day(2027, 2, 28));
    expect(dates.due).toEqual(day(2027, 2, 28));
  });
});

describe("billStatus", () => {
  const card = fixed({ fixedClosurePreviousMonth: true });
  const unpaid = [{ isPaid: false }, { isPaid: true }];
  const paid = [{ isPaid: true }];

  it("is paid when every installment is paid", () => {
    expect(billStatus(card, 2027, 1, paid, day(2026, 12, 1))).toBe("paid");
  });

  it("is open before the closing day", () => {
    expect(billStatus(card, 2027, 1, unpaid, day(2026, 12, 27))).toBe("open");
  });

  it("is closed from the closing day on", () => {
    expect(billStatus(card, 2027, 1, unpaid, day(2026, 12, 28))).toBe("closed");
  });

  it("stays open when there is no closing date", () => {
    expect(billStatus(fixed({ closureNextMonth: true }), 2027, 1, unpaid, day(2027, 3, 1))).toBe(
      "open",
    );
  });

  it("is open for a bill with refunds only", () => {
    expect(billStatus(card, 2027, 1, [], day(2026, 12, 1))).toBe("open");
  });
});

describe("billDatesLine", () => {
  const card = fixed({ fixedClosurePreviousMonth: true });

  it("counts the days until the closing", () => {
    expect(billDatesLine(card, 2027, 1, day(2026, 12, 19))).toBe(
      "fecha 28 dez (em 9 dias) · vence 05 jan",
    );
  });

  it("says tomorrow for one day", () => {
    expect(billDatesLine(card, 2027, 1, day(2026, 12, 27))).toBe(
      "fecha 28 dez (amanhã) · vence 05 jan",
    );
  });

  it("uses the past tense once closed", () => {
    expect(billDatesLine(card, 2027, 1, day(2026, 12, 28))).toBe("fechou 28 dez · vence 05 jan");
  });

  it("shows only the due date without a closing date", () => {
    expect(billDatesLine(fixed({ closureNextMonth: true }), 2027, 1, day(2026, 12, 1))).toBe(
      "vence 05 jan",
    );
  });
});
