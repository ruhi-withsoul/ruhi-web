import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Pill } from "@/components/ui/pill";
import type { Admin, Team } from "@/lib/db";
import { formatShortDate, todayInKolkata } from "@/lib/dates";
import { cn } from "@/lib/utils/cn";
import { ConfirmAction } from "./confirm-action";
import { InviteForm } from "./invite-form";
import {
  INVITE_STEPS,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  TEAM_INTRO,
} from "./messages";
import { teamLayoutClassName as layout } from "./team-layout";
import { cancelInviteAction, removeAdminAction } from "./team-actions";

/** "6 Dec", in India, from an ISO moment. */
function day(iso: string): string {
  return formatShortDate(todayInKolkata(new Date(iso)));
}

/**
 * The team page, given its data: who is on the team and who is invited,
 * and beside them (owners) how to invite someone, and what each role may
 * do. Owners can't be removed here, so the shop can't lose its own desk.
 */
export function TeamView({ me, team }: { me: Admin; team: Team | null }) {
  const isOwner = me.role === "owner";
  return (
    <div className={layout.page}>
      <header className={layout.intro}>
        <Eyebrow>Team</Eyebrow>
        <Heading as="h1" size="h2">
          Who can use the desk
        </Heading>
        <p>{isOwner ? TEAM_INTRO.owner : TEAM_INTRO.staff}</p>
      </header>

      <div className={layout.columns}>
        <div className={layout.people}>
          {team === null ? (
            <p role="alert">
              The team didn&rsquo;t load. Please refresh in a moment.
            </p>
          ) : (
            <>
              <PeopleGroup
                id="members-heading"
                title="On the team"
                count={team.members.length}
              >
                {team.members.map((member) => (
                  <Person
                    key={member.id}
                    name={member.name}
                    you={member.id === me.id}
                    detail={`${member.email} · since ${day(member.addedAt)}`}
                    tag={<Pill>{ROLE_LABELS[member.role]}</Pill>}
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
                  </Person>
                ))}
              </PeopleGroup>

              {team.invites.length > 0 && (
                <PeopleGroup
                  id="invites-heading"
                  title="Invited"
                  count={team.invites.length}
                  note="They join the first time they sign in with this email."
                >
                  {team.invites.map((invite) => (
                    <Person
                      key={invite.email}
                      name={invite.name}
                      invited
                      detail={`${invite.email} · invited ${day(invite.invitedAt)}`}
                    >
                      {isOwner && (
                        <ConfirmAction
                          label="Cancel invite"
                          question={`Cancel the invite for ${invite.name}?`}
                          confirmLabel="Yes, cancel"
                          action={cancelInviteAction.bind(null, invite.email)}
                        />
                      )}
                    </Person>
                  ))}
                </PeopleGroup>
              )}
            </>
          )}
        </div>

        <aside aria-label="About the team" className={layout.aside}>
          {isOwner && (
            <Card
              as="section"
              aria-labelledby="invite-heading"
              className={layout.card}
            >
              <Heading as="h2" size="h4" id="invite-heading">
                Invite someone
              </Heading>
              <ol className={layout.steps}>
                {INVITE_STEPS.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span aria-hidden="true" className={layout.stepNumber}>
                      {index + 1}
                    </span>
                    <span className="sr-only">Step {index + 1}: </span>
                    {step}
                  </li>
                ))}
              </ol>
              <InviteForm />
            </Card>
          )}

          <Card
            as="section"
            aria-labelledby="roles-heading"
            className={layout.card}
          >
            <Heading as="h2" size="h4" id="roles-heading">
              Roles
            </Heading>
            <dl className="space-y-3">
              {(["owner", "staff"] as const).map((role) => (
                <div key={role}>
                  <dt className="font-semibold text-(--heading)">
                    {ROLE_LABELS[role]}
                  </dt>
                  <dd className="text-small">{ROLE_DESCRIPTIONS[role]}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

/** A titled list of people in one bordered panel. */
function PeopleGroup({
  id,
  title,
  count,
  note,
  children,
}: {
  id: string;
  title: string;
  count: number;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <div className="space-y-1">
        <Heading as="h2" size="h4" id={id} className="flex items-center gap-2">
          {title}
          <span className={layout.count}>{count}</span>
        </Heading>
        {note && <p className="text-small">{note}</p>}
      </div>
      <ul className={layout.list}>{children}</ul>
    </section>
  );
}

/** One person: their initial, name and role, email and since when, action. */
function Person({
  name,
  you = false,
  invited = false,
  detail,
  tag,
  children,
}: {
  name: string;
  you?: boolean;
  /** Not signed in yet: a dashed, empty-looking initial. */
  invited?: boolean;
  detail: string;
  /** Beside the name, e.g. their role. */
  tag?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className={layout.row}>
      <span
        aria-hidden="true"
        className={cn(
          layout.avatar,
          invited
            ? "border border-dashed border-(--heading) text-(--heading)"
            : "bg-(--btn-bg) text-(--btn-fg)",
        )}
      >
        {name.trim().charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-(--heading)">{name}</span>
          {you && <span className="text-small">(you)</span>}
          {tag}
        </p>
        <p className="text-small wrap-break-word">{detail}</p>
      </div>
      {children && <div className={layout.action}>{children}</div>}
    </li>
  );
}
