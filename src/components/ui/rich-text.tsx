import Link from "next/link";
import type { ReactNode } from "react";
import type { RichText as RichTextData, RichTextInline } from "@/lib/cms";
import { opensInNewTab } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";
import { Heading } from "./heading";

const LINK_CLASS =
  "font-semibold text-(--heading) underline underline-offset-4";

function Inline({ nodes }: { nodes: readonly RichTextInline[] }) {
  return nodes.map((node, index): ReactNode => {
    if (node.type === "link") {
      const children = <Inline nodes={node.children} />;
      if (node.href.startsWith("/")) {
        return (
          <Link key={index} href={node.href} className={LINK_CLASS}>
            {children}
          </Link>
        );
      }
      const newTab = opensInNewTab(node.href);
      return (
        <a
          key={index}
          href={node.href}
          className={LINK_CLASS}
          {...(newTab && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {children}
        </a>
      );
    }
    let text: ReactNode = node.value;
    if (node.italic) text = <em>{text}</em>;
    if (node.bold) text = <strong className="font-bold">{text}</strong>;
    return <span key={index}>{text}</span>;
  });
}

/**
 * CMS rich text in our type styles: paragraphs in body text, headings
 * through <Heading>, lists with maroon markers. Only the node types the
 * CMS model allows exist (see RichTextBlock).
 */
export function RichText({
  content,
  className,
}: {
  content: RichTextData;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      {content.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={index}>
                <Inline nodes={block.children} />
              </p>
            );
          case "heading":
            return (
              <Heading key={index} as={`h${block.level}`} size="h4">
                <Inline nodes={block.children} />
              </Heading>
            );
          case "list": {
            const List = block.ordered ? "ol" : "ul";
            return (
              <List
                key={index}
                className={cn(
                  "space-y-1 pl-6 marker:text-(--heading)",
                  block.ordered ? "list-decimal" : "list-disc",
                )}
              >
                {block.items.map((item, i) => (
                  <li key={i}>
                    <Inline nodes={item} />
                  </li>
                ))}
              </List>
            );
          }
        }
      })}
    </div>
  );
}
