/** Admins number steps by hand ("Step 2 · Select"), sometimes in the title as
 * well. The page and the video number steps themselves, so a leading
 * "Step N" and its separator are dropped; anything else stays as entered. */
const STEP_PREFIX = /^\s*step\s*\d+\s*[·•:.|\-–—]?\s*/i;

export const stripStepPrefix = (text: string) =>
  text.replace(STEP_PREFIX, "").trim() || text.trim();

/** Extra-field values that are plainly an email, phone or URL become links. */
export const detailHref = (value: string) => {
  const trimmed = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return `mailto:${trimmed}`;
  if (/^https?:\/\/\S+$/i.test(trimmed)) return trimmed;
  const digits = trimmed.match(/\d/g)?.length ?? 0;
  if (/^\+?[\d\s()-]+$/.test(trimmed) && digits >= 7) {
    return `tel:${trimmed.replace(/[\s()-]/g, "")}`;
  }
  return undefined;
};
