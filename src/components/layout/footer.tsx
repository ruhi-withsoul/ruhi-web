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
 * Site footer on plum. Up to lg: stacked and centred. lg and up: logo column beside the
 * link columns. Link groups with no links are already left out (getSite).
 */
export function Footer({ site, year = <CopyrightYear /> }: FooterProps) {
  return (
    <Section as="footer" tone="plum" className="pt-12 pb-8 md:pt-16">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
          <div className="space-y-4 text-center lg:text-left">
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
            <p className="mx-auto max-w-sm text-balance lg:mx-0">
              {site.deliveryNote}
            </p>
          </div>

          {site.footerGroups.length > 0 && (
            <div className="flex flex-wrap justify-center gap-x-10 gap-y-8 text-center sm:gap-x-16 lg:grid lg:grid-cols-3 lg:gap-8 lg:text-left">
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

        <div className="flex flex-col items-center gap-4 text-center md:flex-row md:justify-between md:text-left">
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

        <div className="mt-6 border-t border-(--rule) pt-6 text-center md:text-left">
          <FooterLegal business={site.business} />
        </div>
      </Container>
    </Section>
  );
}
