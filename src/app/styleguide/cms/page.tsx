import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { env } from "@/config/env";
import { getPage } from "@/lib/cms";

export const metadata: Metadata = {
  title: "CMS proof",
  robots: { index: false, follow: false },
};

/**
 * Temporary (Phase 2): the home page's sections as raw JSON, to prove the
 * content layer end to end. Real section renderers arrive in Phase 3.
 */
export default function CmsProofPage() {
  // Dev and preview only, like /styleguide.
  if (env.VERCEL_ENV === "production") notFound();

  return (
    <main>
      <Section tone="cream" className="py-14 sm:py-20">
        <Container className="space-y-6">
          <Eyebrow>Styleguide · CMS</Eyebrow>
          <Heading as="h1">getPage(&quot;home&quot;)</Heading>
          <Suspense fallback={<p>Loading from Contentful…</p>}>
            <HomeJson />
          </Suspense>
        </Container>
      </Section>
    </main>
  );
}

async function HomeJson() {
  // Read at request time, so builds (and CI) never call Contentful for it.
  await connection();
  const page = await getPage("home");
  if (!page) {
    return <p>No published page with the slug “home”. Run pnpm cms:seed.</p>;
  }
  return (
    <pre className="overflow-x-auto rounded-brand border border-(--rule) bg-blush p-4 text-small">
      {JSON.stringify(page.sections, null, 2)}
    </pre>
  );
}
