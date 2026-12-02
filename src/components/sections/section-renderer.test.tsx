// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Section } from "@/lib/cms";
import { makeProduct } from "@/test/product";
import { SectionRenderer, sectionsHaveH1 } from "./section-renderer";

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    loading,
    fetchPriority,
  }: Pick<
    React.ComponentProps<"img">,
    "src" | "alt" | "loading" | "fetchPriority"
  >) => (
    // eslint-disable-next-line @next/next/no-img-element -- test stand-in
    <img src={src} alt={alt} loading={loading} fetchPriority={fetchPriority} />
  ),
}));

// jsdom has no IntersectionObserver; motion is not what these tests check.
vi.mock("@/components/motion/reveal", () => ({
  Reveal: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/components/motion/bloom", () => ({
  Bloom: ({ children }: { children: React.ReactNode }) => children,
}));

const context = { whatsappNumber: "919812345678" };

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// The renderer logs each skipped section once per process, so every test
// uses its own section IDs.
let n = 0;
const uid = (prefix: string) => `${prefix}-${++n}`;

const hero = (): Section => ({
  type: "hero",
  id: uid("hero"),
  tone: "cream",
  eyebrow: "Crafted with Soul",
  heading: "A thank you, made with care",
  body: null,
  image: null,
  links: [
    { label: "Shop", target: { kind: "url", url: "/shop" } },
    { label: "Our story", target: { kind: "page", slug: "our-story" } },
  ],
});

const grid = (products = [makeProduct()]): Section => ({
  type: "productGrid",
  id: uid("grid"),
  tone: "cream",
  eyebrow: null,
  heading: "Ready to send",
  source: { kind: "featured" },
  limit: 4,
  products,
});

const testimonials = (count: number): Section => ({
  type: "testimonials",
  id: uid("kind-words"),
  tone: "blush",
  heading: "Kind words",
  testimonials: Array.from({ length: count }, (_, i) => ({
    id: `t${i}`,
    quote: "They loved the cashews.",
    name: "Anjali",
    place: "Kochi",
  })),
});

const callout = (): Section => ({
  type: "whatsAppCallout",
  id: uid("wa"),
  tone: "maroon",
  heading: "Order on WhatsApp",
  body: null,
  buttonLabel: "Message us on WhatsApp",
  prefillMessage: "Hello Ruhi, I would like to ask about an order.",
});

const rendered = (container: HTMLElement) =>
  [...container.querySelectorAll("section")].map(
    (s) => `${s.dataset.section}:${s.dataset.tone}`,
  );

describe("SectionRenderer", () => {
  it("renders sections in order, each in a <section> of its tone labelled by its heading", () => {
    const sections = [hero(), grid(), callout()];
    const { container } = render(
      <SectionRenderer sections={sections} context={context} />,
    );
    expect(rendered(container)).toEqual([
      "hero:cream",
      "productGrid:cream",
      "whatsAppCallout:maroon",
    ]);
    expect(
      screen.getByRole("region", { name: "Order on WhatsApp" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "A thank you, made with care",
      }),
    ).toBeTruthy();
  });

  it("drops the top padding of a section that shares its neighbour's tone", () => {
    const { container } = render(
      <SectionRenderer sections={[grid(), grid()]} context={context} />,
    );
    const [first, second] = container.querySelectorAll("section");
    expect(first?.className).not.toMatch(/\bpt-0\b/);
    expect(second?.className).toMatch(/\bpt-0\b/);
  });

  it("keeps the top padding of a section under the hero", () => {
    const { container } = render(
      <SectionRenderer sections={[hero(), grid()]} context={context} />,
    );
    const [first, second] = container.querySelectorAll("section");
    expect(first?.className).toMatch(/\bpy-0\b/);
    expect(second?.className).not.toMatch(/\bpt-0\b/);
  });

  it("skips an unknown section type and logs it once", () => {
    const unknown = {
      type: "video",
      id: uid("video"),
      tone: "cream",
    } as unknown as Section;
    const sections = [unknown, callout()];
    const first = render(
      <SectionRenderer sections={sections} context={context} />,
    );
    expect(rendered(first.container)).toEqual(["whatsAppCallout:maroon"]);
    cleanup();
    render(<SectionRenderer sections={sections} context={context} />);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("“video”"));
  });

  it("hides a product grid with no products", () => {
    const { container } = render(
      <SectionRenderer sections={[grid([]), callout()]} context={context} />,
    );
    expect(rendered(container)).toEqual(["whatsAppCallout:maroon"]);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("no published products"),
    );
  });

  it("shows a grid's products linking to their pages, and a View all link", () => {
    render(<SectionRenderer sections={[grid()]} context={context} />);
    expect(
      screen.getByRole("link", { name: "The Ruhi Box" }).getAttribute("href"),
    ).toBe("/products/the-ruhi-box");
    expect(
      screen
        .getByRole("link", { name: "View all: Ready to send" })
        .getAttribute("href"),
    ).toBe("/shop");
  });

  it("hides testimonials until there is at least one", () => {
    const empty = render(
      <SectionRenderer sections={[testimonials(0)]} context={context} />,
    );
    expect(rendered(empty.container)).toEqual([]);
    cleanup();

    render(<SectionRenderer sections={[testimonials(1)]} context={context} />);
    expect(screen.getByText("“They loved the cashews.”")).toBeTruthy();
    expect(screen.getByText("Anjali · Kochi")).toBeTruthy();
  });

  it("draws the pouch in the home hero", () => {
    render(
      <SectionRenderer
        sections={[hero()]}
        context={{ ...context, slug: "home" }}
      />,
    );
    expect(screen.getByRole("img", { name: /open pouch/ })).toBeTruthy();
  });

  it("loads a first hero's photo at once, in a 4:5 arch", () => {
    const section = {
      ...hero(),
      image: {
        url: "https://images.ctfassets.net/s/a/b/hero.jpg",
        alt: "Hands tying a ribbon",
        width: 1200,
        height: 1500,
      },
    } as Section;
    render(<SectionRenderer sections={[section]} context={context} />);
    const photo = screen.getByAltText("Hands tying a ribbon");
    expect(photo.getAttribute("fetchpriority")).toBe("high");
    expect(photo.getAttribute("loading")).toBe("eager");
    expect(photo.closest(".aspect-4\\/5")).not.toBeNull();
  });

  it("opens the page with a WhatsApp section that comes first", () => {
    const sections = [callout(), grid()];
    const { container } = render(
      <SectionRenderer sections={sections} context={context} />,
    );
    expect(sectionsHaveH1(sections)).toBe(true);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("img", { name: /envelope/ })).toBeTruthy();
    expect(container.querySelector("section")?.className).toMatch(/\bpy-0\b/);
  });

  it("adds the email address on Contact only", () => {
    const show = (extra: { slug: string; contactEmail: string }) => {
      cleanup();
      render(
        <SectionRenderer
          sections={[callout()]}
          context={{ ...context, ...extra }}
        />,
      );
      return screen.queryByRole("link", { name: /^Email us/ });
    };
    const contactEmail = "hello@example.com";
    const link = show({ slug: "contact", contactEmail });
    expect(link?.getAttribute("href")).toBe("mailto:hello@example.com");
    expect(link?.textContent).toBe(contactEmail);
    expect(show({ slug: "home", contactEmail })).toBeNull();
  });

  it("links the WhatsApp button to wa.me with the encoded pre-filled message", () => {
    render(<SectionRenderer sections={[callout()]} context={context} />);
    const button = screen.getByRole("link", {
      name: "Message us on WhatsApp",
    });
    expect(button.getAttribute("href")).toBe(
      "https://wa.me/919812345678?text=Hello%20Ruhi%2C%20I%20would%20like%20to%20ask%20about%20an%20order.",
    );
    expect(button.getAttribute("target")).toBe("_blank");
  });

  it("renders the hero's CMS links, and the illustration when there is no image", () => {
    render(<SectionRenderer sections={[hero()]} context={context} />);
    expect(
      screen.getByRole("link", { name: "Shop" }).getAttribute("href"),
    ).toBe("/shop");
    expect(
      screen.getByRole("link", { name: "Our story" }).getAttribute("href"),
    ).toBe("/our-story");
    expect(screen.getByRole("img", { name: /gift box/ })).toBeTruthy();
  });
});

describe("SectionRenderer · text sections", () => {
  const text = (heading = "Shipping and delivery"): Section => ({
    type: "richText",
    id: uid("text"),
    tone: "cream",
    heading,
    body: [
      {
        type: "heading",
        level: 3,
        children: [{ type: "text", value: "Where we deliver" }],
      },
      {
        type: "paragraph",
        children: [{ type: "text", value: "Kochi and Thrissur." }],
      },
    ],
  });

  it("makes a text section at the top the page's h1, its parts h2", () => {
    render(<SectionRenderer sections={[text()]} context={context} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Shipping and delivery" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 2, name: "Where we deliver" }),
    ).toBeDefined();
    expect(sectionsHaveH1([text()])).toBe(true);
  });

  it("makes a later text section an h2, its parts h3", () => {
    render(
      <SectionRenderer sections={[grid(), text("Care")]} context={context} />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Care" }),
    ).toBeDefined();
    expect(
      screen.getByRole("heading", { level: 3, name: "Where we deliver" }),
    ).toBeDefined();
    expect(sectionsHaveH1([grid(), text()])).toBe(false);
    expect(sectionsHaveH1([grid(), hero()])).toBe(true);
  });
});
