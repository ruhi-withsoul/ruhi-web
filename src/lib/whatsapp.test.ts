import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl } from "./whatsapp";

const NUMBER = "919812345678";

/** What WhatsApp will read back out of the link. */
const decodedText = (url: string) => new URL(url).searchParams.get("text");

describe("buildWhatsAppUrl", () => {
  it("links to the number with no text", () => {
    expect(buildWhatsAppUrl(NUMBER)).toBe("https://wa.me/919812345678");
    expect(buildWhatsAppUrl(NUMBER, "")).toBe("https://wa.me/919812345678");
  });

  it("encodes spaces as %20, not +", () => {
    expect(buildWhatsAppUrl(NUMBER, "Hello Ruhi")).toBe(
      "https://wa.me/919812345678?text=Hello%20Ruhi",
    );
  });

  it("keeps newlines, ₹ and emoji intact", () => {
    const text = "Order:\n2 × The Ruhi Box — ₹2,500\nThank you 🙏🏽";
    const url = buildWhatsAppUrl(NUMBER, text);
    expect(url).toContain("%0A");
    expect(url).toContain("%E2%82%B9"); // ₹
    expect(url).not.toMatch(/[\s₹🙏]/u);
    expect(decodedText(url)).toBe(text);
  });

  it("encodes characters that would otherwise break the query", () => {
    const text = "Cashews & chocolates? 50% off #thanks";
    const url = buildWhatsAppUrl(NUMBER, text);
    expect(url).not.toMatch(/[&#?](?!text=)/);
    expect(decodedText(url)).toBe(text);
  });

  it.each(["+919812345678", "91 98123 45678", "91-9812345678", "12345", ""])(
    "rejects %j",
    (bad) => {
      expect(() => buildWhatsAppUrl(bad)).toThrow(/digits only/);
    },
  );
});
