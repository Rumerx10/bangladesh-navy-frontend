import DOMPurify from "dompurify";
import parse from "html-react-parser";

export function sanitizer(description: string) {
  const text = DOMPurify.sanitize(description, {
    FORBID_TAGS: ["strong", "b", "em"],
  });
  return parse(text);
}

// Tags that end a run of text become a space, so paragraphs and list items
// don't run together; inline ones (strong, span…) just go.
const BREAKING_TAG =
  /<\/?(?:p|div|br|hr|li|ul|ol|h[1-6]|blockquote|pre|table|tr|td|th|figure|figcaption|section|article)\b[^>]*>/gi;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

/** `&amp;`, `&#39;`, `&#x2019;`… as the characters they stand for. */
const decodeEntities = (text: string) =>
  text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
    if (name[0] !== "#") return NAMED_ENTITIES[name.toLowerCase()] ?? entity;
    const code = /^#x/i.test(name)
      ? parseInt(name.slice(2), 16)
      : parseInt(name.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });

// Rich text from the TipTap editor carries per-run inline styles (color,
// font-size). Good for the editor, but a card excerpt should always look
// like the surrounding UI — so tags are stripped and only the text survives.
// The same on the server and in the browser, so it hydrates as is. The
// result is text: render it as text, never as HTML.
export function htmlToPlainText(html?: string): string {
  if (!html) return "";
  return decodeEntities(
    html
      .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, " ")
      .replace(BREAKING_TAG, " ")
      .replace(/<[^>]*>/g, "")
  )
    .replace(/\s+/g, " ")
    .trim();
}

// For full article bodies: keep the admin's semantic formatting (bold,
// italic, underline, lists, links, images, paragraph alignment) but drop
// per-run color/font-size so the article always inherits the page's own
// typography instead of whatever the editor happened to save — that's why
// `span` (the tag TipTap's Color/FontSize marks wrap text in) is deliberately
// left out of ALLOWED_TAGS: DOMPurify strips the tag and its style with it,
// keeping only the text. `style`/`class`/`data-*` stay allowed because `img`
// and `p` are the only tags that legitimately carry them here — `img` for
// the wrap/align/size the admin chose (see resizable-image.ts and the public
// `.image-wrap-*` rules in globals.css), `p` for text-align (incl. justify).
export function sanitizeRichText(html?: string): string {
  if (!html) return "";
  if (typeof window === "undefined") return html;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "ul",
      "ol",
      "li",
      "a",
      "img",
    ],
    ALLOWED_ATTR: [
      "href",
      "target",
      "rel",
      "src",
      "alt",
      "title",
      "style",
      "class",
      "data-width",
      "data-height",
      "data-wrap",
      "data-align",
    ],
  });
}
