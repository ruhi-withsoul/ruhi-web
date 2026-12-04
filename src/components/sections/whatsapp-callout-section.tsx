import { Mail, MessageCircle } from "lucide-react";
import { TrackClicks } from "@/components/analytics/track-clicks";
import { Botanical } from "@/components/brand/botanical/botanical";
import { EnvelopeIllustration } from "@/components/brand/envelope-illustration";
import { Lotus } from "@/components/brand/lotus";
import { Bloom } from "@/components/motion/bloom";
import { Reveal } from "@/components/motion/reveal";
import { Button, buttonClassName } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { isDarkTone } from "@/components/ui/section-tones";
import { CONTACT_SLUG } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { buildWhatsAppUrl } from "@/lib/whatsapp/url";
import { ARCH_SIZE, FirstScreen } from "./first-screen";
import type { SectionProps } from "./types";

/**
 * An invitation to message us. The number comes from Site settings; the
 * message is pre-typed from the section, and can be changed before sending.
 * On Contact, the email address sits beside it.
 * First on a page (Contact), it opens it: one screen, with an illustration,
 * and its heading is the page's h1.
 */
export function WhatsAppCalloutSection({
  section,
  context,
  headingId,
  isFirst,
}: SectionProps<"whatsAppCallout">) {
  const { heading, body, buttonLabel, prefillMessage } = section;
  const dark = isDarkTone(section.tone);
  // Contact only: elsewhere WhatsApp is the one thing to do.
  const email = context.slug === CONTACT_SLUG ? context.contactEmail : null;
  // With an email, the two are a matched pair: solid WhatsApp over outlined
  // email, one column so both take the wider one's width. Full width on phones.
  const actions = (className: string) => (
    <div
      className={cn(
        email
          ? "mx-auto grid w-full max-w-sm gap-3 sm:w-fit sm:max-w-none split:mx-0"
          : "flex justify-center",
        className,
      )}
    >
      <TrackClicks event="whatsapp_callout_click">
        <Button
          href={buildWhatsAppUrl(context.whatsappNumber, prefillMessage)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle aria-hidden="true" className="size-5 shrink-0" />
          {buttonLabel}
        </Button>
      </TrackClicks>
      {/* The address itself, so it can be copied without a mail app. */}
      {email && (
        <a
          href={`mailto:${email}`}
          aria-label={`Email us: ${email}`}
          className={buttonClassName("secondary", "min-w-0")}
        >
          <Mail aria-hidden="true" className="size-5 shrink-0" />
          <span className="min-w-0 wrap-anywhere">{email}</span>
        </a>
      )}
    </div>
  );

  if (isFirst) {
    return (
      <FirstScreen picture={<EnvelopeIllustration className={ARCH_SIZE} />}>
        <Heading
          as="h1"
          size="display"
          id={headingId}
          className="max-sm:text-h1 short:text-h2"
        >
          {heading}
        </Heading>
        {body && (
          <p className="mx-auto mt-4 max-w-prose text-balance split:mx-0 lg:split:mt-6 short:split:mt-2">
            {body}
          </p>
        )}
        {actions("mt-6 split:justify-start lg:split:mt-10 short:split:mt-4")}
      </FirstScreen>
    );
  }

  const text = (
    <Reveal>
      {!dark && <Lotus size={56} className="mx-auto mb-6" />}
      <Heading as="h2" size="h1" id={headingId}>
        {heading}
      </Heading>
      {body && <p className="mx-auto mt-4 max-w-prose text-balance">{body}</p>}
      {actions("mt-8")}
    </Reveal>
  );
  if (!dark) {
    return (
      <Container width="narrow" className="text-center">
        {text}
      </Container>
    );
  }

  // Plants are drawn for dark grounds. They grow from the section's floor,
  // so they reach through its bottom padding (see SectionRenderer).
  return (
    <Container className="grid items-end gap-x-8 gap-y-10 text-center lg:grid-cols-[1fr_minmax(0,36rem)_1fr]">
      <Bloom className="-mb-16 hidden h-80 sm:-mb-24 lg:block">
        <Botanical index={1} className="size-full" />
      </Bloom>
      {text}
      <Bloom className="-mb-16 h-56 sm:-mb-24 lg:h-80">
        <Botanical index={2} className="size-full" />
      </Bloom>
    </Container>
  );
}
