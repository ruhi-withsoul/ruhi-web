"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens } from "@/config/motion";

type RevealProps = {
  children: ReactNode;
  /** Seconds to wait after entering view, for gentle staggering. */
  delay?: number;
  className?: string;
};

/**
 * Subtle fade-and-rise when scrolled into view, once. The general
 * animation primitive: use it rather than calling `motion` directly. (Bloom
 * is the other, for botanical drawings.)
 *
 * Reduced motion is handled in CSS (`[data-reveal]` in globals.css) rather
 * than with useReducedMotion, so server and client HTML match and content is
 * visible from first paint. Don't wrap the LCP element (hero image/heading).
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: motionTokens.duration.slow,
        ease: motionTokens.ease,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
