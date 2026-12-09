"use client";

import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LoadingStatus } from "@/components/layout/loading-status";
import { Button } from "@/components/ui/button";
import { FieldSkeleton } from "@/components/ui/field-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { getEnquiryProvider } from "@/features/checkout/providers";
import { useCheckoutAccount } from "@/features/checkout/use-checkout-account";
import { startNavigation } from "@/features/navigation/navigation-store";
import { track } from "@/lib/analytics";
import { todayInKolkata } from "@/lib/dates";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { LAST_STEP, type EnquiryForm } from "./details";
import { EnquirySummary } from "./enquiry-summary";
import { OccasionStep } from "./occasion-step";
import { sendEnquiry } from "./server";
import { clearEnquiryForm, saveLastEnquiry } from "./session";
import { SizeStep } from "./size-step";
import { StepProgress } from "./step-progress";
import { StyleStep } from "./style-step";
import { useEnquiryForm } from "./use-enquiry-form";
import { YouStep } from "./you-step";

// Today in India, read in the browser; null on the server and in the
// first paint, so a page built days ago never offers yesterday's dates.
const noop = () => () => {};
const useToday = () =>
  useSyncExternalStore(
    noop,
    () => todayInKolkata(),
    () => null,
  );

/** Phones open WhatsApp in the same tab; computers get a new one. */
function opensInSameTab(): boolean {
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * The enquiry page's body: four short steps, a summary that fills in as
 * they go, then send. Sending goes sendEnquiry (check and save) →
 * provider.submit → open the link; the UI never knows it is WhatsApp.
 */
export function EnquiryView({ whatsappNumber }: { whatsappNumber: string }) {
  const today = useToday();
  if (!today) return <EnquirySkeleton />;
  return <EnquiryFlow today={today} whatsappNumber={whatsappNumber} />;
}

function EnquiryFlow({
  today,
  whatsappNumber,
}: {
  today: string;
  whatsappNumber: string;
}) {
  const router = useRouter();
  const who = useCheckoutAccount();
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useEnquiryForm({
    today,
    pending,
    onSubmit: send,
    onEdit: () => {
      if (formError) setFormError(null);
    },
  });
  const { step, reached } = form;
  const last = step === LAST_STEP;

  // A signed-in customer's saved details fill what is still empty.
  const saved = who.state === "ready" ? who.account?.saved : null;
  const { fillEmpty } = form;
  useEffect(() => {
    if (saved) fillEmpty(saved);
  }, [saved, fillEmpty]);

  async function send(values: EnquiryForm) {
    setPending(true);
    setFormError(null);
    // A new tab must open inside the click, or it is blocked as a popup.
    const tab = opensInSameTab() ? null : window.open("", "_blank");

    const result = await sendEnquiry(values);
    if (!result.ok) {
      tab?.close();
      if (result.errors) form.showErrors(result.errors);
      else setFormError(result.message);
      setPending(false);
      return;
    }

    const handoff = await getEnquiryProvider({ whatsappNumber }).submit(
      result.draft,
    );
    if (handoff.type === "error") {
      tab?.close();
      setFormError(handoff.message);
      setPending(false);
      return;
    }

    track("enquiry_submitted", { pieces: result.draft.enquiry.pieces });
    clearEnquiryForm();

    if (tab) {
      tab.opener = null;
      tab.location.href = handoff.url;
    }
    // Same tab (or the new tab was blocked): /enquire/sent opens it, so
    // Back from WhatsApp lands on the thank-you page.
    saveLastEnquiry({
      ref: result.draft.ref,
      url: handoff.url,
      openOnArrival: !tab,
    });
    startNavigation(routes.enquireSent);
    router.push(routes.enquireSent);
  }

  const summary = (id: string, className?: string) => (
    <EnquirySummary
      id={id}
      form={form.form}
      step={step}
      reached={reached}
      onGoTo={form.goTo}
      className={className}
    />
  );

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,44rem)_minmax(0,24rem)] lg:justify-between lg:gap-16">
      <form noValidate onSubmit={form.submit} aria-label="Enquiry">
        <StepProgress step={step} reached={reached} onGoTo={form.goTo} />

        {/* Keyed by step: each one fades and rises in as it opens. */}
        <div
          key={step}
          className="mt-10 transition-[opacity,translate] duration-(--duration-base) ease-brand starting:translate-y-2 starting:opacity-0"
        >
          {step === 0 && <OccasionStep form={form} today={today} />}
          {step === 1 && <SizeStep form={form} />}
          {step === 2 && <StyleStep form={form} />}
          {step === 3 && <YouStep form={form} />}
        </div>

        {last && summary(`${form.id}-review`, "mt-10 lg:hidden")}

        <div className="mt-10 space-y-4 border-t border-(--rule) pt-6">
          {formError && (
            <p role="alert" className="font-semibold text-(--accent-text)">
              {formError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <Button
                variant="secondary"
                onClick={form.back}
                className="w-full sm:w-auto"
              >
                <ArrowLeft aria-hidden="true" className="size-5" />
                Back
              </Button>
            ) : (
              <span aria-hidden="true" />
            )}
            <Button
              type="submit"
              aria-disabled={pending || undefined}
              className={cn(
                "w-full sm:w-auto",
                pending && "cursor-not-allowed opacity-50",
              )}
            >
              {last ? (
                <>
                  <MessageCircle aria-hidden="true" className="size-5" />
                  {pending
                    ? "Preparing your enquiry…"
                    : "Send enquiry on WhatsApp"}
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight aria-hidden="true" className="size-5" />
                </>
              )}
            </Button>
          </div>
          {last && (
            <p className="text-small">
              WhatsApp opens with your enquiry written out. Press send, and we
              will reply with ideas and a quote. Nothing is booked until you say
              so.
            </p>
          )}
        </div>
      </form>

      <aside className="hidden lg:sticky lg:top-24 lg:block">
        {summary(`${form.id}-summary`)}
      </aside>
    </div>
  );
}

/** The form's shape while "today" is read in the browser. */
function EnquirySkeleton() {
  return (
    <LoadingStatus>
      <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,44rem)_minmax(0,24rem)] lg:justify-between lg:gap-16">
        <div className="space-y-10">
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-1" />
            ))}
          </div>
          <Skeleton className="h-8 w-2/3" />
          <div className="flex flex-wrap gap-2.5">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} block className="h-11 w-32 rounded-full" />
            ))}
          </div>
          <FieldSkeleton inputClassName="max-w-64" />
        </div>
        <Skeleton block className="hidden h-96 lg:block" />
      </div>
    </LoadingStatus>
  );
}
