// The portrait's flight between a leader's card and the message view. Both
// frames crop the photo the same way (object-cover, 4:5, from the top), so a
// copy laid out at one frame and moved with transform lands exactly on the
// other.

export type Box = { left: number; top: number; width: number; height: number };

/** Where the flight starts: the card's frame as measured at the click. */
export interface FlightStart {
  box: Box;
  src: string;
  radius: number;
  /** How much bigger than its frame the photo is drawn (the hover zoom). */
  zoom: number;
}

export const boxOf = (el: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top, width, height };
};

export const radiusOf = (el: Element) =>
  parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;

export const onScreen = (el: Element) => {
  const rect = el.getBoundingClientRect();
  return (
    rect.width > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < window.innerHeight &&
    rect.left < window.innerWidth
  );
};

/** Measures a card's portrait frame for the flight, or nothing when there's
 *  no photo to fly. */
export const startFrom = (frame: HTMLElement): FlightStart | undefined => {
  const img = frame.querySelector("img");
  if (!img) return undefined;
  const box = boxOf(frame);
  const drawn = img.getBoundingClientRect().width;
  return {
    box,
    src: img.currentSrc || img.src,
    radius: radiusOf(frame),
    zoom: box.width ? drawn / box.width : 1,
  };
};

/** The flying copy, laid out at `box` (the bigger end of the flight, so it
 *  stays sharp) above the message view, and moved only with transform. */
export const flyingCopy = (src: string, box: Box, radius: number) => {
  const frame = document.createElement("div");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, {
    position: "fixed",
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    zIndex: "70",
    overflow: "hidden",
    borderRadius: `${radius}px`,
    pointerEvents: "none",
    transformOrigin: "0 0",
    willChange: "transform",
    boxShadow: "0 30px 60px -20px rgb(0 0 0 / 0.5)",
  });
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  Object.assign(img.style, {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "top",
  });
  frame.append(img);
  document.body.append(frame);
  return { frame, img };
};

/** The transform that puts a copy laid out at `at` onto `onto`. */
export const placeOnto = (at: Box, onto: Box) =>
  `translate(${onto.left - at.left}px, ${onto.top - at.top}px) scale(${onto.width / at.width}, ${onto.height / at.height})`;

/** Resolves once `img` has something to show, or after 1.5s at most. */
export const loaded = (img: HTMLImageElement | null) =>
  !img || (img.complete && img.naturalWidth > 0)
    ? Promise.resolve()
    : Promise.race([
        img.decode().catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
