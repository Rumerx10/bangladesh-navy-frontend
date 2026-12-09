import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The site's own font sizes (globals.css, "Type scale"). Unregistered, a
// `text-heading` would be read as a colour and knock out `text-pBlue`.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["2xs", "heading", "section-title", "page-title"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
