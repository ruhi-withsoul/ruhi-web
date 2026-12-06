import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { SignInForm } from "@/features/account/sign-in-form";
import { SignInSkeleton } from "@/features/account/sign-in-skeleton";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

/**
 * Sign in or create an account, in one step. Static: the form reads
 * `?next=` in the browser, behind its own Suspense boundary; the static
 * shell shows its skeleton until then.
 */
export default function SignInPage() {
  return (
    <Section tone="cream" space="page" className="min-h-svh">
      <Container width="narrow" className="space-y-8">
        <div className="space-y-3">
          <Heading as="h1">Sign in</Heading>
          <p>
            Keep your orders and details in one place. There is no password: we
            email you a code. You can always order without an account.
          </p>
        </div>
        <Suspense fallback={<SignInSkeleton />}>
          <SignInForm />
        </Suspense>
      </Container>
    </Section>
  );
}
