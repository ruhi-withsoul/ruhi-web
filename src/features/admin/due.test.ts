import { describe, expect, it } from "vitest";
import { dueLabel, dueState } from "./due";

const today = "2026-12-06";

describe("dueState", () => {
  it("flags open orders past, on or close to their date", () => {
    expect(dueState("new", "2026-12-04", today)).toEqual({
      kind: "overdue",
      days: 2,
    });
    expect(dueState("confirmed", today, today)).toEqual({ kind: "today" });
    expect(dueState("new", "2026-12-09", today)).toEqual({
      kind: "soon",
      days: 3,
    });
  });

  it("leaves later dates and finished orders alone", () => {
    expect(dueState("new", "2026-12-10", today)).toBeNull();
    expect(dueState("delivered", "2026-12-01", today)).toBeNull();
    expect(dueState("cancelled", today, today)).toBeNull();
  });
});

describe("dueLabel", () => {
  it("says it plainly, singular and plural", () => {
    expect(dueLabel({ kind: "overdue", days: 1 })).toBe("Overdue by 1 day");
    expect(dueLabel({ kind: "overdue", days: 3 })).toBe("Overdue by 3 days");
    expect(dueLabel({ kind: "today" })).toBe("Needed today");
    expect(dueLabel({ kind: "soon", days: 1 })).toBe("Needed tomorrow");
    expect(dueLabel({ kind: "soon", days: 2 })).toBe("Needed in 2 days");
  });
});
