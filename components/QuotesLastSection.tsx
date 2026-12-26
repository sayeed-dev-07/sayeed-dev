"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface OverlayWord {
  id: string;
  src: string;
  alt: string;
  /** Exact SVG viewBox aspect ratio (width / height) */
  aspectClass: string;
  /** Responsive placement & size across the full-viewport ink wall */
  positionClass: string;
  /** Resting organic tilt in degrees */
  rotate: number;
}

const BG_SVG_ASPECT = 75.6035 / 810.35;
// Matches not-first:-mt-[1.1%] tight notebook-line overlap (resolved against container width)
const BG_ROW_OVERLAP_RATIO = 0.011;
const BG_ROW_NET_RATIO = BG_SVG_ASPECT - BG_ROW_OVERLAP_RATIO;
const DEFAULT_ROW_COUNT = 6;
const MIN_ROW_COUNT = 3;
const MAX_ROW_COUNT = 36;

interface DropFrame {
  /** Normalized progress fraction of the word's duration spent holding the previous frame before snapping here */
  hold: number;
  /** Fraction of ampX offset (-1..1) */
  xFrac: number;
  /** Fraction of riseY offset (0..1) */
  yFrac: number;
  /** Extra rotation offset in degrees */
  rotOffset: number;
  /** Scale multiplier */
  scale: number;
  /** Horizontal skew in degrees */
  skewX: number;
  /** Opacity (defaults to 1) */
  autoAlpha?: number;
}

// Irregular held poses per word — every transition uses steps(1) so each word stutters like a real FPS drop
const WORD_DROP_SEQUENCES: DropFrame[][] = [
  [
    { hold: 0.02, xFrac: -1.0, yFrac: 0.92, rotOffset: 7, scale: 1.04, skewX: 5, autoAlpha: 1 },
    { hold: 0.17, xFrac: 0.78, yFrac: 0.62, rotOffset: -5, scale: 0.96, skewX: -4 },
    { hold: 0.08, xFrac: -0.58, yFrac: 0.44, rotOffset: 4.5, scale: 1.03, skewX: 3 },
    { hold: 0.22, xFrac: 0.34, yFrac: 0.18, rotOffset: -2.5, scale: 0.98, skewX: -2 },
    { hold: 0.09, xFrac: -0.18, yFrac: 0.07, rotOffset: 1.6, scale: 1.02, skewX: 1.2 },
    { hold: 0.19, xFrac: 0.07, yFrac: -0.04, rotOffset: -0.8, scale: 0.99, skewX: -0.6 },
    { hold: 0.11, xFrac: 0, yFrac: 0, rotOffset: 0, scale: 1, skewX: 0, autoAlpha: 1 },
  ],
  [
    { hold: 0.02, xFrac: 0.95, yFrac: 0.88, rotOffset: -6.5, scale: 0.95, skewX: -4.5, autoAlpha: 1 },
    { hold: 0.11, xFrac: -0.72, yFrac: 0.7, rotOffset: 5.5, scale: 1.04, skewX: 4 },
    { hold: 0.24, xFrac: 0.6, yFrac: 0.36, rotOffset: -4, scale: 0.97, skewX: -3 },
    { hold: 0.07, xFrac: -0.36, yFrac: 0.26, rotOffset: 2.8, scale: 1.02, skewX: 2.2 },
    { hold: 0.16, xFrac: 0.16, yFrac: 0.06, rotOffset: -1.4, scale: 0.99, skewX: -1 },
    { hold: 0.09, xFrac: -0.06, yFrac: -0.03, rotOffset: 0.7, scale: 1.01, skewX: 0.5 },
    { hold: 0.18, xFrac: 0, yFrac: 0, rotOffset: 0, scale: 1, skewX: 0, autoAlpha: 1 },
  ],
  [
    { hold: 0.02, xFrac: -0.9, yFrac: 0.95, rotOffset: 6, scale: 1.03, skewX: 4.5, autoAlpha: 1 },
    { hold: 0.21, xFrac: 0.84, yFrac: 0.56, rotOffset: -5.5, scale: 0.96, skewX: -4 },
    { hold: 0.07, xFrac: -0.46, yFrac: 0.39, rotOffset: 3.5, scale: 1.02, skewX: 2.5 },
    { hold: 0.12, xFrac: 0.28, yFrac: 0.2, rotOffset: -2.2, scale: 0.98, skewX: -1.8 },
    { hold: 0.23, xFrac: -0.14, yFrac: 0.08, rotOffset: 1.2, scale: 1.01, skewX: 1 },
    { hold: 0.1, xFrac: 0.05, yFrac: -0.02, rotOffset: -0.6, scale: 1, skewX: -0.4 },
    { hold: 0.12, xFrac: 0, yFrac: 0, rotOffset: 0, scale: 1, skewX: 0, autoAlpha: 1 },
  ],
  [
    { hold: 0.02, xFrac: 1.0, yFrac: 0.82, rotOffset: -7, scale: 0.96, skewX: -5, autoAlpha: 1 },
    { hold: 0.08, xFrac: -0.66, yFrac: 0.68, rotOffset: 4.8, scale: 1.03, skewX: 3.5 },
    { hold: 0.18, xFrac: 0.52, yFrac: 0.32, rotOffset: -3.6, scale: 0.97, skewX: -2.8 },
    { hold: 0.22, xFrac: -0.26, yFrac: 0.15, rotOffset: 2, scale: 1.02, skewX: 1.6 },
    { hold: 0.08, xFrac: 0.14, yFrac: -0.05, rotOffset: -1.1, scale: 0.99, skewX: -0.8 },
    { hold: 0.17, xFrac: -0.05, yFrac: 0.02, rotOffset: 0.5, scale: 1.01, skewX: 0.4 },
    { hold: 0.12, xFrac: 0, yFrac: 0, rotOffset: 0, scale: 1, skewX: 0, autoAlpha: 1 },
  ],
];

const OVERLAY_WORDS: OverlayWord[] = [
  {
    id: "failure",
    src: "/logo/failure.svg",
    alt: "Failure",
    aspectClass: "aspect-[178.88/43.61]",
    positionClass:
      "top-[9%] left-[5%] w-[clamp(145px,46vw,230px)] sm:top-[11%] sm:left-[5%] sm:w-[clamp(210px,34vw,440px)] lg:top-[12%] lg:left-[5%] lg:w-[clamp(280px,31vw,520px)]",
    rotate: -8,
  },
  {
    id: "gallery",
    src: "/logo/gallery.svg",
    alt: "Gallery",
    aspectClass: "aspect-[187.35/54.20]",
    positionClass:
      "top-[28%] right-[5%] w-[clamp(155px,48vw,240px)] sm:top-[22%] sm:right-[5%] sm:w-[clamp(220px,36vw,470px)] lg:top-[20%] lg:right-[6%] lg:w-[clamp(300px,33vw,560px)]",
    rotate: -2,
  },
  {
    id: "museum",
    src: "/logo/museum.svg",
    alt: "Museum",
    aspectClass: "aspect-[223.05/34.89]",
    positionClass:
      "bottom-[28%] left-[5%] w-[clamp(175px,56vw,275px)] sm:bottom-[21%] sm:left-[5%] sm:w-[clamp(250px,42vw,560px)] lg:bottom-[19%] lg:left-[6%] lg:w-[clamp(360px,40vw,680px)]",
    rotate: -6,
  },
  {
    id: "trying",
    src: "/logo/trying.svg",
    alt: "Trying?",
    aspectClass: "aspect-[191.67/52.52]",
    positionClass:
      "bottom-[9%] right-[5%] w-[clamp(155px,48vw,240px)] sm:bottom-[10%] sm:right-[5%] sm:w-[clamp(220px,35vw,460px)] lg:bottom-[11%] lg:right-[6%] lg:w-[clamp(300px,32vw,550px)]",
    rotate: 4,
  },
];

const getMaskStyle = (src: string): React.CSSProperties => ({
  WebkitMaskImage: `url("${src}")`,
  maskImage: `url("${src}")`,
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskSize: "contain",
  maskSize: "contain",
  WebkitMaskPosition: "center",
  maskPosition: "center",
});

export default function QuotesLastSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const overlayWordRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [rowCount, setRowCount] = useState(DEFAULT_ROW_COUNT);

  // Fit the exact whole number of unclipped ink rows inside the padded stage
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateRows = () => {
      const style = window.getComputedStyle(stage);
      const padLeft = parseFloat(style.paddingLeft) || 0;
      const padRight = parseFloat(style.paddingRight) || 0;
      const padTop = parseFloat(style.paddingTop) || 0;
      const padBottom = parseFloat(style.paddingBottom) || 0;

      const innerWidth = stage.clientWidth - padLeft - padRight;
      const innerHeight = stage.clientHeight - padTop - padBottom;
      if (innerWidth <= 0 || innerHeight <= 0) return;

      const overlapPx = innerWidth * BG_ROW_OVERLAP_RATIO;
      const netRowHeight = innerWidth * BG_ROW_NET_RATIO;
      // Floor guarantees every row renders completely inside the top/bottom padding with zero vertical clipping
      const needed = Math.min(
        MAX_ROW_COUNT,
        Math.max(MIN_ROW_COUNT, Math.floor((innerHeight - overlapPx) / netRowHeight))
      );

      setRowCount((prev) => (needed !== prev ? needed : prev));
    };

    updateRows();
    const observer = new ResizeObserver(updateRows);
    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      const bgRows = bgRowRefs.current
        .slice(0, rowCount)
        .filter((el): el is HTMLDivElement => el !== null);
      const overlayWords = overlayWordRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );

      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isDesktop:
            "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
          isTouchOrCompact:
            "(max-width: 1023px) and (prefers-reduced-motion: no-preference), (pointer: coarse) and (prefers-reduced-motion: no-preference), (hover: none) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced, isDesktop } = context.conditions ?? {};

          if (isReduced) {
            gsap.set(bgRows, { xPercent: 0, opacity: 1 });
            overlayWords.forEach((el, idx) => {
              gsap.set(el, {
                x: 0,
                y: 0,
                skewX: 0,
                scale: 1,
                rotation: OVERLAY_WORDS[idx]?.rotate ?? 0,
                autoAlpha: 1,
              });
            });
            return;
          }

          const isNarrowPhone = window.innerWidth < 480;
          const ampX = isDesktop ? 14 : isNarrowPhone ? 6 : 9;
          const riseY = isDesktop ? 88 : isNarrowPhone ? 46 : 64;

          // Set initial offscreen alternating positions for background SVG lines
          bgRows.forEach((row, idx) => {
            const fromLeft = idx % 2 === 0;
            gsap.set(row, {
              xPercent: fromLeft ? -108 : 108,
              opacity: 0.12,
              force3D: true,
            });
          });

          // Hide all 4 overlay word SVGs below their resting spots until phase 2
          overlayWords.forEach((el, idx) => {
            const dir = idx % 2 === 0 ? -1 : 1;
            const baseRot = OVERLAY_WORDS[idx]?.rotate ?? 0;
            gsap.set(el, {
              x: dir * ampX,
              y: riseY,
              skewX: dir * -5,
              scale: 0.94,
              rotation: baseRot + dir * 6,
              autoAlpha: 0,
              force3D: true,
            });
          });

          // Desktop uses GSAP pin for ScrollSmoother parity; touch/compact uses CSS sticky runway (no mobile bar jump)
          const tl = gsap.timeline({
            scrollTrigger: isDesktop
              ? {
                  trigger: stage,
                  start: "top top",
                  end: () => `+=${Math.round(window.innerHeight * 4.0)}`,
                  pin: true,
                  pinSpacing: true,
                  anticipatePin: 1,
                  scrub: 0.4,
                  invalidateOnRefresh: true,
                }
              : {
                  trigger: section,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.25,
                  invalidateOnRefresh: true,
                },
          });

          // Phase 1: Background SVG rows slide in alternating left / right via translateX
          const rowStep =
            bgRows.length > 1 ? Math.min(0.14, 0.8 / (bgRows.length - 1)) : 0;
          const rowDur = 0.9;

          bgRows.forEach((row, idx) => {
            const startAt = idx * rowStep;
            tl.to(
              row,
              {
                xPercent: 0,
                opacity: 1,
                duration: rowDur,
                ease: "power3.out",
                force3D: true,
              },
              startAt
            );
          });

          const phase1End =
            (bgRows.length > 0 ? (bgRows.length - 1) * rowStep : 0) + rowDur;

          // Phase 2: Overlay words snap upward one-by-one using uneven steps(1) frame-holds (FPS-drop effect)
          const wordStartBase = phase1End + 0.14;
          const wordDuration = 0.78;
          const wordGap = 0.08;

          overlayWords.forEach((el, idx) => {
            const baseRot = OVERLAY_WORDS[idx]?.rotate ?? 0;
            const frames = WORD_DROP_SEQUENCES[idx % WORD_DROP_SEQUENCES.length];
            const startAt = wordStartBase + idx * (wordDuration + wordGap);

            tl.to(
              el,
              {
                keyframes: frames.map((frame) => ({
                  x: frame.xFrac * ampX,
                  y: frame.yFrac * riseY,
                  skewX: frame.skewX,
                  rotation: baseRot + frame.rotOffset,
                  scale: frame.scale,
                  ...(frame.autoAlpha !== undefined
                    ? { autoAlpha: frame.autoAlpha }
                    : {}),
                  duration: wordDuration * frame.hold,
                  ease: "steps(1)",
                })),
                force3D: true,
              },
              startAt
            );
          });

          // Brief hold after all 4 words settle before scrolling past into the footer
          tl.to({}, { duration: 0.32 });
        }
      );

      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
      const onFontsReady = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(onFontsReady);

      return () => {
        cancelAnimationFrame(refreshId);
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [rowCount], revertOnUpdate: true }
  );

  return (
    <section
      ref={sectionRef}
      id="quotes-last"
      data-cursor-color="cinnabar"
      aria-label="Closing statement"
      className="quotes-last-runway relative w-full overflow-x-clip bg-spring"
    >
      {/* Full 100dvh stage with top, bottom, and horizontal padding so whole ink rows sit cleanly inside */}
      <div
        ref={stageRef}
        className="quotes-last-stage relative flex w-full items-center justify-center overflow-hidden bg-spring px-5 py-12 sm:px-8 lg:px-12"
      >
        {/* Repeated handwritten ink background rows (quotes_last.svg) — alternating left/right reveal */}
        <div
          aria-hidden="true"
          className="pointer-events-none flex w-full select-none flex-col items-center justify-center"
        >
          {Array.from({ length: rowCount }, (_, idx) => (
            <div
              key={idx}
              ref={(el) => {
                bgRowRefs.current[idx] = el;
              }}
              style={getMaskStyle("/logo/quotes_last.svg")}
              className="aspect-[810.35/75.6035] w-full shrink-0 bg-ink will-change-transform not-first:-mt-[1.1%]"
            />
          ))}
        </div>

        {/* Oversized tilted cinnabar SVG words stepping upward one-by-one with an FPS-drop hold pattern */}
        <div className="pointer-events-none absolute inset-0 z-10">
          {OVERLAY_WORDS.map((word, idx) => (
            <div
              key={word.id}
              ref={(el) => {
                overlayWordRefs.current[idx] = el;
              }}
              className={`absolute will-change-transform ${word.positionClass}`}
            >
              <div
                role="img"
                aria-label={word.alt}
                data-cursor-color="cobalt"
                style={getMaskStyle(word.src)}
                className={`pointer-events-auto w-full bg-cinnabar ${word.aspectClass}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
