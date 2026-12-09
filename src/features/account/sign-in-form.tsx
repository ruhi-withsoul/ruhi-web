"use client";

import { Mail } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, describedBy, inputClassName } from "@/components/ui/field";
import {
  sendSignInCode,
  startGoogleSignIn,
  verifySignInCode,
  type SignInResult,
} from "@/lib/db/browser";
import { routes, safeNextPath } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import {
  CALLBACK_PROBLEM,
  CODE_INVALID,
  EMAIL_INVALID,
  SIGN_IN_PROBLEMS,
} from "./messages";
import { startNavigation } from "@/features/navigation/navigation-store";

const emailSchema = z.email();
/** Supabase codes are 6 to 10 digits, set per project. */
const CODE = /^\d{6,10}$/;

type Step = "email" | "code";

/**
 * Sign in or sign up in one: an emailed code, or Google. No passwords.
 * Afterwards it goes to `?next=` (a site path) or the account page.
 */
export function SignInForm() {
  const id = useId();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNextPath(params.get("next"));

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(
    params.has("error") ? CALLBACK_PROBLEM : null,
  );
  const codeInput = useRef<HTMLInputElement>(null);

  // A new step: put the cursor where the customer types next.
  useEffect(() => {
    if (step === "code") codeInput.current?.focus();
  }, [step]);

  /** Where Google and email links come back to, then on to `next`. */
  function callbackUrl(): string {
    const url = new URL(routes.authCallback, window.location.origin);
    url.searchParams.set("next", next);
    return url.toString();
  }

  async function run(action: () => Promise<SignInResult>): Promise<boolean> {
    setPending(true);
    setError(null);
    const result = await action();
    setPending(false);
    if (!result.ok) setError(SIGN_IN_PROBLEMS[result.problem]);
    return result.ok;
  }

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    if (pending) return;
    const address = email.trim();
    if (!emailSchema.safeParse(address).success) {
      setError(EMAIL_INVALID);
      return;
    }
    if (await run(() => sendSignInCode(address, callbackUrl()))) {
      setCode("");
      setStep("code");
    }
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const digits = code.trim();
    if (!CODE.test(digits)) {
      setError(CODE_INVALID);
      return;
    }
    if (await run(() => verifySignInCode(email.trim(), digits))) {
      startNavigation(next);
      router.replace(next);
      router.refresh();
    }
  }

  async function google() {
    if (pending) return;
    // On success the browser is already leaving for Google.
    await run(() => startGoogleSignIn(callbackUrl()));
  }

  const errorId = `${id}-error`;
  const errorLine = error && (
    <p id={errorId} role="alert" className="font-semibold text-(--accent-text)">
      {error}
    </p>
  );

  if (step === "code") {
    return (
      <form noValidate onSubmit={verify} className="space-y-6">
        <p role="status">
          We have sent a code to <strong>{email.trim()}</strong>. It may take a
          minute to arrive.
        </p>
        <Field id={`${id}-code`} label="Code from the email">
          <input
            ref={codeInput}
            id={`${id}-code`}
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            value={code}
            onChange={(event) =>
              setCode(event.target.value.replace(/\D/g, "").slice(0, 10))
            }
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(`${id}-code`, {
              also: [error ? errorId : false],
            })}
            className={cn(
              inputClassName,
              "max-w-48 tracking-widest tabular-nums",
            )}
          />
        </Field>
        {errorLine}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" aria-disabled={pending || undefined}>
            {pending ? "Checking…" : "Sign in"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => sendCode()}
            aria-disabled={pending || undefined}
          >
            Send a new code
          </Button>
        </div>
        <button
          type="button"
          onClick={() => {
            setStep("email");
            setError(null);
          }}
          className="min-h-11 font-semibold underline decoration-(color:--rule) underline-offset-4"
        >
          Use a different email
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-8">
      <form noValidate onSubmit={sendCode} className="space-y-6">
        <Field id={`${id}-email`} label="Email">
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(`${id}-email`, {
              also: [error ? errorId : false],
            })}
            className={inputClassName}
          />
        </Field>
        {errorLine}
        <Button
          type="submit"
          aria-disabled={pending || undefined}
          className="w-full sm:w-auto"
        >
          <Mail aria-hidden="true" className="size-5" />
          {pending ? "Sending…" : "Email me a code"}
        </Button>
      </form>

      <div className="flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-(--rule)" />
        <span className="text-small">or</span>
        <span className="h-px flex-1 bg-(--rule)" />
      </div>

      <Button
        variant="secondary"
        onClick={google}
        aria-disabled={pending || undefined}
        className="w-full sm:w-auto"
      >
        Continue with Google
      </Button>
    </div>
  );
}
