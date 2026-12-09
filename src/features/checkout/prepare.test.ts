import { describe, expect, it, vi } from "vitest";
import { catalogue, soldOutBox } from "./__fixtures__/products";
import {
  EMPTY_BAG_MESSAGE,
  LOAD_FAILED_MESSAGE,
  UNAVAILABLE_MESSAGE,
  prepare,
  reconcile,
  type Deps,
} from "./prepare";
import { REF_PATTERN } from "./ref";

// 2 Dec 2026, 23:45 in India (18:15 UTC).
const NOW = new Date("2026-12-02T18:15:00Z");

function deps(overrides: Partial<Deps> = {}): Deps & {
  findProducts: ReturnType<typeof vi.fn>;
} {
  const findProducts = vi.fn(async (ids: readonly string[]) =>
    catalogue.filter((p) => ids.includes(p.id)),
  );
  return { findProducts, now: () => NOW, ...overrides } as never;
}

const details = {
  name: "Anjali Menon",
  phone: "+91 98123 45678",
  town: "Thrissur",
  pincode: "680001",
  neededBy: "2026-12-12",
  note: "Ribbons in gold, please.",
};

describe("reconcile", () => {
  it("asks the CMS once for every product in the bag", async () => {
    const d = deps();
    await reconcile(
      [
        { productId: "box", qty: 1 },
        { productId: "pouch", variantId: "200g", qty: 1 },
        { productId: "favours", qty: 25 },
      ],
      d,
    );
    expect(d.findProducts).toHaveBeenCalledTimes(1);
    expect(d.findProducts).toHaveBeenCalledWith(["box", "pouch", "favours"]);
  });

  it("uses today's date in India", async () => {
    // 18:45 UTC on 2 Dec is already 3 Dec in India.
    const result = await reconcile([{ productId: "box", qty: 1 }], {
      ...deps(),
      now: () => new Date("2026-12-02T18:45:00Z"),
    });
    expect(result.ok && result.reconciliation.today).toBe("2026-12-03");
    expect(result.ok && result.reconciliation.earliestDate).toBe("2026-12-04");
  });

  it.each([
    ["not an array", { lines: [] }],
    ["a fractional quantity", [{ productId: "box", qty: 1.5 }]],
    ["a quantity over 999", [{ productId: "box", qty: 1000 }]],
    ["empty fillings", [{ productId: "fyo", fillings: [], qty: 1 }]],
    [
      "too many fillings",
      [{ productId: "fyo", fillings: [{ id: "a", qty: 31 }], qty: 1 }],
    ],
    [
      "too many lines",
      Array.from({ length: 21 }, (_, i) => ({ productId: `p${i}`, qty: 1 })),
    ],
  ])("refuses %s without asking the CMS", async (_, input) => {
    const d = deps();
    expect(await reconcile(input, d)).toEqual({
      ok: false,
      message: LOAD_FAILED_MESSAGE,
    });
    expect(d.findProducts).not.toHaveBeenCalled();
  });
});

describe("prepare", () => {
  const lines = [
    { productId: "pouch", variantId: "200g", qty: 2 },
    { productId: "favours", qty: 25 },
  ];

  it("builds the draft from the server's prices, never the browser's", async () => {
    const result = await prepare(
      [{ ...lines[0], seenPrice: 1, price: 1 }, lines[1]],
      details,
      deps({ createRef: () => "RUHI-7K3M" }),
    );
    expect(result).toEqual({
      ok: true,
      draft: {
        ref: "RUHI-7K3M",
        lines: [
          {
            productId: "pouch",
            variantId: "200g",
            name: "Cashew Thank-you Pouch",
            variantLabel: "200 g",
            fillings: null,
            qty: 2,
            unitPrice: 65000,
            lineTotal: 130000,
          },
          {
            productId: "favours",
            variantId: null,
            name: "Wedding Favour Pouch",
            variantLabel: null,
            fillings: null,
            qty: 25,
            unitPrice: null,
            lineTotal: null,
          },
        ],
        subtotal: 130000,
        hasPriceOnRequest: true,
        details: { ...details, phone: "919812345678" },
        earliestDate: "2026-12-12",
      },
    });
  });

  it("makes a RUHI- reference by default", async () => {
    const result = await prepare(lines, details, deps());
    expect(result.ok && result.draft.ref).toMatch(REF_PATTERN);
  });

  it("refuses an empty bag", async () => {
    expect(await prepare([], details, deps())).toEqual({
      ok: false,
      message: EMPTY_BAG_MESSAGE,
    });
  });

  it.each([
    ["sold out", { productId: soldOutBox.id, qty: 1 }, "soldOut"],
    ["removed", { productId: "gone", qty: 1 }, "removed"],
    ["below the minimum", { productId: "favours", qty: 5 }, "belowMinimum"],
  ])(
    "refuses a line that is %s, and returns the bag",
    async (_, line, status) => {
      const result = await prepare(
        [{ productId: "box", qty: 1 }, line],
        { ...details, neededBy: "2026-12-20" },
        deps(),
      );
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.message).toBe(UNAVAILABLE_MESSAGE);
      expect(result.reconciliation?.lines[1]?.status).toBe(status);
    },
  );

  it("refuses a date before the longest lead time allows", async () => {
    // Favours take 10 days: 2 Dec + 10 = 12 Dec.
    const result = await prepare(
      lines,
      { ...details, neededBy: "2026-12-11" },
      deps(),
    );
    expect(result).toMatchObject({
      ok: false,
      errors: { neededBy: "The earliest we can have it ready is 12 Dec." },
    });
  });

  it("refuses invalid details with field messages", async () => {
    const result = await prepare(
      lines,
      { ...details, name: "", pincode: "12" },
      deps(),
    );
    expect(result).toMatchObject({
      ok: false,
      errors: {
        name: "Please tell us your name.",
        pincode: "Please enter a 6-digit pincode.",
      },
    });
  });

  it("reads the catalogue again: a price changed since the bag was shown is used", async () => {
    const d = deps({
      findProducts: async () =>
        catalogue.map((p) => (p.id === "box" ? { ...p, price: 99000 } : p)),
    });
    const result = await prepare(
      [{ productId: "box", qty: 2 }],
      {
        ...details,
        neededBy: "2026-12-04",
      },
      d,
    );
    expect(result.ok && result.draft.subtotal).toBe(198000);
  });
});

describe("prepare: saving the order", () => {
  const lines = [
    { productId: "pouch", variantId: "200g", qty: 2 },
    { productId: "favours", qty: 25 },
  ];

  it("saves the order with its lines, details and provider", async () => {
    const saveOrder = vi.fn(
      async () => ({ status: "saved", id: "x" }) as const,
    );
    const result = await prepare(
      lines,
      details,
      deps({ saveOrder, providerId: "whatsapp", createRef: () => "RUHI-7K3M" }),
    );
    expect(result.ok).toBe(true);
    expect(saveOrder).toHaveBeenCalledTimes(1);
    expect(saveOrder).toHaveBeenCalledWith({
      ref: "RUHI-7K3M",
      provider: "whatsapp",
      customerName: "Anjali Menon",
      phone: "919812345678",
      town: "Thrissur",
      pincode: "680001",
      neededBy: "2026-12-12",
      earliestDate: "2026-12-12",
      note: "Ribbons in gold, please.",
      subtotal: 130000,
      hasPriceOnRequest: true,
      userId: null,
      lines: [
        expect.objectContaining({ productId: "pouch", variantId: "200g" }),
        expect.objectContaining({ productId: "favours", variantId: null }),
      ],
    });
  });

  it("saves a fill-your-own pouch with its fillings, priced by the server", async () => {
    const saveOrder = vi.fn(
      async () => ({ status: "saved", id: "x" }) as const,
    );
    const result = await prepare(
      [
        {
          productId: "fyo",
          fillings: [
            { id: "dates", qty: 1 },
            { id: "cashew", qty: 2 },
          ],
          qty: 2,
          // What the browser saw: never used to price.
          seenPrice: 1,
        },
      ],
      details,
      deps({ saveOrder }),
    );
    expect(result.ok && result.draft.subtotal).toBe(72000);
    expect(saveOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        lines: [
          expect.objectContaining({
            productId: "fyo",
            fillings: [
              {
                id: "cashew",
                name: "Roasted cashews",
                qty: 2,
                unitPrice: 9000,
              },
              { id: "dates", name: "Dates", qty: 1, unitPrice: 6000 },
            ],
            unitPrice: 36000,
            lineTotal: 72000,
          }),
        ],
      }),
    );
  });

  it("refuses a fill-your-own pouch with a sold-out filling", async () => {
    const result = await prepare(
      [{ productId: "fyo", fillings: [{ id: "pista", qty: 1 }], qty: 1 }],
      details,
      deps(),
    );
    expect(result).toMatchObject({ ok: false, message: UNAVAILABLE_MESSAGE });
  });

  it("tries a new ref when one is taken, and sends the saved one", async () => {
    const refs = ["RUHI-AAAA", "RUHI-BBBB"];
    const saveOrder = vi
      .fn()
      .mockResolvedValueOnce({ status: "duplicateRef" })
      .mockResolvedValueOnce({ status: "saved", id: "x" });
    const result = await prepare(
      lines,
      details,
      deps({ saveOrder, createRef: () => refs.shift() ?? "RUHI-ZZZZ" }),
    );
    expect(saveOrder).toHaveBeenCalledTimes(2);
    expect(result.ok && result.draft.ref).toBe("RUHI-BBBB");
  });

  it("stops trying after a few taken refs, and still lets them order", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const saveOrder = vi.fn(async () => ({ status: "duplicateRef" }) as const);
    const result = await prepare(lines, details, deps({ saveOrder }));
    expect(saveOrder).toHaveBeenCalledTimes(3);
    expect(result.ok).toBe(true);
    error.mockRestore();
  });

  it("still lets them order when saving fails", async () => {
    const saveOrder = vi.fn(async () => ({ status: "failed" }) as const);
    const result = await prepare(
      lines,
      details,
      deps({ saveOrder, createRef: () => "RUHI-7K3M" }),
    );
    expect(saveOrder).toHaveBeenCalledTimes(1);
    expect(result.ok && result.draft.ref).toBe("RUHI-7K3M");
  });

  it("saves nothing when the order is refused", async () => {
    const saveOrder = vi.fn();
    await prepare(lines, { ...details, name: "" }, deps({ saveOrder }));
    await prepare([], details, deps({ saveOrder }));
    expect(saveOrder).not.toHaveBeenCalled();
  });
});

describe("prepare: signed in", () => {
  const lines = [{ productId: "box", qty: 1 }];
  const account = { id: "user-1", email: "anjali@example.com" };

  it("links the order to the account and remembers the details", async () => {
    const saveOrder = vi.fn(
      async () => ({ status: "saved", id: "x" }) as const,
    );
    const rememberDetails = vi.fn(async () => true);
    await prepare(
      lines,
      details,
      deps({ saveOrder, rememberDetails, getAccount: async () => account }),
    );
    expect(saveOrder).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1" }),
    );
    expect(rememberDetails).toHaveBeenCalledWith(account, {
      name: "Anjali Menon",
      phone: "919812345678",
      town: "Thrissur",
      pincode: "680001",
    });
  });

  it("treats a guest as a guest: no account, nothing remembered", async () => {
    const saveOrder = vi.fn(
      async () => ({ status: "saved", id: "x" }) as const,
    );
    const rememberDetails = vi.fn();
    await prepare(
      lines,
      details,
      deps({ saveOrder, rememberDetails, getAccount: async () => null }),
    );
    expect(saveOrder).toHaveBeenCalledWith(
      expect.objectContaining({ userId: null }),
    );
    expect(rememberDetails).not.toHaveBeenCalled();
  });

  it("still sends the order when remembering details fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await prepare(
      lines,
      details,
      deps({
        getAccount: async () => account,
        rememberDetails: async () => {
          throw new Error("db down");
        },
      }),
    );
    expect(result.ok).toBe(true);
    error.mockRestore();
  });

  it("asks for the account only once the order is valid", async () => {
    const getAccount = vi.fn(async () => account);
    await prepare(lines, { ...details, name: "" }, deps({ getAccount }));
    expect(getAccount).not.toHaveBeenCalled();
  });
});
