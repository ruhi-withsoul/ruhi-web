import { describe, expect, it } from "vitest";
import { CMS_HOSTS } from "./cms-hosts";
import { contentSecurityPolicy, securityHeaders } from "./security-headers";

const directives = (csp: string) =>
  new Map(
    csp.split("; ").map((d) => {
      const [name = "", ...sources] = d.split(" ");
      return [name, sources];
    }),
  );

describe("contentSecurityPolicy", () => {
  it("lets the browser reach the Supabase project for sign-in, and only it", () => {
    const csp = directives(
      contentSecurityPolicy({
        dev: false,
        vercelPreview: false,
        supabaseUrl: "https://abcd.supabase.co/",
      }),
    );
    expect(csp.get("connect-src")).toContain("https://abcd.supabase.co");
    expect(csp.get("connect-src")?.join(" ")).not.toMatch(/\*/);
  });

  const prod = directives(
    contentSecurityPolicy({ dev: false, https: true, vercelPreview: false }),
  );

  it("locks everything to this origin by default", () => {
    expect(prod.get("default-src")).toEqual(["'self'"]);
    expect(prod.get("object-src")).toEqual(["'none'"]);
    expect(prod.get("base-uri")).toEqual(["'self'"]);
    expect(prod.get("form-action")).toEqual(["'self'"]);
    expect(prod.get("frame-src")).toEqual(["'none'"]);
    expect(prod.has("upgrade-insecure-requests")).toBe(true);
  });

  it("upgrades http:// URLs only when served over HTTPS", () => {
    // Over plain http (next start, CI) it would break same-site redirects.
    const http = directives(
      contentSecurityPolicy({ dev: false, vercelPreview: false }),
    );
    expect(http.has("upgrade-insecure-requests")).toBe(false);
  });

  it("loads images from the CMS and lets its editor frame the site", () => {
    expect(prod.get("img-src")).toContain(`https://${CMS_HOSTS.images}`);
    expect(prod.get("frame-ancestors")).toEqual([
      "'self'",
      `https://${CMS_HOSTS.editor}`,
    ]);
  });

  it("allows eval only in development, and vercel.live only on previews", () => {
    expect(prod.get("script-src")).not.toContain("'unsafe-eval'");
    expect([...prod.values()].flat()).not.toContain("https://vercel.live");

    const dev = directives(
      contentSecurityPolicy({ dev: true, vercelPreview: false }),
    );
    expect(dev.get("script-src")).toContain("'unsafe-eval'");
    expect(dev.has("upgrade-insecure-requests")).toBe(false);

    const preview = directives(
      contentSecurityPolicy({ dev: false, vercelPreview: true }),
    );
    for (const name of ["script-src", "connect-src", "frame-src", "img-src"])
      expect(preview.get(name), name).toContain("https://vercel.live");
  });
});

describe("securityHeaders", () => {
  it("sets the five headers", () => {
    const headers = Object.fromEntries(
      securityHeaders({ dev: false, vercelPreview: false }).map((h) => [
        h.key,
        h.value,
      ]),
    );
    expect(Object.keys(headers).sort()).toEqual([
      "Content-Security-Policy",
      "Permissions-Policy",
      "Referrer-Policy",
      "Strict-Transport-Security",
      "X-Content-Type-Options",
    ]);
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  });
});
