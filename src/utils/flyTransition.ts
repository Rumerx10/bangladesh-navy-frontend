// The "fly" transition between a card and the view it opens (leadership
// messages, news stories): a copy of the card's photo, laid out at the bigger
// end of the flight so it stays sharp, moved only with transform, and landing
// exactly on the other frame. Both frames must crop the photo alike: the same
// aspect ratio, object-fit: cover and object-position.

import type { Swiper as SwiperType } from "swiper/types";

export type Box = { left: number; top: number; width: number; height: number };

/** Corner radii: top left, top right, bottom right, bottom left. */
export type Radii = [number, number, number, number];

/** One end of a flight: a photo frame, as measured when the flight starts. */
export interface FlightStart {
  box: Box;
  src: string;
  radii: Radii;
  /** How much bigger than its frame the photo is drawn (a hover zoom). */
  zoom: number;
  /** The photo's object-position, so the copy crops it the same way. */
  position: string;
  /** The frame's overlay gradient (the element marked data-flight-shade). */
  shade?: string;
}

export const boxOf = (el: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top, width, height };
};

export const radiiOf = (el: Element): Radii => {
  const style = getComputedStyle(el);
  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map((value) => parseFloat(value) || 0) as Radii;
};

/** Radii as CSS, for a copy drawn `scale` times its laid-out size. */
export const radiiCss = (radii: Radii, scale = 1) =>
  radii.map((radius) => `${radius / scale}px`).join(" ");

/** Whether most of `el` can be seen: inside the window, and not cut off by
 *  an ancestor that clips (a carousel's track, a scrolling panel). */
export const onScreen = (el: Element) => {
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return false;
  let left = Math.max(rect.left, 0);
  let top = Math.max(rect.top, 0);
  let right = Math.min(rect.right, window.innerWidth);
  let bottom = Math.min(rect.bottom, window.innerHeight);
  for (
    let node = el.parentElement;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const { overflowX, overflowY } = getComputedStyle(node);
    if (overflowX === "visible" && overflowY === "visible") continue;
    const clip = node.getBoundingClientRect();
    if (overflowX !== "visible") {
      left = Math.max(left, clip.left);
      right = Math.min(right, clip.right);
    }
    if (overflowY !== "visible") {
      top = Math.max(top, clip.top);
      bottom = Math.min(bottom, clip.bottom);
    }
  }
  const seen = Math.max(0, right - left) * Math.max(0, bottom - top);
  return seen >= rect.width * rect.height * 0.5;
};

/** Measures a photo frame for a flight, or nothing when it has no photo. */
export const startFrom = (frame: HTMLElement): FlightStart | undefined => {
  const img = frame.querySelector("img");
  if (!img) return undefined;
  const box = boxOf(frame);
  const shade = frame.querySelector("[data-flight-shade]");
  return {
    box,
    src: img.currentSrc || img.src,
    radii: radiiOf(frame),
    zoom: box.width ? img.getBoundingClientRect().width / box.width : 1,
    position: getComputedStyle(img).objectPosition,
    shade: shade ? getComputedStyle(shade).backgroundImage : undefined,
  };
};

interface CopyLook {
  radii: Radii;
  position: string;
  /** A gradient over the photo, faded in or out on the way. */
  shade?: string;
}

/** The flying copy, laid out at `box` above the open view, and moved only
 *  with transform. */
export const flyingCopy = (
  src: string,
  box: Box,
  { radii, position, shade }: CopyLook
) => {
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
    borderRadius: radiiCss(radii),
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
    objectPosition: position,
  });
  frame.append(img);
  let shadeEl: HTMLDivElement | undefined;
  if (shade && shade !== "none") {
    shadeEl = document.createElement("div");
    Object.assign(shadeEl.style, {
      position: "absolute",
      inset: "0",
      backgroundImage: shade,
    });
    frame.append(shadeEl);
  }
  document.body.append(frame);
  return { frame, img, shade: shadeEl };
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

/** Turns a Swiper carousel at once so the slide holding `el` is in view,
 *  when the carousel itself is on screen. */
export const showInCarousel = (el: Element) => {
  const slide = el.closest<HTMLElement>(".swiper-slide");
  const host = slide?.closest<HTMLElement & { swiper?: SwiperType }>(".swiper");
  const swiper = host?.swiper;
  if (!slide || !host || !swiper || swiper.destroyed) return;
  if (onScreen(slide) || !onScreen(host)) return;
  const index = swiper.slides.indexOf(slide);
  if (index >= 0) swiper.slideTo(index, 0);
};
