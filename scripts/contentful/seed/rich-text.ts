/**
 * Builders for Contentful rich text documents in the seed, limited to the
 * node types the content model allows (headings 2–3, paragraphs, lists,
 * links, bold).
 */

export type RichTextDocument = {
  nodeType: "document";
  data: object;
  content: object[];
};

/** A run of text: plain, bold, or a link. */
export type Inline = string | { bold: string } | { link: string; text: string };

const text = (value: string, bold = false) => ({
  nodeType: "text",
  value,
  marks: bold ? [{ type: "bold" }] : [],
  data: {},
});

function inline(part: Inline): object {
  if (typeof part === "string") return text(part);
  if ("bold" in part) return text(part.bold, true);
  return {
    nodeType: "hyperlink",
    data: { uri: part.link },
    content: [text(part.text)],
  };
}

/** A paragraph of text runs. */
export const p = (...parts: Inline[]) => ({
  nodeType: "paragraph",
  data: {},
  content: parts.map(inline),
});

/** A part heading (Heading 2 in the editor). */
export const h2 = (value: string) => ({
  nodeType: "heading-2",
  data: {},
  content: [text(value)],
});

const list =
  (nodeType: "unordered-list" | "ordered-list") =>
  (...items: (Inline | Inline[])[]) => ({
    nodeType,
    data: {},
    content: items.map((item) => ({
      nodeType: "list-item",
      data: {},
      content: [p(...(Array.isArray(item) ? item : [item]))],
    })),
  });

export const ul = list("unordered-list");
export const ol = list("ordered-list");

export const doc = (...content: object[]): RichTextDocument => ({
  nodeType: "document",
  data: {},
  content,
});

/** Plain paragraphs, e.g. a product description. */
export const paragraphs = (...texts: string[]) =>
  doc(...texts.map((value) => p(value)));
