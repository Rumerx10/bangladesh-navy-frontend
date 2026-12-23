"use client";

import { easeOut, motion } from "framer-motion";
import { CHARTS, SEARCH_TERM, TARGET_INDEX, type DemoChart } from "../assets";
import { useVideo } from "../context";
import { Ping, useCaret, useKeys, useTyped, type SceneTime } from "../keys";
import { BrowserFrame, SiteBar, usePageFade } from "../parts/BrowserFrame";
import {
  CARD,
  CatalogueTitle,
  ChartCard,
  FIRST_CARD_POINT,
  SEARCH_POINT,
  SearchBox,
  slot,
} from "../parts/Catalogue";
import { Cursor } from "../parts/Cursor";
import type { Scene } from "../timeline";

/* Beats, in seconds into the scene. */
const CLICK_AT = 1.95;
const TYPE_AT = 2.15;
const PER_CHAR = 0.1;
const TYPED_BY = TYPE_AT + SEARCH_TERM.length * PER_CHAR;
const FILTER_AT = TYPED_BY + 0.25;
const MOVE_AT = FILTER_AT + 0.2;
const MOVE_END = MOVE_AT + 0.7;
const POINT_AT = MOVE_END + 0.3;
const HOVER_AT = POINT_AT + 0.8;

const BrowseCard = ({
  t,
  index,
  chart,
}: {
  t: SceneTime;
  index: number;
  chart: DemoChart;
}) => {
  const isTarget = index === TARGET_INDEX;
  const at = 0.35 + index * 0.08;
  const home = slot(index);
  const first = slot(0);

  const opacity = useKeys(
    t,
    isTarget
      ? [
          [at, 0],
          [at + 0.3, 1],
        ]
      : [
          [at, 0],
          [at + 0.3, 1],
          [FILTER_AT, 1],
          [FILTER_AT + 0.4, 0],
        ]
  );
  const rise = useKeys(
    t,
    [
      [at, 16],
      [at + 0.4, 0],
    ],
    easeOut
  );
  const scale = useKeys(
    t,
    isTarget
      ? [
          [HOVER_AT - 0.2, 1],
          [HOVER_AT + 0.1, 1.03],
        ]
      : [
          [FILTER_AT, 1],
          [FILTER_AT + 0.4, 0.9],
        ]
  );
  // Search results close up: the match slides into the first slot.
  const x = useKeys(t, [
    [MOVE_AT, home.x],
    [MOVE_END, isTarget ? first.x : home.x],
  ]);
  const y = useKeys(t, [
    [MOVE_AT, home.y],
    [MOVE_END, isTarget ? first.y : home.y],
  ]);
  const ring = useKeys(
    t,
    isTarget
      ? [
          [MOVE_END, 0],
          [MOVE_END + 0.25, 1],
        ]
      : [
          [0, 0],
          [1, 0],
        ]
  );

  return (
    <motion.div
      className="absolute left-0 top-0"
      style={{ x, y, width: CARD.width, height: CARD.height }}
    >
      <motion.div className="size-full" style={{ opacity, y: rise, scale }}>
        <ChartCard chart={chart} ring={ring} />
      </motion.div>
      {isTarget && (
        <Ping
          t={t}
          at={MOVE_END + 0.15}
          length={0.8}
          grow={0.16}
          className="inset-0 rounded-xl border-3 border-sky-400"
        />
      )}
    </motion.div>
  );
};

/** Step: find the chart. The catalogue opens, a chart name is typed into the
 * search box and the results close up on the match. */
export const BrowseScene = ({ t, scene }: { t: SceneTime; scene: Scene }) => {
  const { host } = useVideo();
  const page = usePageFade(t, scene);
  const typed = useTyped(t, SEARCH_TERM, TYPE_AT, PER_CHAR);
  const caret = useCaret(t, CLICK_AT, TYPED_BY);
  const placeholder = useKeys(t, [
    [TYPE_AT - 0.05, 1],
    [TYPE_AT, 0],
  ]);
  const focus = useKeys(t, [
    [CLICK_AT, 0],
    [CLICK_AT + 0.2, 1],
  ]);

  return (
    <BrowserFrame t={t} scene={scene} url={`${host}/products`}>
      <motion.div className="absolute inset-0" style={{ opacity: page }}>
        <SiteBar />
        <CatalogueTitle />
        <SearchBox
          text={typed}
          placeholder={placeholder}
          caret={caret}
          focus={focus}
        />
        {CHARTS.map((chart, index) => (
          <BrowseCard key={chart.code} t={t} index={index} chart={chart} />
        ))}
      </motion.div>
      <Cursor
        t={t}
        showAt={0.9}
        path={[
          [0.9, 610, 470],
          [1.8, SEARCH_POINT.x, SEARCH_POINT.y],
          [POINT_AT, SEARCH_POINT.x, SEARCH_POINT.y],
          [HOVER_AT, FIRST_CARD_POINT.x, FIRST_CARD_POINT.y],
        ]}
        clicks={[{ at: CLICK_AT, ...SEARCH_POINT }]}
      />
    </BrowserFrame>
  );
};
