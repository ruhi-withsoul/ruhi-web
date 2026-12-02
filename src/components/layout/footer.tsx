import Link from "next/link";
import type { ReactNode } from "react";
import { GoldRule } from "@/components/brand/gold-rule";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { SiteLink } from "@/components/ui/site-link";
import { siteConfig } from "@/config/site";
import { routes } from "@/lib/routes";
import type { Site } from "@/lib/site";
import { CopyrightYear } from "./copyright-year";
import { FooterLegal } from "./footer-legal";

const footerLinkClassName =
  "inline-flex min-h-11 items-center decoration-(color:--rule) decoration-1 underline-offset-4 hover:underline";

type FooterProps = {
  site: Pick<
    Site,
    | "tagline"
    | "deliveryNote"
    | "footerGroups"
    | "instagramUrl"
    | "whatsappUrl"
    | "business"
  >;
  /** The year in the copyright line. Injected so tests needn't render the cached clock. */
  year?: ReactNode;
};

/**
 * Site footer on plum. Mobile: stacked. md and up: logo column beside the
 * link columns. Link groups with no links are already left out (getSite).
 */
export function Footer({ site, year = <CopyrightYear /> }: FooterProps) {
  return (
    <Section as="footer" tone="plum" className="pt-12 pb-8 md:pt-16">
      <Container width="wide">
        <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-16">
          <div className="space-y-4">
            <Link href={routes.home} className="inline-block rounded-brand">
              {/* The full logo already reads "Crafted with Soul" under the
                  name, so the tagline goes in its alt text, not again below. */}
              <Logo
                variant="full"
                tone="cream"
                width={168}
                clearSpace
                title={`${siteConfig.name} — ${site.tagline}`}
              />
            </Link>
            <p className="max-w-sm">{site.deliveryNote}</p>
          </div>

          {site.footerGroups.length > 0 && (
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
              {site.footerGroups.map((group) => (
                <div key={group.title}>
                  <Eyebrow as="h2">{group.title}</Eyebrow>
                  <ul className="mt-3">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <SiteLink link={link} className={footerLinkClassName}>
                          {link.label}
                        </SiteLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <GoldRule variant="sparkle" className="my-10" />

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <ul className="flex flex-wrap gap-x-8">
            {site.instagramUrl && (
              <li>
                <a
                  href={site.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={footerLinkClassName}
                >
                  Instagram
                </a>
              </li>
            )}
            <li>
              <a
                href={site.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLinkClassName}
              >
                WhatsApp
              </a>
            </li>
          </ul>
          <p className="text-small">
            © {year} {siteConfig.name}. Crafted with Soul.
          </p>
        </div>

        <div className="mt-6 border-t border-(--rule) pt-6">
          <FooterLegal business={site.business} />
        </div>
      </Container>
    </Section>
  );
}
