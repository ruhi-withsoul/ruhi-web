import { describe, expect, it } from "vitest";
import { buildBagOrderMessage } from "@/lib/whatsapp/messages";
import type { OrderDraft, OrderLine } from "../types";
import {
  SHORTENING_STEPS,
  URL_BUDGET,
  buildOrderUrl,
  createWhatsAppProvider,
  toBagMessage,
} from "./whatsapp";

const NUMBER = "919812345678";

const draft: OrderDraft = {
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
      productId: "fyo",
      variantId: null,
      name: "Fill-your-own Pouch",
      variantLabel: null,
      fillings: [
        { id: "cashew", name: "Roasted cashews", qty: 2, unitPrice: 9000 },
        { id: "dates", name: "Dates", qty: 1, unitPrice: 6000 },
      ],
      qty: 1,
      unitPrice: 36000,
      lineTotal: 36000,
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
  subtotal: 166000,
  hasPriceOnRequest: true,
  details: {
    name: "Anjali Menon",
    phone: "919812345678",
    town: "Kochi",
    pincode: "682001",
    neededBy: "2026-12-12",
    note: "Ribbons in gold, please.",
  },
  earliestDate: "2026-12-12",
};

const textOf = (url: string) => new URL(url).searchParams.get("text") ?? "";

/** A long note: what someone might really write, at the 300 limit. */
const LONG_NOTE =
  "Please write 'With love from Anjali and Rahul' on every card. Deliver after 4 pm to the side gate; call before you come. Ribbons in gold and maroon, please, to match the hall. If roses aren't fresh, jasmine is fine. Thank you so much for making these for us, we are very grateful to you all.".slice(
    0,
    300,
  );

const NAMES = [
  "Cashew Thank-you Pouch",
  "Chocolate Thank-you Pouch",
  "Rose and Cashew Pouch",
  "The Ruhi Box",
  "Celebration Box",
  "Wedding Favour Pouch",
  "Wedding Favour Box",
];

/** Ids don't reach the message, so the helper fills them in. */
type LineShape = Omit<OrderLine, "productId" | "variantId" | "fillings"> &
  Partial<Pick<OrderLine, "fillings">>;

function bag(count: number, line: (i: number) => LineShape): OrderDraft {
  const lines = Array.from({ length: count }, (_, i): OrderLine => ({
    productId: `p${i}`,
    variantId: null,
    fillings: null,
    ...line(i),
  }));
  return {
    ...draft,
    lines,
    subtotal: lines.reduce((sum, l) => sum + (l.lineTotal ?? 0), 0),
    details: {
      ...draft.details,
      name: "Anjali Krishnan Menon",
      town: "Thiruvananthapuram",
      pincode: "695001",
      note: LONG_NOTE,
    },
  };
}

describe("the bag message", () => {
  it("has exactly the agreed format", () => {
    expect(textOf(buildOrderUrl(NUMBER, draft))).toMatchInlineSnapshot(`
      "Hello Ruhi, I would like to order:
      • Cashew Thank-you Pouch, 200 g × 2 — ₹1,300
      • Fill-your-own Pouch × 1 — ₹360
        with 2 × Roasted cashews, Dates
      • Wedding Favour Pouch × 25 — price on request

      Subtotal: ₹1,660, plus price on request (delivery to be confirmed)
      Name: Anjali Menon
      Delivery: Kochi, 682001
      Needed by: 12 Dec 2026
      Note: Ribbons in gold, please.
      Ref: RUHI-7K3M"
    `);
  });

  it("has no product URLs", () => {
    expect(textOf(buildOrderUrl(NUMBER, draft))).not.toMatch(
      /https?:|\/products\//,
    );
  });

  it("leaves out the note when there is none, and names the town", () => {
    const text = textOf(
      buildOrderUrl(NUMBER, {
        ...draft,
        details: {
          ...draft.details,
          note: "",
          town: "Kottayam",
          pincode: "686001",
        },
      }),
    );
    expect(text).not.toContain("Note:");
    expect(text).toContain("Delivery: Kottayam, 686001");
  });

  it("words the subtotal for all-priced and all-on-request bags", () => {
    const message = toBagMessage(draft);
    expect(
      buildBagOrderMessage({ ...message, hasPriceOnRequest: false }),
    ).toContain("Subtotal: ₹1,660 (delivery to be confirmed)");
    expect(
      buildBagOrderMessage({
        ...message,
        subtotal: 0,
        lines: [message.lines[2]!],
      }),
    ).toContain("Subtotal: price on request (delivery to be confirmed)");
  });
});

describe(`the URL budget (${URL_BUDGET} characters)`, () => {
  it("sends a short bag whole", () => {
    const url = buildOrderUrl(NUMBER, draft);
    expect(url).toBe(
      `https://wa.me/${NUMBER}?text=${encodeURIComponent(buildBagOrderMessage(toBagMessage(draft)))}`,
    );
  });

  it("fits a 20-line bag with a long note, shortening the note first", () => {
    const twenty = bag(20, (i) => ({
      name: NAMES[i % NAMES.length]!,
      variantLabel: i % 3 === 0 ? "200 g" : null,
      qty: 25 + i,
      unitPrice: i % 5 === 0 ? null : 125000,
      lineTotal: i % 5 === 0 ? null : 125000 * (25 + i),
    }));
    const full = buildBagOrderMessage(toBagMessage(twenty));
    expect(
      `https://wa.me/${NUMBER}?text=${encodeURIComponent(full)}`.length,
    ).toBeGreaterThan(URL_BUDGET);

    const url = buildOrderUrl(NUMBER, twenty);
    expect(url.length).toBeLessThanOrEqual(URL_BUDGET);
    const text = textOf(url);
    // Every line, quantity and total survives; names are whole here.
    for (const line of twenty.lines) {
      expect(text).toContain(`- ${line.name}`);
      expect(text).toContain(`x ${line.qty}`);
    }
    expect(text.match(/^- /gm)).toHaveLength(20);
    expect(text).toContain("Ref: RUHI-7K3M");
    expect(text).toContain(
      "Note: Please write 'With love from Anjali and Rahul'",
    );
    expect(text).toMatch(/Note: .+\.\.\.$/m);
    // It is the first step that fits, so the output is deterministic.
    expect(url).toBe(buildOrderUrl(NUMBER, twenty));
  });

  it("fits the worst case: 20 long lines at 999 with big totals", () => {
    const worst = bag(20, () => ({
      name: "Wedding Favour Pouch with Jasmine and Kerala Cashews",
      variantLabel: "Large, gold ribbon",
      qty: 999,
      unitPrice: 99999,
      lineTotal: 99999 * 999,
    }));
    const url = buildOrderUrl(NUMBER, worst);
    expect(url.length).toBeLessThanOrEqual(URL_BUDGET);
    const text = textOf(url);
    // Every line keeps its quantity and total; names and options are cut.
    expect(text.match(/^- Wedding Favou.+ x 999: ₹[0-9,.]+$/gm)).toHaveLength(
      20,
    );
    expect(text).toContain("Delivery: Thiruvananthapuram, 695001");
  });

  it("keeps options whole while cutting names is enough", () => {
    const longNames = bag(20, (i) => ({
      name: "Wedding Favour Pouch with Jasmine and Kerala Cashews",
      variantLabel: i % 2 ? "Gold ribbon" : "Maroon ribbon",
      qty: 50,
      unitPrice: 18000,
      lineTotal: 900000,
    }));
    const text = textOf(buildOrderUrl(NUMBER, longNames));
    expect(text).toContain(", Gold ribbon x 50");
    expect(text).toContain(", Maroon ribbon x 50");
  });

  it("fits 20 fill-your-own lines, cutting fillings only when it must", () => {
    const fillings = [
      "Roasted cashews",
      "Cardamom chocolates",
      "Dark chocolates",
      "Almonds",
      "Dried rose petals",
      "Dates",
    ].map((name, i) => ({
      id: `f${i}`,
      name,
      qty: 1 + (i % 2),
      unitPrice: 9000,
    }));
    const full = bag(20, () => ({
      name: "Fill-your-own Box",
      variantLabel: null,
      fillings,
      qty: 12,
      unitPrice: 116000,
      lineTotal: 1392000,
    }));
    const url = buildOrderUrl(NUMBER, full);
    expect(url.length).toBeLessThanOrEqual(URL_BUDGET);
    const text = textOf(url);
    expect(text.match(/^- Fill-your-own.* x 12: ₹13,920$/gm)).toHaveLength(20);
    expect(text).toContain("Ref: RUHI-7K3M");

    // A short bag keeps them whole.
    const few = textOf(
      buildOrderUrl(NUMBER, { ...full, lines: full.lines.slice(0, 2) }),
    );
    expect(few).toContain(
      "  with Roasted cashews, 2 × Cardamom chocolates, Dark chocolates, 2 × Almonds, Dried rose petals, 2 × Dates",
    );
  });

  it("tries the steps in order and the last one is the shortest", () => {
    const sizes = SHORTENING_STEPS.map(
      (limits) =>
        buildBagOrderMessage(
          toBagMessage(bag(20, () => draft.lines[0]!)),
          limits,
        ).length,
    );
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
  });
});

describe("createWhatsAppProvider", () => {
  it("returns a redirect to wa.me", async () => {
    const result = await createWhatsAppProvider(NUMBER).submit(draft);
    expect(result).toEqual({
      type: "redirect",
      url: buildOrderUrl(NUMBER, draft),
    });
  });

  it("returns an error, not a throw, for a bad number", async () => {
    const result = await createWhatsAppProvider("+91 98").submit(draft);
    expect(result.type).toBe("error");
  });
});
