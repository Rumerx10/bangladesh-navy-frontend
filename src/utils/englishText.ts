import * as Yup from "yup";
import { htmlToPlainText } from "./sanitize";

// Any letter, digit or mark from a script other than Latin: Bangla text and
// Bangla digits, on their own or mixed in with English words. Punctuation and
// symbols (°, –, ’, ²) belong to no script and pass, as do Greek letters,
// which turn up in units and formulas.
const NON_ENGLISH_CHARACTER =
  /(?![\p{Script=Latin}\p{Script=Greek}\p{Script=Common}\p{Script=Inherited}])[\p{L}\p{M}\p{N}]/u;

const isEnglish = (text?: string | null) =>
  !text || !NON_ENGLISH_CHARACTER.test(text);

const message = (label: string) =>
  `${label} must be in English. Remove any Bangla characters`;

/**
 * Schema for a field labelled "(English)". Trimmed, so spaces alone count as
 * empty for `.required()`; add `.required()`, `.max()` or `.default()` to it
 * like any other string.
 */
export const englishText = (label: string) =>
  Yup.string()
    .trim()
    .test("english-only", message(label), (value) => isEnglish(value));

/** The same for a text editor's HTML: only its words are checked, not links
 * or image addresses. */
export const englishRichText = (label: string) =>
  Yup.string().test("english-only", message(label), (value) =>
    isEnglish(htmlToPlainText(value))
  );

/** A text editor holding only spaces or blank lines still has HTML in it
 * ("<p> </p>"), which `.required()` accepts. Images count as content. */
export const hasRichText = (html?: string | null) =>
  !!html && (/<img\b/i.test(html) || htmlToPlainText(html) !== "");
