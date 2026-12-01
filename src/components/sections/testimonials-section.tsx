import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { staggerDelay } from "@/config/motion";
import { cn } from "@/lib/utils/cn";
import { SectionIntro } from "./section-intro";
import type { SectionProps } from "./types";

/**
 * Kind words from customers. SectionRenderer leaves it out until there is
 * at least one real testimonial.
 */
export function TestimonialsSection({
  section,
  headingId,
}: SectionProps<"testimonials">) {
  const { heading, testimonials } = section;

  return (
    <Container>
      <Reveal>
        <SectionIntro heading={heading} headingId={headingId} align="center" />
      </Reveal>
      <ul
        role="list"
        className={cn(
          "mx-auto mt-10 grid gap-10",
          testimonials.length === 1 && "max-w-2xl",
          testimonials.length === 2 && "max-w-4xl md:grid-cols-2",
          testimonials.length >= 3 && "md:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {testimonials.map((testimonial, index) => (
          <li key={testimonial.id}>
            <Reveal delay={staggerDelay(index)}>
              <figure className="text-center">
                <blockquote className="font-body text-h4 font-medium italic">
                  <p>“{testimonial.quote}”</p>
                </blockquote>
                <figcaption className="mt-4">
                  <Eyebrow>
                    {testimonial.name}
                    {testimonial.place && ` · ${testimonial.place}`}
                  </Eyebrow>
                </figcaption>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </Container>
  );
}
