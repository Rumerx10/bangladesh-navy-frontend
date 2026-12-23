"use client";

import { motion } from "framer-motion";
import { SEARCH_TERM, TARGET, TARGET_SPECS } from "../assets";
import { useVideo } from "../context";
import { Reveal, useCaret, useKeys, type SceneTime } from "../keys";
import {
  BrowserFrame,
  SiteBar,
  UrlSwap,
  usePageFade,
} from "../parts/BrowserFrame";
import {
  CARD,
  CatalogueTitle,
  ChartCard,
  FIRST_CARD_POINT,
  SearchBox,
  slot,
} from "../parts/Catalogue";
import { Cursor, type CursorKey } from "../parts/Cursor";
import {
  Breadcrumb,
  ChartChip,
  DETAIL,
  HEADING_TOP,
  PHOTO_BOX,
  ProductPhoto,
  ProductTitle,
  SpecRow,
  specPoint,
  specTop,
} from "../parts/ProductPage";
import type { Scene } from "../timeline";

/* Beats, in seconds into the scene. */
const CLICK_AT = 0.4;
const MORPH_AT = 0.7;
const MORPH_END = 1.5;
const ROWS_AT = 2;
const ROW_GAP = 0.55;

const rowAt = (index: number) => ROWS_AT + index * ROW_GAP;

/** The pointer walks down the details as each one appears. */
const POINTER_PATH: readonly CursorKey[] = [
  [0, FIRST_CARD_POINT.x, FIRST_CARD_POINT.y],
  [CLICK_AT + 0.3, FIRST_CARD_POINT.x, FIRST_CARD_POINT.y],
  [ROWS_AT - 0.1, specPoint(0).x, specPoint(0).y],
  ...TARGET_SPECS.slice(1).flatMap((_, offset) => {
    const index = offset + 1;
    return [
      [rowAt(index) - 0.15, specPoint(index - 1).x, specPoint(index - 1).y],
      [rowAt(index) + 0.15, specPoint(index).x, specPoint(index).y],
    ] as const;
  }),
];

const RevealedSpec = ({
  t,
  index,
  label,
  value,
}: {
  t: SceneTime;
  index: number;
  label: string;
  value: string;
}) => {
  const at = rowAt(index);
  const band = useKeys(t, [
    [at + 0.05, 0],
    [at + 0.3, 1],
    [at + 1.1, 1],
    [at + 1.6, 0],
  ]);
  return (
    <Reveal
      t={t}
      at={at}
      x={14}
      y={0}
      className="absolute"
      style={{ left: DETAIL.x, top: specTop(index), width: DETAIL.width }}
    >
      <SpecRow label={label} value={value} band={band} />
    </Reveal>
  );
};

/** Step: open the chart. The card is clicked and its photo grows into the
 * product page, where the chart's details appear one by one. */
export const SelectScene = ({ t, scene }: { t: SceneTime; scene: Scene }) => {
  const { host } = useVideo();
  const page = usePageFade(t, scene);
  const caret = useCaret(t, 0);
  const listing = useKeys(t, [
    [MORPH_AT, 1],
    [MORPH_AT + 0.3, 0],
  ]);
  const press = useKeys(t, [
    [CLICK_AT - 0.08, 1.03],
    [CLICK_AT, 0.98],
    [CLICK_AT + 0.2, 1],
  ]);

  // The photo grows out of the card it was clicked on, measured from the
  // card's own corner.
  const card = slot(0);
  const photo = useKeys(t, [
    [MORPH_AT - 0.02, 0],
    [MORPH_AT, 1],
  ]);
  const photoTop = useKeys(t, [
    [MORPH_AT, 0],
    [MORPH_END, PHOTO_BOX.y - card.y],
  ]);
  const photoLeft = useKeys(t, [
    [MORPH_AT, 0],
    [MORPH_END, PHOTO_BOX.x - card.x],
  ]);
  const photoWidth = useKeys(t, [
    [MORPH_AT, CARD.width],
    [MORPH_END, PHOTO_BOX.width],
  ]);
  const photoHeight = useKeys(t, [
    [MORPH_AT, CARD.image],
    [MORPH_END, PHOTO_BOX.height],
  ]);
  const photoRadius = useKeys(t, [
    [MORPH_AT, 10],
    [MORPH_END, 14],
  ]);

  return (
    <BrowserFrame
      t={t}
      scene={scene}
      url={
        <UrlSwap
          t={t}
          at={MORPH_AT}
          from={`${host}/products`}
          to={`${host}/products/${TARGET.code}`}
        />
      }
    >
      <motion.div className="absolute inset-0" style={{ opacity: page }}>
        <SiteBar />
        <motion.div style={{ opacity: listing }}>
          <CatalogueTitle />
          <SearchBox text={SEARCH_TERM} caret={caret} focus={1} />
        </motion.div>

        <motion.div
          className="absolute"
          style={{
            left: card.x,
            top: card.y,
            width: CARD.width,
            height: CARD.height,
            scale: press,
          }}
        >
          <motion.div className="absolute inset-0" style={{ opacity: listing }}>
            <ChartCard chart={TARGET} ring={1} />
          </motion.div>
          <motion.div
            className="absolute overflow-hidden bg-[#dfe9f1] shadow-[0_18px_40px_-24px_rgb(0_24_54/0.7)]"
            style={{
              left: photoLeft,
              top: photoTop,
              width: photoWidth,
              height: photoHeight,
              borderRadius: photoRadius,
              opacity: photo,
            }}
          >
            <ProductPhoto />
          </motion.div>
        </motion.div>

        <Reveal
          t={t}
          at={1.15}
          y={8}
          className="absolute"
          style={{ left: DETAIL.x, top: HEADING_TOP.breadcrumb }}
        >
          <Breadcrumb />
        </Reveal>
        <Reveal
          t={t}
          at={1.25}
          className="absolute"
          style={{
            left: DETAIL.x,
            top: HEADING_TOP.title,
            width: DETAIL.width,
          }}
        >
          <ProductTitle />
        </Reveal>
        <Reveal
          t={t}
          at={1.45}
          className="absolute"
          style={{ left: DETAIL.x, top: HEADING_TOP.chip }}
        >
          <ChartChip />
        </Reveal>
        {TARGET_SPECS.map((spec, index) => (
          <RevealedSpec
            key={spec.label}
            t={t}
            index={index}
            label={spec.label}
            value={spec.value}
          />
        ))}
      </motion.div>

      <Cursor
        t={t}
        path={POINTER_PATH}
        clicks={[{ at: CLICK_AT, ...FIRST_CARD_POINT }]}
      />
    </BrowserFrame>
  );
};
