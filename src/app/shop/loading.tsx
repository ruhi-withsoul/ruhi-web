import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

/** A quiet placeholder while a shop page loads: the heading's space, no spinner. */
export default function ShopLoading() {
  return (
    <Section tone="cream" className="py-20 sm:py-28">
      <Container width="narrow" className="flex flex-col items-center gap-5">
        <p role="status" className="sr-only">
          Loading
        </p>
        <div aria-hidden="true" className="h-5 w-5" />
        <div aria-hidden="true" className="h-14 w-2/3 rounded-brand bg-blush" />
        <div
          aria-hidden="true"
          className="h-6 w-full max-w-md rounded-brand bg-blush/60"
        />
      </Container>
    </Section>
  );
}
