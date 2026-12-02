import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

/** The arch fills the space it is given: full width, or full height at 4:5. */
export const ARCH_SIZE =
  "w-[min(100cqw-3rem,(100cqh-1.5rem)*0.8)] split:w-[min(100cqw,(100cqh-1.5rem)*0.8)] lg:split:w-[min(100cqw,(100cqh-3rem)*0.8)]";

type FirstScreenProps = {
  /** The text and buttons. */
  children: ReactNode;
  /** An arch, sized with ARCH_SIZE. */
  picture: ReactNode;
};

/**
 * A page opening that fills exactly one screen, under the header. Landscape
 * screens put text beside an arch that stands on a hairline floor; phones
 * and portrait tablets put the text first, so the main button is always in
 * view, and the arch takes the height that is left.
 */
export function FirstScreen({ children, picture }: FirstScreenProps) {
  return (
    <div className="flex min-h-(--first-screen) flex-col border-b border-(--rule)">
      <Container className="flex flex-1 flex-col split:flex-row">
        <div className="py-6 text-center sm:py-10 split:w-1/2 split:self-center split:pr-8 split:text-left lg:split:pr-12 short:split:w-3/5 short:split:py-4">
          {children}
        </div>
        <div className="relative min-h-32 flex-1">
          {/* A size container: the arch measures itself against it. */}
          <div className="[container-type:size] absolute inset-0 flex items-end justify-center split:justify-end">
            {picture}
          </div>
        </div>
      </Container>
    </div>
  );
}
