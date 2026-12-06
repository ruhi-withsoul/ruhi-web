import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { NotOnTeam } from "@/features/admin/not-on-team";
import { TeamSkeleton } from "@/features/admin/team-skeleton";
import { TeamView } from "@/features/admin/team-view";
import { getAdmin, getCurrentAccount, getTeam } from "@/lib/db";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Team",
  robots: { index: false, follow: false },
};

/**
 * Who is on the Ruhi team. Owners invite people by email and remove staff;
 * staff see the list. The database decides (supabase/migrations/
 * *_admin_team.sql); this page only chooses what to show.
 */
export default function TeamPage() {
  return (
    <Container className="py-6 sm:py-8">
      <Suspense fallback={<TeamSkeleton />}>
        <TeamContent />
      </Suspense>
    </Container>
  );
}

async function TeamContent() {
  const account = await getCurrentAccount();
  if (!account) redirect(routes.signInThen(routes.adminTeam));
  const admin = await getAdmin(account);
  if (!admin) return <NotOnTeam email={account.email} />;
  return <TeamView me={admin} team={await getTeam()} />;
}
