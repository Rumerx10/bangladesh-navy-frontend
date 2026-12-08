"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, HistoryIcon, MapIcon, Ship } from "lucide-react";
import Link from "next/link";
import VisionMissionSlider from "@/src/components/about/VisionMissionSlider";
import { useMissionVision } from "@/src/components/mission-vision/useMissionVision";
import Container from "@/src/components/shared/Container";
import { cn } from "@/src/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const SERIF = "[font-family:var(--font-source-serif),Georgia,serif]";

const EXPLORE = [
  {
    href: "/about/survey-ships",
    label: "Survey ships",
    description: "The ships that carry out our surveys",
    icon: Ship,
  },
  {
    href: "/product-service",
    label: "Charts & publications",
    description: "Every chart and publication we produce",
    icon: MapIcon,
  },
  {
    href: "/about/history",
    label: "Our history",
    description: "How the centre began and grew",
    icon: HistoryIcon,
  },
];

const Explore = () => (
  <div className="mt-28 lg:mt-36">
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: EASE }}
      className="text-center"
    >
      <p className="text-sm font-semibold tracking-[0.18em] text-liteBlue uppercase">
        Keep exploring
      </p>
      <h2
        className={cn("mt-2 text-3xl font-bold text-pBlue sm:text-4xl", SERIF)}
      >
        See the mission at work
      </h2>
    </motion.div>

    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      {EXPLORE.map(({ href, label, description, icon: Icon }, i) => (
        <motion.div
          key={href}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
        >
          <Link
            href={href}
            className="bg-transparent group flex h-full flex-col rounded-2xl p-6 ring-1 ring-border transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-28px_rgb(0_24_54/0.5)] hover:ring-liteBlue/40"
          >
            <span className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-2xl bg-liteBlue/10 text-liteBlue transition-colors group-hover:bg-liteBlue group-hover:text-white dark:group-hover:text-brand-navy">
                <Icon size={20} />
              </span>
              <ArrowUpRight
                size={20}
                className="text-muted-foreground transition-[translate,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-liteBlue"
              />
            </span>
            <span className="mt-5 block text-lg font-semibold text-pBlue">
              {label}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {description}
            </span>
          </Link>
        </motion.div>
      ))}
    </div>
  </div>
);

/** The vision & mission page: the two statements in a slider filling the
 *  screen under the header, then where to see the mission at work. */
const VisionMission = () => {
  const { missionVision, isLoading } = useMissionVision();

  return (
    <>
      <VisionMissionSlider record={missionVision} loading={isLoading} />
      <Container className="pb-24 lg:pb-32">
        <div className="mx-auto max-w-6xl">
          <Explore />
        </div>
      </Container>
    </>
  );
};

export default VisionMission;
