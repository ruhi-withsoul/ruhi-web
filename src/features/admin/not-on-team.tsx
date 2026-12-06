import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { signOutAction } from "@/features/account/actions";
import { routes } from "@/lib/routes";

/** Signed in, but not on the team: say so kindly, and offer a way out. */
export function NotOnTeam({ email }: { email: string | null }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-12 text-center">
      <Heading as="h1" size="h2">
        This page is for the Ruhi team
      </Heading>
      <p>
        {email ? `You are signed in as ${email}. ` : ""}If this account should
        see orders, ask for it to be added, then sign in again.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button href={routes.account}>Your account</Button>
        <form action={signOutAction}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </div>
    </div>
  );
}
