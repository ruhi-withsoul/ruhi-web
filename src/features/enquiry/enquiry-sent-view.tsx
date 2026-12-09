"use client";

import { useEffect, useSyncExternalStore } from "react";
import { EnvelopeIllustration } from "@/components/brand/envelope-illustration";
import { LotusLoader } from "@/components/brand/lotus-loader";
import { MessageBody } from "@/components/layout/message-body";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { headingClassName } from "@/components/ui/heading";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { routes } from "@/lib/routes";
import { loadLastEnquiry, saveLastEnquiry, type LastEnquiry } from "./session";

// The last enquiry as a string snapshot (stable between renders); null on
// the server, so the page renders the same there and on first paint.
const noop = () => () => {};
const snapshot = () => JSON.stringify(loadLastEnquiry());

function useLastEnquiry(): LastEnquiry | null | undefined {
  const raw = useSyncExternalStore(noop, snapshot, () => undefined);
  return raw === undefined
    ? undefined
    : (JSON.parse(raw) as LastEnquiry | null);
}

/**
 * After sending: thank them, give the reference, say what happens next.
 * On phones WhatsApp opens from here, so Back returns to this page.
 */
export function EnquirySentView() {
  const enquiry = useLastEnquiry();

  useEffect(() => {
    if (!enquiry?.openOnArrival) return;
    saveLastEnquiry({ ...enquiry, openOnArrival: false });
    window.location.assign(enquiry.url);
  }, [enquiry]);

  if (enquiry === undefined) return <LotusLoader className="py-12" />;

  if (enquiry === null) {
    return (
      <MessageBody
        heading="Nothing waiting here."
        actions={<Button href={routes.enquire}>Start an enquiry</Button>}
      >
        <p>If you have just sent an enquiry, you will find it in WhatsApp.</p>
      </MessageBody>
    );
  }

  return (
    <MessageBody
      heading="Thank you."
      illustration={<EnvelopeIllustration className="w-40" />}
      actions={
        <>
          <WhatsAppButton href={enquiry.url} variant="secondary">
            Open WhatsApp again
          </WhatsAppButton>
          <Button href={routes.shop}>Look around the shop</Button>
        </>
      }
    >
      <Eyebrow>Your reference</Eyebrow>
      <p
        className={headingClassName("h3", "tabular-nums")}
        data-testid="enquiry-ref"
      >
        {enquiry.ref}
      </p>
      <p>
        Your enquiry is waiting in WhatsApp. Press send, and we will reply with
        ideas and a quote. Nothing is booked until you say so.
      </p>
    </MessageBody>
  );
}
