import { ArchFrame } from "@/components/brand/arch-frame";
import { LoadingStatus } from "@/components/layout/loading-status";
import { ARCH_SIZE, FirstScreen } from "@/components/sections/first-screen";
import { heroClassName } from "@/components/sections/hero-layout";
import { eyebrowClassName } from "@/components/ui/eyebrow";
import { headingClassName } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { SkeletonLine } from "@/components/ui/skeleton-line";
import { cn } from "@/lib/utils/cn";

/** Bars centred on phones, as the hero's text is; left beside the arch. */
const BAR = "mx-auto split:mx-0";

/**
 * A CMS page (about, contact, ...) before it arrives: its hero, which
 * fills the first screen, so the footer stays out of view until the page
 * is in. Shown on a client navigation while the (static) page loads;
 * direct visits get the full page, already rendered.
 */
export function PageSkeleton() {
  return (
    <Section tone="cream">
      <LoadingStatus label="Loading the page…">
        <FirstScreen
          picture={
            <ArchFrame ratio="4/5" outline className={ARCH_SIZE}>
              <Skeleton block className="size-full" />
            </ArchFrame>
          }
        >
          <SkeletonLine
            text={cn(eyebrowClassName, heroClassName.eyebrow)}
            className={cn(BAR, "w-24")}
          />
          <SkeletonLine
            text={headingClassName("display", heroClassName.heading)}
            className={cn(BAR, "w-3/4")}
          />
          <div className={heroClassName.body}>
            <SkeletonLine className={cn(BAR, "w-full")} />
            <SkeletonLine className={cn(BAR, "w-2/3")} />
          </div>
          <div className={heroClassName.actions}>
            <Skeleton block className="h-11 w-44" />
          </div>
        </FirstScreen>
      </LoadingStatus>
    </Section>
  );
}
