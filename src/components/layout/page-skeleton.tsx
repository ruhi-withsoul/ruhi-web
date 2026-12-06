import { LoadingStatus } from "@/components/layout/loading-status";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SkeletonLine } from "@/components/ui/skeleton-line";

/**
 * A CMS page (about, contact, ...) before it arrives: a heading and a few
 * lines. Its sections vary, so this stays plain. Shown on a client
 * navigation while the (static) page loads; direct visits get the full
 * page, already rendered.
 */
export function PageSkeleton() {
  return (
    <Section tone="cream">
      <Container>
        <LoadingStatus label="Loading the page…">
          <div className="max-w-prose space-y-4">
            <SkeletonLine text="text-h1" className="w-2/3" />
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-full" />
            <SkeletonLine className="w-1/2" />
          </div>
        </LoadingStatus>
      </Container>
    </Section>
  );
}
