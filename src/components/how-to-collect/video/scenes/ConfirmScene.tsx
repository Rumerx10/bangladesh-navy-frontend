"use client";

import { easeIn, motion, useTransform } from "framer-motion";
import { Check, Mail, Phone, Send } from "lucide-react";
import Image from "next/image";
import { EXAMPLE_TXN, LOGO_SRC } from "../assets";
import {
  Ping,
  Reveal,
  useKeys,
  useSceneExit,
  useTyped,
  type SceneTime,
} from "../keys";
import { detailHref } from "../../stepText";
import { formatTime, type Scene, type VideoStep } from "../timeline";

interface PhoneProps {
  t: SceneTime;
  number: string;
  dialAt: number;
  connectAt: number;
  perDigit: number;
}

/** A phone calling BNHOC: the number dials in, the call rings, connects and
 * starts counting. */
const PhoneCall = ({ t, number, dialAt, connectAt, perDigit }: PhoneProps) => {
  const dialed = useTyped(t, number, dialAt, perDigit);
  const calling = useKeys(t, [
    [connectAt - 0.1, 1],
    [connectAt, 0],
  ]);
  const connected = useKeys(t, [
    [connectAt - 0.1, 0],
    [connectAt, 1],
  ]);
  const timer = useTransform(t, (v) => formatTime(v - connectAt));

  return (
    <div className="relative h-107.5 w-51 rounded-[36px] border-7 border-[#06101f] bg-linear-to-b from-[#143561] to-[#0a1a33] shadow-[0_30px_70px_-30px_rgb(0_0_0/0.9)]">
      <span className="absolute left-1/2 top-2 h-4 w-16 -translate-x-1/2 rounded-full bg-[#06101f]" />
      <div className="absolute inset-x-0 top-11 text-center">
        <p className="relative mx-auto h-4.5 text-[13px] leading-4.5">
          <motion.span
            className="absolute inset-0 text-white/65"
            style={{ opacity: calling }}
          >
            Calling…
          </motion.span>
          <motion.span
            className="absolute inset-0 flex justify-center gap-1 text-emerald-300"
            style={{ opacity: connected }}
          >
            Connected{" "}
            <motion.span className="tabular-nums">{timer}</motion.span>
          </motion.span>
        </p>
        <div className="relative mx-auto mt-5 size-21.5">
          <Ping
            t={t}
            at={dialAt + 0.4}
            every={1.1}
            until={connectAt - 0.5}
            length={1}
            grow={0.75}
            className="inset-0 rounded-full border-2 border-sky-300"
          />
          <span className="relative grid size-full place-items-center rounded-full bg-white">
            <span className="relative size-16">
              <Image
                src={LOGO_SRC}
                alt=""
                fill
                sizes="128px"
                className="object-contain"
              />
            </span>
          </span>
        </div>
        <p className="mt-4 text-[19px] font-semibold text-white">BNHOC</p>
        <motion.p className="mt-1 h-5 text-sm tabular-nums text-white/75">
          {dialed}
        </motion.p>
      </div>
      <span className="absolute inset-x-0 bottom-8.5 flex justify-center">
        <span className="grid size-13.5 place-items-center rounded-full bg-[#ef4444]">
          <Phone className="size-6 rotate-135 text-white" />
        </span>
      </span>
    </div>
  );
};

interface EmailProps {
  t: SceneTime;
  at: number;
  address: string;
  sendAt: number;
}

/** An email to BNHOC quoting the transaction number and address, sent off. */
const EmailCard = ({ t, at, address, sendAt }: EmailProps) => {
  const to = useTyped(
    t,
    address,
    at + 0.35,
    Math.min(0.05, 0.6 / Math.max(1, address.length))
  );
  const flight = { at: sendAt + 0.2, end: sendAt + 0.8 };
  const x = useKeys(
    t,
    [
      [flight.at, 0],
      [flight.end, 150],
    ],
    easeIn
  );
  const y = useKeys(
    t,
    [
      [flight.at, 0],
      [flight.end, -170],
    ],
    easeIn
  );
  const scale = useKeys(
    t,
    [
      [flight.at, 1],
      [flight.end, 0.3],
    ],
    easeIn
  );
  const rotate = useKeys(t, [
    [flight.at, 0],
    [flight.end, 10],
  ]);
  const opacity = useKeys(t, [
    [flight.end - 0.2, 1],
    [flight.end, 0],
  ]);
  const press = useKeys(t, [
    [sendAt - 0.05, 1],
    [sendAt + 0.05, 0.92],
    [sendAt + 0.2, 1],
  ]);

  return (
    <Reveal t={t} at={at} x={30} y={0}>
      <motion.div
        className="w-97.5 overflow-hidden rounded-2xl bg-white shadow-[0_30px_70px_-30px_rgb(0_0_0/0.85)]"
        style={{ x, y, scale, rotate, opacity }}
      >
        <div className="flex h-9.5 items-center gap-2 bg-[#eef3f8] px-4 text-[13px] font-semibold text-[#33475b]">
          <Mail className="size-3.75" />
          New email
        </div>
        <div className="px-4">
          <div className="flex items-baseline gap-3 border-b border-[#edf1f5] py-2.5">
            <span className="w-14 text-xs text-[#6b7a8a]">To</span>
            <motion.span className="min-h-5.5 text-[15px] font-semibold text-brand-navy">
              {to}
            </motion.span>
          </div>
          <Reveal
            t={t}
            at={at + 1}
            y={6}
            className="flex items-baseline gap-3 border-b border-[#edf1f5] py-2.5"
          >
            <span className="w-14 text-xs text-[#6b7a8a]">Subject</span>
            <span className="text-[15px] font-semibold text-brand-navy">
              Payment confirmation
            </span>
          </Reveal>
        </div>
        <div className="space-y-1 px-4 py-3 text-sm leading-relaxed text-[#33475b]">
          <Reveal t={t} at={at + 1.4} y={6}>
            TXN number:{" "}
            <span className="font-semibold tabular-nums text-brand-navy">
              {EXAMPLE_TXN}
            </span>
          </Reveal>
          <Reveal t={t} at={at + 1.7} y={6}>
            Address:{" "}
            <span className="text-[#6b7a8a]">your full postal address</span>
          </Reveal>
        </div>
        <div className="relative flex justify-end px-4 pb-4">
          <motion.span
            className="flex items-center gap-2 rounded-lg bg-[#0b6fb3] px-4 py-2 text-sm font-semibold text-white"
            style={{ scale: press }}
          >
            <Send className="size-3.75" />
            Send
          </motion.span>
          <Ping
            t={t}
            at={sendAt}
            length={0.55}
            grow={1.3}
            className="bottom-3.5 right-8 size-10 rounded-full border-3 border-sky-400"
          />
        </div>
      </motion.div>
    </Reveal>
  );
};

const Confirmed = ({ t, at }: { t: SceneTime; at: number }) => (
  <Reveal
    t={t}
    at={at}
    y={0}
    from={0.7}
    dur={0.45}
    className="flex items-center gap-3 rounded-full bg-emerald-500/15 py-2.5 pl-2.5 pr-6 ring-1 ring-emerald-300/40"
  >
    <span className="grid size-11 place-items-center rounded-full bg-emerald-500">
      <Check className="size-6.5 text-white" strokeWidth={3} />
    </span>
    <span className="text-xl font-semibold text-white">Payment confirmed</span>
  </Reveal>
);

/** Step: confirm the payment. Uses whichever of a phone number and an email
 * address the step lists: the call connects and the transaction number is
 * read out, the email quoting it is sent, and the payment is confirmed. */
export const ConfirmScene = ({
  t,
  scene,
  step,
}: {
  t: SceneTime;
  scene: Scene;
  step: VideoStep;
}) => {
  const phone = step.details.find((detail) =>
    detailHref(detail.value)?.startsWith("tel:")
  )?.value;
  const email = step.details.find((detail) =>
    detailHref(detail.value)?.startsWith("mailto:")
  )?.value;
  // A step with neither still shows both ways in, unlabelled.
  const showPhone = !!phone || !email;
  const showEmail = !!email || !phone;

  const exit = useSceneExit(t, scene.duration);

  const number = phone ?? "BNHOC";
  const perDigit = Math.min(0.09, 1.2 / Math.max(1, number.length));
  const dialAt = 0.9;
  const connectAt = dialAt + number.length * perDigit + 0.9;
  const emailAt = showPhone ? connectAt + 0.7 : 0.4;
  const sendAt = emailAt + 2.3;
  const confirmedAt = showEmail ? sendAt + 1 : connectAt + 1.6;

  return (
    <motion.div className="absolute inset-0" style={{ opacity: exit }}>
      {showPhone && (
        <Reveal
          t={t}
          at={0.2}
          y={30}
          className="absolute top-12"
          style={{ left: showEmail ? 24 : 120 }}
        >
          <PhoneCall
            t={t}
            number={number}
            dialAt={dialAt}
            connectAt={connectAt}
            perDigit={perDigit}
          />
        </Reveal>
      )}

      {showPhone && (
        <Reveal
          t={t}
          at={connectAt + 0.35}
          x={-10}
          y={0}
          from={0.85}
          className="absolute top-14 w-56 origin-left"
          style={{ left: showEmail ? 256 : 352 }}
        >
          <div className="relative rounded-2xl bg-white px-4 py-3 text-sm leading-snug text-brand-navy shadow-lg">
            <span className="absolute -left-1.5 top-6 size-3.5 rotate-45 bg-white" />
            <span className="relative">
              My TXN number is{" "}
              <span className="font-semibold tabular-nums">{EXAMPLE_TXN}</span>.
              Please send the chart to my address.
            </span>
          </div>
        </Reveal>
      )}

      {showEmail && (
        <div
          className="absolute"
          style={showPhone ? { left: 262, top: 196 } : { left: 145, top: 110 }}
        >
          <EmailCard
            t={t}
            at={emailAt}
            address={email ?? "BNHOC email address"}
            sendAt={sendAt}
          />
        </div>
      )}

      <div
        className="absolute"
        style={
          showEmail
            ? showPhone
              ? { left: 286, top: 300 }
              : { left: 205, top: 250 }
            : { left: 352, top: 260 }
        }
      >
        <Confirmed t={t} at={confirmedAt} />
      </div>
    </motion.div>
  );
};
