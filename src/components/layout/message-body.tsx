import type { ReactNode } from "react";
import { RoundBotanical } from "@/components/brand/round-botanical";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Heading } from "@/components/ui/heading";

export type MessageBodyProps = {
  eyebrow?: string;
  heading: string;
  children: ReactNode;
  /** Buttons under the text, e.g. back to the shop and WhatsApp. */
  actions?: ReactNode;
  /** A round picture above; a flowering plant by default. */
  illustration?: ReactNode;
};

/** A short centred message: picture, heading, a few lines, buttons. */
export function MessageBody({
  eyebrow,
  heading,
  children,
  actions,
  illustration = <RoundBotanical index={2} />,
}: MessageBodyProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {illustration}
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading as="h1">{heading}</Heading>
      <div className="max-w-prose space-y-3">{children}</div>
      {actions && (
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          {actions}
        </div>
      )}
    </div>
  );
}
