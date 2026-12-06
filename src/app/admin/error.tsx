"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";

/** The desk failed to render: say so, offer to try again. The frame stays. */
export default function AdminError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="space-y-4 py-12 text-center">
      <Heading as="h1" size="h2">
        The orders didn&rsquo;t load
      </Heading>
      <p>Please try again in a moment.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </Container>
  );
}
