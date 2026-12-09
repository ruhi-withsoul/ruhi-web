import { describe, expect, it } from "vitest";
import type { EnquiryDraft } from "@/features/enquiry/types";
import { URL_BUDGET } from "./whatsapp";
import {
  buildEnquiryUrl,
  createWhatsAppEnquiryProvider,
} from "./whatsapp-enquiry";

const NUMBER = "919812345678";

const draft: EnquiryDraft = {
  ref: "ENQ-7K3M",
  enquiry: {
    occasion: "wedding",
    eventDate: "2027-02-14",
    pieces: "200-350",
    budget: "100-200",
    packaging: "pouch",
    extras: ["tags"],
    theme: "",
    name: "Anjali Menon",
    town: "Thrissur",
    pincode: "680001",
    note: "",
  },
};

const textOf = (url: string) =>
  decodeURIComponent(new URL(url).searchParams.get("text") ?? "");

describe("buildEnquiryUrl", () => {
  it("opens our chat with the enquiry written out", () => {
    const url = buildEnquiryUrl(NUMBER, draft);
    expect(url.startsWith(`https://wa.me/${NUMBER}?text=`)).toBe(true);
    expect(textOf(url)).toContain("Ref: ENQ-7K3M");
    expect(textOf(url)).toContain("Name: Anjali Menon");
  });

  it("shortens a long note to fit, keeping everything else", () => {
    // Malayalam: each character takes 9 characters in a URL.
    const note = "ഒരു വലിയ കുറിപ്പ് ".repeat(30);
    const url = buildEnquiryUrl(NUMBER, {
      ...draft,
      enquiry: { ...draft.enquiry, note },
    });
    expect(url.length).toBeLessThanOrEqual(URL_BUDGET);
    expect(textOf(url)).toContain("Ref: ENQ-7K3M");
  });
});

describe("createWhatsAppEnquiryProvider", () => {
  it("redirects to the wa.me link", async () => {
    const result = await createWhatsAppEnquiryProvider(NUMBER).submit(draft);
    expect(result).toEqual({
      type: "redirect",
      url: buildEnquiryUrl(NUMBER, draft),
    });
  });

  it("says so, kindly, if the link can't be made", async () => {
    const original = console.error;
    console.error = () => {};
    const result =
      await createWhatsAppEnquiryProvider("not-a-number").submit(draft);
    console.error = original;
    expect(result.type).toBe("error");
  });
});
