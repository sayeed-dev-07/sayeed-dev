"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REVEAL_TEXT = "I WISH U KNEW";
const FONT_SIZE = 100;
const TRACKING = -0.5;
const WORD_SPACING = 10;
// Impact uppercase cap height is ~0.791em with ~0.015em curve overshoot below baseline.
const VIEWBOX_TOP = -81;
const VIEWBOX_HEIGHT = 83;
// Exact Microsoft Impact advance-width estimate for SSR before fonts load.
const DEFAULT_WIDTH = 635;

function buildViewBox(width: number) {
  return `0 ${VIEWBOX_TOP} ${width.toFixed(2)} ${VIEWBOX_HEIGHT}`;
}

function useExactWordmarkViewBox() {
  const textRef = useRef<SVGTextElement>(null);
  const [viewBox, setViewBox] = useState(() => buildViewBox(DEFAULT_WIDTH));

  useEffect(() => {
    let active = true;

    const measure = () => {
      if (!active || !textRef.current) return;
      const measured = textRef.current.getComputedTextLength();
      if (!Number.isFinite(measured) || measured <= 0) return;

      const next = buildViewBox(measured);
      setViewBox((prev) => {
        if (prev === next) return prev;
        requestAnimationFrame(() => ScrollTrigger.refresh());
        return next;
      });
    };

    measure();
    document.fonts?.ready.then(measure);

    return () => {
      active = false;
    };
  }, []);

  return { textRef, viewBox };
}

function RevealWordmarkSvg({
  textRef,
  viewBox,
  fillClass,
}: {
  textRef: React.RefObject<SVGTextElement | null>;
  viewBox: string;
  fillClass: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      className="block h-auto w-full"
    >
      <text
        ref={textRef}
        x="0"
        y="0"
        fontSize={FONT_SIZE}
        letterSpacing={TRACKING}
        wordSpacing={WORD_SPACING}
        className={`font-impact ${fillClass}`}
      >
        {REVEAL_TEXT}
      </text>
    </svg>
  );
}

/**
 * Fixed full-width watermark wordmark parked behind the scrollable page.
 * Paired with <FooterRevealSpacer /> below <main> so scrolling lifts
 * the opaque footer away to reveal the wordmark edge-to-edge.
 */
export function FooterRevealText() {
  const { textRef, viewBox } = useExactWordmarkViewBox();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-0 w-full select-none bg-spring pt-2 pb-1 sm:pt-3 sm:pb-2"
    >
      <RevealWordmarkSvg
        textRef={textRef}
        viewBox={viewBox}
        fillClass="fill-ink/[0.08]"
      />
    </div>
  );
}

/**
 * Transparent runway placed after <main> with the exact same SVG geometry
 * as FooterRevealText so the scroll end aligns flush with the revealed wordmark.
 */
export function FooterRevealSpacer() {
  const { textRef, viewBox } = useExactWordmarkViewBox();

  return (
    <div
      aria-hidden="true"
      data-cursor-color="cinnabar"
      className="relative z-0 w-full select-none bg-transparent pt-2 pb-1 sm:pt-3 sm:pb-2"
    >
      <RevealWordmarkSvg
        textRef={textRef}
        viewBox={viewBox}
        fillClass="fill-transparent"
      />
    </div>
  );
}
