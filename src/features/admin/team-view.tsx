import type { ReactNode } from "react";
import { Heading } from "@/components/ui/heading";
import { Pill } from "@/components/ui/pill";
import type { Admin, Team } from "@/lib/db";
import { formatShortDate, todayInKolkata } from "@/lib/dates";
import { ConfirmAction } from "./confirm-action";
import { InviteForm } from "./invite-form";
import { ROLE_LABELS } from "./messages";
import { cancelInviteAction, removeAdminAction } from "./team-actions";

/** "6 Dec", in India, from an ISO moment. */
function day(iso: string): string {
  return formatShortDate(todayInKolkata(new Date(iso)));
}

/**
 * The team page, given its data. Everyone on the team sees who is on it;
 * owners also invite people and remove staff. Owners can't be removed
 * here, so the shop can't lose its own desk.
 */
export function TeamView({ me, team }: { me: Admin; team: Team | null }) {
  const isOwner = me.role === "owner";
  return (
    <div className="mx-auto max-w-3xl space-y-10 lining-nums">
      <div className="space-y-2">
        <Heading as="h1" size="h2">
          The team
        </Heading>
        <p>
          {isOwner
            ? "Everyone here can see and change orders. Invite someone with the email they sign in with."
            : "Everyone here can see and change orders. Ask an owner to invite or remove someone."}
        </p>
      </div>

      {isOwner && (
        <section aria-labelledby="invite-heading" className="space-y-4">
          <Heading as="h2" size="h4" id="invite-heading">
            Invite someone
          </Heading>
          <InviteForm />
        </section>
      )}

      {team === null ? (
        <p role="alert">
          The team didn&rsquo;t load. Please refresh in a moment.
        </p>
      ) : (
        <>
          <section aria-labelledby="members-heading" className="space-y-4">
            <Heading as="h2" size="h4" id="members-heading">
              On the team ({team.members.length})
            </Heading>
            <ul className="divide-y divide-(--rule) border-y border-(--rule)">
              {team.members.map((member) => (
                <Row
                  key={member.id}
                  name={
                    member.id === me.id ? `${member.name} (you)` : member.name
                  }
                  email={member.email}
                  tag={ROLE_LABELS[member.role]}
                  when={`Since ${day(member.addedAt)}`}
                >
                  {isOwner &&
                    member.role === "staff" &&
                    member.id !== me.id && (
                      <ConfirmAction
                        label="Remove"
                        question={`Remove ${member.name}?`}
                        confirmLabel="Yes, remove"
                        action={removeAdminAction.bind(null, member.id)}
                      />
                    )}
                </Row>
              ))}
            </ul>
          </section>

          {team.invites.length > 0 && (
            <section aria-labelledby="invites-heading" className="space-y-4">
              <Heading as="h2" size="h4" id="invites-heading">
                Waiting to sign in ({team.invites.length})
              </Heading>
              <ul className="divide-y divide-(--rule) border-y border-(--rule)">
                {team.invites.map((invite) => (
                  <Row
                    key={invite.email}
                    name={invite.name}
                    email={invite.email}
                    tag="Invited"
                    when={`Invited ${day(invite.invitedAt)}`}
                  >
                    {isOwner && (
                      <ConfirmAction
                        label="Cancel invite"
                        question={`Cancel the invite for ${invite.name}?`}
                        confirmLabel="Yes, cancel"
                        action={cancelInviteAction.bind(null, invite.email)}
                      />
                    )}
                  </Row>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Row({
  name,
  email,
  tag,
  when,
  children,
}: {
  name: string;
  email: string;
  tag: string;
  when: string;
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{name}</span>
          <Pill>{tag}</Pill>
        </p>
        <p className="text-small break-all">{email}</p>
        <p className="text-small">{when}</p>
      </div>
      {children}
    </li>
  );
}
