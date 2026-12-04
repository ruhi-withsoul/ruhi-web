"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Image as ImageData } from "@/lib/cms";
import { cn } from "@/lib/utils/cn";
import { SOLD_OUT_IMAGE, SoldOutOverlay } from "./sold-out-overlay";

type ProductGalleryProps = {
  images: readonly ImageData[];
  /** The product's name, to label the gallery. */
  name: string;
  soldOut?: boolean;
};

/*
 * The track is the full width of its column: the page container on phones
 * (minus 32px gutters), at most half of it from md. `sizes` must match.
 */
const SIZES =
  "(min-width: 1610px) calc(19.4vw + 410px), (min-width: 768px) 45vw, 100vw";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Product photos on a CSS scroll-snap track: swipe on phones (dots below),
 * thumbnails from lg. The track takes focus and answers ←/→; dots and
 * thumbnails are buttons. The first image is the LCP element and loads at
 * once; the rest load lazily as they near view. Alt text comes from the CMS.
 */
export function ProductGallery({
  images,
  name,
  soldOut = false,
}: ProductGalleryProps) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = images.length;
  const many = count > 1;

  function show(next: number) {
    const element = track.current;
    if (!element) return;
    const target = Math.max(0, Math.min(count - 1, next));
    element.scrollTo({
      left: target * element.clientWidth,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    setIndex(target);
  }

  // Follow swipes: the slide nearest the left edge is the current one.
  function onScroll() {
    const element = track.current;
    if (!element || element.clientWidth === 0) return;
    setIndex(Math.round(element.scrollLeft / element.clientWidth));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") show(index + 1);
    else if (event.key === "ArrowLeft") show(index - 1);
    else if (event.key === "Home") show(0);
    else if (event.key === "End") show(count - 1);
    else return;
    event.preventDefault();
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`${name}, photos`}
      data-gallery=""
    >
      <div className="relative">
        <div
          ref={track}
          onScroll={many ? onScroll : undefined}
          onKeyDown={many ? onKeyDown : undefined}
          tabIndex={many ? 0 : undefined}
          aria-label={many ? "Photos. Swipe, or use the arrow keys" : undefined}
          data-gallery-track=""
          className={cn(
            "flex aspect-4/5 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-brand bg-blush",
            "scrollbar-none",
          )}
        >
          {images.map((image, i) => (
            <div
              key={image.url}
              role={many ? "group" : undefined}
              aria-roledescription={many ? "slide" : undefined}
              aria-label={many ? `${i + 1} of ${count}` : undefined}
              className="relative w-full shrink-0 snap-start"
            >
              <Image
                src={image.url}
                alt={image.alt}
                fill
                sizes={SIZES}
                {...(i === 0
                  ? { preload: true, fetchPriority: "high", loading: "eager" }
                  : { loading: "lazy" })}
                className={cn("object-cover", soldOut && SOLD_OUT_IMAGE)}
              />
            </div>
          ))}
        </div>
        {soldOut && <SoldOutOverlay />}
      </div>

      {many && (
        <>
          {/* Phones and tablets: dots. Each is a 44px button. */}
          <div className="mt-2 flex justify-center lg:hidden">
            {images.map((image, i) => (
              <button
                key={image.url}
                type="button"
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === index || undefined}
                onClick={() => show(i)}
                className="group inline-flex size-11 items-center justify-center rounded-full"
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full border border-(--heading) transition-colors duration-(--duration-fast) group-aria-[current=true]:bg-(--heading)"
                />
              </button>
            ))}
          </div>

          {/* Desktop: thumbnails. */}
          <div className="mt-4 hidden gap-3 lg:flex">
            {images.map((image, i) => (
              <button
                key={image.url}
                type="button"
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === index || undefined}
                onClick={() => show(i)}
                className={cn(
                  "relative aspect-4/5 w-20 overflow-hidden rounded-brand border bg-blush",
                  i === index ? "border-(--heading)" : "border-(--rule)",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className={cn("object-cover", soldOut && SOLD_OUT_IMAGE)}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
