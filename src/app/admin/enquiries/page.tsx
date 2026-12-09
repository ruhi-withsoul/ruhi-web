import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { DeskSkeleton } from "@/features/admin/desk-skeleton";
import { EnquiryDeskView } from "@/features/admin/enquiry-desk-view";
import { NotOnTeam } from "@/features/admin/not-on-team";
import {
  normaliseEnquiryRef,
  parseEnquiryFilter,
  parseEnquirySearch,
} from "@/features/admin/search";
import {
  getAdmin,
  getCurrentAccount,
  getEnquiry,
  getEnquiryCounts,
  listEnquiries,
} from "@/lib/db";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Enquiries",
  robots: { index: false, follow: false },
};

/**
 * Wedding and large-order enquiries, for the Ruhi team: searchable by ref,
 * name, town or pincode, with buttons to mark them replied, booked or
 * closed, and private notes. Row level security decides who sees what.
 *
 * URL: ?status=<tab>&q=<search>&enquiry=<ref>.
 */
export default function EnquiriesPage({
  searchParams,
}: PageProps<"/admin/enquiries">) {
  return (
    <Container className="py-6 sm:py-8">
      <Suspense
        fallback={<DeskSkeleton label="Loading enquiries…" overview={false} />}
      >
        <Desk searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Desk({
  searchParams,
}: {
  searchParams: PageProps<"/admin/enquiries">["searchParams"];
}) {
  const account = await getCurrentAccount();
  if (!account) redirect(routes.signInThen(routes.adminEnquiries));
  const admin = await getAdmin(account);
  if (!admin) return <NotOnTeam email={account.email} />;

  const params = await searchParams;
  const filter = parseEnquiryFilter(params.status);
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const search = parseEnquirySearch(q);
  // A ref search opens that enquiry straight away.
  const openRef =
    (typeof params.enquiry === "string"
      ? normaliseEnquiryRef(params.enquiry)
      : null) ?? (search && "ref" in search ? search.ref : null);

  const [counts, list, enquiry] = await Promise.all([
    getEnquiryCounts(),
    listEnquiries(filter, search),
    openRef ? getEnquiry(openRef) : null,
  ]);
  return (
    <EnquiryDeskView
      filter={filter}
      q={q}
      openRef={openRef}
      counts={counts}
      list={list}
      enquiry={enquiry}
    />
  );
}
