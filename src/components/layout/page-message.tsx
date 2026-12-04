import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { MessageBody, type MessageBodyProps } from "./message-body";

/** A short centred message as a whole page: placeholders, not found, errors. */
export function PageMessage(props: MessageBodyProps) {
  return (
    <Section tone="cream" className="py-20 sm:py-28">
      <Container width="narrow">
        <MessageBody {...props} />
      </Container>
    </Section>
  );
}
