import { describe, expect, it } from "vitest";
import { parseEnv } from "./env";

const valid = {
  NEXT_PUBLIC_SITE_URL: "https://ruhi.example/",
  NEXT_PUBLIC_WHATSAPP_NUMBER: "919812345678",
};

describe("parseEnv", () => {
  it("accepts the minimum required vars and fills defaults", () => {
    const env = parseEnv(valid);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://ruhi.example");
    expect(env.CONTENTFUL_ENVIRONMENT).toBe("master");
    expect(env.CONTENTFUL_SPACE_ID).toBeUndefined();
  });

  it("treats empty strings as unset", () => {
    const env = parseEnv({
      ...valid,
      CONTENTFUL_SPACE_ID: "",
      CONTENTFUL_ENVIRONMENT: "",
    });
    expect(env.CONTENTFUL_SPACE_ID).toBeUndefined();
    expect(env.CONTENTFUL_ENVIRONMENT).toBe("master");
  });

  it.each(["+919812345678", "98 1234 5678", "12345", "0919812345678"])(
    "rejects WhatsApp number %j",
    (number) => {
      expect(() =>
        parseEnv({ ...valid, NEXT_PUBLIC_WHATSAPP_NUMBER: number }),
      ).toThrow(/NEXT_PUBLIC_WHATSAPP_NUMBER/);
    },
  );

  it("accepts known VERCEL_ENV values and rejects others", () => {
    expect(parseEnv({ ...valid, VERCEL_ENV: "production" }).VERCEL_ENV).toBe(
      "production",
    );
    expect(parseEnv({ ...valid, VERCEL_ENV: "" }).VERCEL_ENV).toBeUndefined();
    expect(() => parseEnv({ ...valid, VERCEL_ENV: "staging" })).toThrow(
      /VERCEL_ENV/,
    );
  });

  it("rejects a missing or malformed site URL", () => {
    expect(() =>
      parseEnv({ ...valid, NEXT_PUBLIC_SITE_URL: undefined }),
    ).toThrow(/NEXT_PUBLIC_SITE_URL/);
    expect(() => parseEnv({ ...valid, NEXT_PUBLIC_SITE_URL: "ruhi" })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
  });
});
