import { describe, expect, it } from "vitest";
import {
  ENQUIRY_REF_PATTERN,
  REF_ALPHABET,
  REF_PATTERN,
  normaliseRef,
  createEnquiryRef,
  createOrderRef,
} from "./ref";

describe("createOrderRef", () => {
  it("is RUHI- and four characters from the unambiguous alphabet", () => {
    for (let i = 0; i < 200; i++) expect(createOrderRef()).toMatch(REF_PATTERN);
  });

  it("never uses 0, O, 1 or I", () => {
    expect(REF_ALPHABET).not.toMatch(/[0O1I]/);
    expect(REF_ALPHABET).toHaveLength(32);
  });

  it("maps bytes evenly onto the alphabet", () => {
    const fixed = (values: number[]) => (bytes: Uint8Array<ArrayBuffer>) => {
      bytes.set(values);
      return bytes;
    };
    expect(createOrderRef(fixed([0, 31, 32, 255]))).toBe("RUHI-2Z2Z");
  });
});

describe("createEnquiryRef", () => {
  it("is ENQ- and four characters from the same alphabet", () => {
    for (let i = 0; i < 200; i++) {
      const ref = createEnquiryRef();
      expect(ref).toMatch(ENQUIRY_REF_PATTERN);
      expect(ref).not.toMatch(REF_PATTERN);
    }
  });
});

describe("normaliseRef", () => {
  it.each(["RUHI-7K3M", "ruhi-7k3m", " ruhi 7k3m ", "RUHI7K3M", "7k3m"])(
    "reads %j as RUHI-7K3M",
    (value) => expect(normaliseRef(value)).toBe("RUHI-7K3M"),
  );

  it.each(["RUHI-7K3", "RUHI-7K3MX", "RUHI-0K3M", "RUHI-IK3M", ""])(
    "refuses %j",
    (value) => expect(normaliseRef(value)).toBeNull(),
  );
});
