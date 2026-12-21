import { ReactNode } from "react";

/** Text shown as a grey bar. The words are hidden but still laid out, so
 *  they wrap and take up exactly the room the real ones will. */
export const Ghost = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden
    className="animate-pulse rounded-md bg-primary/10 box-decoration-clone"
  >
    <span className="invisible">{children}</span>
  </span>
);

/** The same for one line of large text, with a slimmer bar: at that size the
 *  full-height ones of two lines would touch. */
export const GhostLine = ({ children }: { children: ReactNode }) => (
  <span aria-hidden className="relative inline-block align-top">
    <span className="invisible">{children}</span>
    <span className="absolute inset-x-0 inset-y-[15%] animate-pulse rounded-md bg-primary/10" />
  </span>
);
