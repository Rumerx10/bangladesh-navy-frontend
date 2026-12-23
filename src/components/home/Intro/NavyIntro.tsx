import Image from "next/image";
import logo from "@/public/logo.png";
import { cn } from "@/src/lib/utils";

/** Two identical swells side by side, so sliding by half its width loops. */
const SWELL =
  "M0 60 C240 10 480 10 720 60 S1200 110 1440 60 S1920 10 2160 60 S2640 110 2880 60";

const Wave = ({ className }: { className: string }) => (
  <svg
    viewBox="0 0 2880 200"
    preserveAspectRatio="none"
    className={cn("absolute left-0 w-[200%]", className)}
  >
    <path d={`${SWELL} V200 H0 Z`} fill="currentColor" />
  </svg>
);

/** A chart's compass rose: a tick every 5°, longer every 30°, north in buff. */
const CompassRing = () => (
  <svg viewBox="-200 -200 400 400" className="intro-compass absolute inset-0">
    <circle r="196" fill="none" stroke="#cde8f4" strokeOpacity="0.35" />
    <circle r="158" fill="none" stroke="#cde8f4" strokeOpacity="0.35" />
    {Array.from({ length: 72 }, (_, i) => i * 5).map((degree) => (
      <line
        key={degree}
        y1="-196"
        y2={degree % 30 === 0 ? -180 : -188}
        stroke="#cde8f4"
        strokeWidth={degree % 30 === 0 ? 2 : 1}
        strokeOpacity={degree % 30 === 0 ? 0.9 : 0.5}
        transform={`rotate(${degree})`}
      />
    ))}
    {["N", "E", "S", "W"].map((point, i) => (
      <text
        key={point}
        y="-163"
        textAnchor="middle"
        fontSize="16"
        fontWeight="600"
        fill={point === "N" ? "#f5e6a3" : "#cde8f4"}
        transform={`rotate(${i * 90})`}
      >
        {point}
      </text>
    ))}
  </svg>
);

/**
 * The homepage's opening: the emblem inside a compass rose that swings to
 * north, the service's name and the motto from the emblem's own ribbon, over a
 * rising sea. It then lifts away to uncover the hero.
 *
 * Hidden unless `IntroScript` starts it; the motion is all in globals.css
 * ("NAVY INTRO"). Decorative, as the page beneath carries the same name.
 */
const NavyIntro = () => (
  <div
    aria-hidden
    className="navy-intro fixed inset-0 z-[10000] cursor-pointer bg-[#08213f] text-white select-none"
  >
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,#0a5c9e,transparent)] opacity-60" />

    <div className="intro-sea absolute inset-x-0 bottom-0 h-[20svh] overflow-hidden">
      <Wave className="intro-wave-slow top-0 h-full text-[#0a5c9e]/45" />
      <Wave className="intro-wave top-[22%] h-full text-[#0a4a82]/70" />
      <Wave className="intro-wave-slow top-[48%] h-full text-[#061a33]" />
    </div>

    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-[12svh] text-center">
      <div className="relative size-[min(17rem,38svh)] lg:size-[min(21rem,42svh)]">
        <CompassRing />
        <Image
          src={logo}
          alt=""
          width={240}
          height={240}
          loading="eager"
          className="intro-emblem absolute inset-[17%] size-[66%] object-contain"
        />
      </div>
      <p className="intro-rise mt-7 text-[clamp(2rem,1.2rem+3.3vw,4rem)] leading-[1.14] font-bold tracking-[-0.025em] [animation-delay:0.08s]">
        Bangladesh Navy
      </p>
      <p className="intro-rise mt-2 text-base text-[#cde8f4] [animation-delay:0.14s] lg:text-xl">
        Hydrographic &amp; Oceanographic Centre
      </p>
      <p
        lang="bn"
        className="intro-rise mt-5 text-lg font-semibold text-[#f5e6a3] [animation-delay:0.2s] lg:text-2xl"
      >
        শান্তিতে সংগ্রামে সমুদ্রে দুর্জয়
      </p>
    </div>

    {/* The lifting edge: hangs below the screen until the panel moves up */}
    <svg
      viewBox="0 0 2880 200"
      preserveAspectRatio="none"
      className="absolute top-[calc(100%-1px)] left-0 h-32 w-[200%] text-[#061a33]"
    >
      <path d={`${SWELL} V0 H0 Z`} fill="currentColor" />
    </svg>
  </div>
);

export default NavyIntro;
