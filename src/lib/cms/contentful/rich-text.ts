import { z } from "zod";
import { LINK_URL_PATTERN } from "@/config/patterns";
import type {
  RichText,
  RichTextBlock,
  RichTextInline,
  RichTextSpan,
} from "../types";

/** A Contentful rich text node, loosely: we read only what we render. */
type RawNode = {
  nodeType: string;
  value?: string;
  marks?: { type: string }[];
  data?: { uri?: string };
  content?: RawNode[];
};

const rawNodeSchema: z.ZodType<RawNode> = z.lazy(() =>
  z.object({
    nodeType: z.string(),
    value: z.string().optional(),
    marks: z.array(z.object({ type: z.string() })).optional(),
    data: z.object({ uri: z.string().optional() }).optional(),
    content: z.array(rawNodeSchema).optional(),
  }),
);

export const richTextDocumentSchema = rawNodeSchema.refine(
  (node) => node.nodeType === "document",
  "Expected a rich text document",
);

function spans(node: RawNode): RichTextSpan[] {
  if (node.nodeType === "text") {
    if (!node.value) return [];
    const marks = new Set(node.marks?.map((mark) => mark.type));
    return [
      {
        type: "text",
        value: node.value,
        ...(marks.has("bold") && { bold: true }),
        ...(marks.has("italic") && { italic: true }),
      },
    ];
  }
  // Any other inline (e.g. a link inside a link): keep its words, drop the wrapper.
  return (node.content ?? []).flatMap(spans);
}

function inlines(nodes: RawNode[] = []): RichTextInline[] {
  return nodes.flatMap((node): RichTextInline[] => {
    if (node.nodeType === "hyperlink") {
      const href = node.data?.uri;
      const children = spans(node);
      // An unsafe or odd URL becomes plain text rather than a link.
      return href && LINK_URL_PATTERN.test(href)
        ? [{ type: "link", href, children }]
        : children;
    }
    return spans(node);
  });
}

const HEADING_LEVEL: Record<string, 3 | 4> = {
  "heading-1": 3,
  "heading-2": 3,
  "heading-3": 3,
  "heading-4": 4,
  "heading-5": 4,
  "heading-6": 4,
};

function blocks(nodes: RawNode[] = []): RichTextBlock[] {
  return nodes.flatMap((node): RichTextBlock[] => {
    const level = HEADING_LEVEL[node.nodeType];
    if (level)
      return [{ type: "heading", level, children: inlines(node.content) }];

    switch (node.nodeType) {
      case "paragraph": {
        const children = inlines(node.content);
        // The editor always leaves an empty trailing paragraph.
        return children.length > 0 ? [{ type: "paragraph", children }] : [];
      }
      case "unordered-list":
      case "ordered-list":
        return [
          {
            type: "list",
            ordered: node.nodeType === "ordered-list",
            // A list item holds paragraphs; flatten them into one line.
            items: (node.content ?? [])
              .map((item) =>
                (item.content ?? [])
                  .filter((child) => child.nodeType === "paragraph")
                  .flatMap((child) => inlines(child.content)),
              )
              .filter((item) => item.length > 0),
          },
        ];
      case "blockquote":
        return blocks(node.content);
      default:
        // hr, embedded entries/assets, tables: not enabled in the editor.
        return [];
    }
  });
}

/** Convert a Contentful rich text document to the site's RichText tree. */
export function toRichText(document: RawNode): RichText {
  return blocks(document.content);
}
