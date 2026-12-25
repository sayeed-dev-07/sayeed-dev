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

const BG_SVG_ASPECT = 75.6 / 810.35;
// Matches -my-[0.5%] tight notebook-line overlap so rows interlock without gaps
const BG_ROW_EFFECTIVE_RATIO = BG_SVG_ASPECT * 0.88;
const DEFAULT_ROW_COUNT = 10;
const MIN_ROW_COUNT = 8;
const MAX_ROW_COUNT = 36;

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

  // Measure the full-viewport stage with overscan so rows fill 100dvh even after mobile toolbars hide
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateRows = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (width <= 0 || height <= 0) return;

      const netRowHeight = width * BG_ROW_EFFECTIVE_RATIO;
      // +4 overscan covers mobile toolbar hide/show (~60-100px) without rebuilding the timeline mid-scroll
      const needed = Math.min(
        MAX_ROW_COUNT,
        Math.max(MIN_ROW_COUNT, Math.ceil(height / netRowHeight) + 4)
      );
      setRowCount((prev) => {
        // Only grow when current rows wouldn't cover the expanded height, or shrink on big orientation changes
        if (needed > prev || prev - needed >= 4) return needed;
        return prev;
      });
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
          const ampX = isDesktop ? 18 : isNarrowPhone ? 7 : 11;
          const riseY = isDesktop ? 130 : isNarrowPhone ? 68 : 92;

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
              skewX: dir * -6,
              scale: 0.92,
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
                  scrub: 0.85,
                  invalidateOnRefresh: true,
                }
              : {
                  trigger: section,
                  start: "top top",
                  end: "bottom bottom",
                  scrub: 0.45,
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

          // Phase 2: After bg rows finish, each overlay word rises one-by-one along a vibrating broken path
          const wordStartBase = phase1End + 0.14;
          const wordDuration = 0.72;
          const wordGap = 0.08;

          overlayWords.forEach((el, idx) => {
            const baseRot = OVERLAY_WORDS[idx]?.rotate ?? 0;
            const dir = idx % 2 === 0 ? 1 : -1;
            const startAt = wordStartBase + idx * (wordDuration + wordGap);

            tl.to(
              el,
              {
                keyframes: [
                  {
                    x: -dir * ampX,
                    y: riseY * 0.72,
                    skewX: dir * 6,
                    rotation: baseRot - dir * 5.5,
                    scale: 1.03,
                    autoAlpha: 1,
                    duration: wordDuration * 0.16,
                    ease: "steps(2)",
                  },
                  {
                    x: dir * ampX * 0.85,
                    y: riseY * 0.48,
                    skewX: -dir * 5,
                    rotation: baseRot + dir * 4.5,
                    scale: 0.97,
                    duration: wordDuration * 0.15,
                    ease: "steps(2)",
                  },
                  {
                    x: -dir * ampX * 0.65,
                    y: riseY * 0.28,
                    skewX: dir * 4,
                    rotation: baseRot - dir * 3.5,
                    scale: 1.02,
                    duration: wordDuration * 0.14,
                    ease: "steps(2)",
                  },
                  {
                    x: dir * ampX * 0.42,
                    y: riseY * 0.14,
                    skewX: -dir * 2.5,
                    rotation: baseRot + dir * 2.2,
                    scale: 0.99,
                    duration: wordDuration * 0.14,
                    ease: "steps(2)",
                  },
                  {
                    x: -dir * ampX * 0.22,
                    y: riseY * 0.05,
                    skewX: dir * 1.4,
                    rotation: baseRot - dir * 1.2,
                    scale: 1.01,
                    duration: wordDuration * 0.13,
                    ease: "none",
                  },
                  {
                    x: dir * ampX * 0.1,
                    y: -3,
                    skewX: -dir * 0.6,
                    rotation: baseRot + dir * 0.6,
                    scale: 1,
                    duration: wordDuration * 0.12,
                    ease: "none",
                  },
                  {
                    x: 0,
                    y: 0,
                    skewX: 0,
                    rotation: baseRot,
                    scale: 1,
                    autoAlpha: 1,
                    duration: wordDuration * 0.16,
                    ease: "power3.out",
                  },
                ],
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
      {/* Full 100dvh stage filled edge-to-edge with ink text lines (grows when mobile bars hide) */}
      <div
        ref={stageRef}
        className="quotes-last-stage relative flex w-full items-center justify-center overflow-hidden bg-spring"
      >
        {/* Repeated handwritten ink background rows (quotes_last.svg) — alternating left/right reveal */}
        <div
          aria-hidden="true"
          className="pointer-events-none flex w-full select-none flex-col items-center justify-center px-2 sm:px-3 lg:px-4"
        >
          {Array.from({ length: rowCount }, (_, idx) => (
            <div
              key={idx}
              ref={(el) => {
                bgRowRefs.current[idx] = el;
              }}
              style={getMaskStyle("/logo/quotes_last.svg")}
              className="aspect-[810.35/75.60] w-full shrink-0 bg-ink will-change-transform -my-[0.55%]"
            />
          ))}
        </div>

        {/* Oversized tilted cinnabar SVG words rising sequentially along a vibrating broken path */}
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
