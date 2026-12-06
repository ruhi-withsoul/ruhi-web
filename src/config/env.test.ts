import { describe, expect, it } from "vitest";
import { parseEnv, parsePublicEnv } from "./env";

const valid = {
  NEXT_PUBLIC_SITE_URL: "https://ruhi.example/",
  NEXT_PUBLIC_WHATSAPP_NUMBER: "919812345678",
  CONTENTFUL_SPACE_ID: "space",
  CONTENTFUL_ACCESS_TOKEN: "delivery-token",
  CONTENTFUL_PREVIEW_TOKEN: "preview-token",
  CONTENTFUL_REVALIDATE_SECRET: "revalidate-secret-0123",
  CONTENTFUL_PREVIEW_SECRET: "preview-secret-01234",
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  SUPABASE_SECRET_KEY: "sb_secret_test",
};

describe("parseEnv: database", () => {
  it("defaults to Supabase", () => {
    expect(parseEnv(valid).DB_SOURCE).toBe("supabase");
  });

  it.each([
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
  ])("requires %s for Supabase", (name) => {
    expect(() => parseEnv({ ...valid, [name]: "" })).toThrow(new RegExp(name));
  });

  it("needs no secret key when saving orders is off", () => {
    expect(
      parseEnv({ ...valid, DB_SOURCE: "off", SUPABASE_SECRET_KEY: undefined })
        .DB_SOURCE,
    ).toBe("off");
  });

  it("always needs the public Supabase vars: sign-in uses them", () => {
    expect(() =>
      parseEnv({
        ...valid,
        DB_SOURCE: "off",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: undefined,
      }),
    ).toThrow(/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  });

  it("refuses DB_SOURCE=off in production", () => {
    expect(() =>
      parseEnv({ ...valid, DB_SOURCE: "off", VERCEL_ENV: "production" }),
    ).toThrow(/DB_SOURCE/);
  });
});

describe("parseEnv", () => {
  it("accepts the minimum required vars and fills defaults", () => {
    const env = parseEnv(valid);
    expect(env.NEXT_PUBLIC_SITE_URL).toBe("https://ruhi.example");
    expect(env.CONTENTFUL_ENVIRONMENT).toBe("master");
  });

  it("treats empty strings as unset", () => {
    expect(parseEnv({ ...valid, CONTENTFUL_ENVIRONMENT: "" })).toMatchObject({
      CONTENTFUL_ENVIRONMENT: "master",
    });
    expect(() => parseEnv({ ...valid, CONTENTFUL_SPACE_ID: "" })).toThrow(
      /CONTENTFUL_SPACE_ID/,
    );
  });

  it.each([
    "CONTENTFUL_SPACE_ID",
    "CONTENTFUL_ACCESS_TOKEN",
    "CONTENTFUL_PREVIEW_TOKEN",
    "CONTENTFUL_REVALIDATE_SECRET",
    "CONTENTFUL_PREVIEW_SECRET",
  ])("requires %s", (name) => {
    expect(() => parseEnv({ ...valid, [name]: undefined })).toThrow(
      new RegExp(name),
    );
  });

  it("rejects short secrets", () => {
    expect(() =>
      parseEnv({ ...valid, CONTENTFUL_PREVIEW_SECRET: "short" }),
    ).toThrow(/CONTENTFUL_PREVIEW_SECRET/);
  });

  it("validates only public vars for the browser", () => {
    expect(
      parsePublicEnv({
        NEXT_PUBLIC_SITE_URL: valid.NEXT_PUBLIC_SITE_URL,
        NEXT_PUBLIC_WHATSAPP_NUMBER: valid.NEXT_PUBLIC_WHATSAPP_NUMBER,
        NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co/",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          valid.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      }),
    ).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://ruhi.example",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "919812345678",
      NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
    });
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

  it("reads Contentful by default and allows fixtures outside production", () => {
    expect(parseEnv(valid).CMS_SOURCE).toBe("contentful");
    expect(
      parseEnv({ ...valid, CMS_SOURCE: "fixtures", VERCEL_ENV: "preview" })
        .CMS_SOURCE,
    ).toBe("fixtures");
    expect(() =>
      parseEnv({ ...valid, CMS_SOURCE: "fixtures", VERCEL_ENV: "production" }),
    ).toThrow(/CMS_SOURCE/);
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
