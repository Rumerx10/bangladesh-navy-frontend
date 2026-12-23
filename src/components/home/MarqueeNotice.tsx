"use client";

import type { CSSProperties } from "react";
import { useGet } from "@/src/hooks/useGet";

interface INoticeList {
  name: string;
}

/** Seconds of travel per character: about 45px a second on desktop, slow
 *  enough to read a notice as it passes. Timing by length rather than by number
 *  of notices keeps long ones from rushing. */
const SECONDS_PER_CHARACTER = 0.2;
/** Stands in for the space around each notice, in characters. */
const GAP_CHARACTERS = 9;
const MIN_DURATION = 28;

const MarqueeNotice = () => {
  const { data, isLoading } = useGet<INoticeList[]>("/notice/list", [
    "notice-list-marquee",
  ]);

  const notices = Array.isArray(data?.data) ? data.data : [];

  const characters = notices.reduce(
    (total, notice) => total + notice.name.length + GAP_CHARACTERS,
    0
  );
  const duration = Math.max(
    MIN_DURATION,
    Math.round(characters * SECONDS_PER_CHARACTER)
  );

  // While loading, the strip holds its place, so the header doesn't grow and
  // push the page down when the notices arrive.
  if (!isLoading && notices.length === 0) return null;

  const track = notices.map((notice, index) => (
    // 👇 tighter gap on mobile, original on sm+
    <span key={index} className="px-4 sm:px-10">
      {notice.name}
    </span>
  ));

  return (
    // 👇 slightly slimmer strip on mobile. Painted in the header band's
    // shade (it follows the bar as that changes); the inset line keeps it
    // distinct from the bar above.
    <div className="bg-nav-band text-nav-ink py-1.5 sm:py-2 overflow-hidden flex items-center shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]">
      <div className="container px-3 sm:px-4 flex items-center">
        <span className="font-bold text-xs sm:text-sm shrink-0 mr-2 sm:mr-4 bg-nav-wash-strong px-2 sm:px-3 py-1 rounded">
          NOTICE
        </span>
        <div
          // 👇 smaller text + normal tracking on mobile
          className="marquee-pause-on-hover flex-1 overflow-hidden relative flex text-xs sm:text-sm tracking-normal sm:tracking-wider font-medium"
          style={
            {
              "--marquee-duration": `${duration}s`,
            } as CSSProperties
          }
        >
          {isLoading ? (
            <div
              role="status"
              aria-label="Loading notices"
              className="mx-4 my-0.5 h-3 w-full max-w-60 animate-pulse rounded bg-nav-ink/20 sm:mx-10 sm:h-4 sm:max-w-md"
            />
          ) : (
            <>
              <div className="animate-marquee shrink-0 whitespace-nowrap">
                {track}
              </div>
              <div
                aria-hidden
                className="animate-marquee-follow absolute top-0 left-0 shrink-0 whitespace-nowrap"
              >
                {track}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarqueeNotice;
