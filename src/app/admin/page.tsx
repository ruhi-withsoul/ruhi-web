import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { DeskSkeleton } from "@/features/admin/desk-skeleton";
import { DeskView } from "@/features/admin/desk-view";
import { DUE_SOON_DAYS } from "@/features/admin/due";
import { NotOnTeam } from "@/features/admin/not-on-team";
import { parseFilter, parseSearch } from "@/features/admin/search";
import { normaliseRef } from "@/features/checkout/ref";
import {
  getAdmin,
  getCurrentAccount,
  getEnquiryCounts,
  getOrder,
  getOrderOverview,
  listOrders,
} from "@/lib/db";
import { todayInKolkata } from "@/lib/dates";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

/**
 * The orders desk, for the Ruhi team: every order, searchable by ref,
 * name, town or pincode, with buttons to confirm, deliver or cancel. The
 * database decides who sees what (row level security); this page only
 * chooses what to show. Everything reads the session, so it streams in
 * behind Suspense; src/proxy.ts refreshes the session first.
 *
 * URL: ?status=<tab>&q=<search>&order=<ref>. On phones the list and the
 * open order take turns; from lg they sit side by side.
 */
export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Container className="py-6 sm:py-8">
      <Suspense fallback={<DeskSkeleton />}>
        <Desk searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Desk({
  searchParams,
}: {
  searchParams: PageProps<"/admin">["searchParams"];
}) {
  const account = await getCurrentAccount();
  if (!account) redirect(routes.signInThen(routes.admin));
  const admin = await getAdmin(account);
  if (!admin) return <NotOnTeam email={account.email} />;

  const params = await searchParams;
  const filter = parseFilter(params.status);
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const search = parseSearch(q);
  // A ref search opens that order straight away.
  const openRef =
    (typeof params.order === "string" ? normaliseRef(params.order) : null) ??
    (search && "ref" in search ? search.ref : null);
  const today = todayInKolkata();

  const [overview, list, order, enquiries] = await Promise.all([
    getOrderOverview(today, DUE_SOON_DAYS),
    listOrders(filter, search),
    openRef ? getOrder(openRef) : null,
    getEnquiryCounts(),
  ]);
  return (
    <DeskView
      adminName={admin.name}
      now={new Date()}
      today={today}
      filter={filter}
      q={q}
      openRef={openRef}
      overview={overview}
      list={list}
      order={order}
      newEnquiries={enquiries?.new ?? 0}
    />
  );
}
