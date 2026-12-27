"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import {
  playHeroCloudPop,
  playHeroImageReveal,
  playHeroTextReveal,
  playTypewriterTick,
  playUiSound,
} from "@/lib/ui-sounds";

gsap.registerPlugin(SplitText);

const TAGLINE = "FULLSTACK DEVELOPER / PROGRAMMER";
const DEFAULT_VISITOR = "FRIEND";
const MAX_VISITOR_LENGTH = 18;
const VISITOR_NAME_STORAGE_KEY = "sayeed-dev:visitor-name";

const visitorListeners = new Set<() => void>();

function sanitizeVisitorName(raw: string | null | undefined): string {
  const cleaned = (raw ?? "").trim().toUpperCase().slice(0, MAX_VISITOR_LENGTH);
  return cleaned || DEFAULT_VISITOR;
}

function subscribeVisitorName(onStoreChange: () => void) {
  visitorListeners.add(onStoreChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === VISITOR_NAME_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    visitorListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getVisitorNameClient(): string {
  try {
    return sanitizeVisitorName(
      window.localStorage.getItem(VISITOR_NAME_STORAGE_KEY)
    );
  } catch {
    return DEFAULT_VISITOR;
  }
}

function getVisitorNameServer(): string {
  return DEFAULT_VISITOR;
}

function saveVisitorName(nextName: string) {
  try {
    if (nextName === DEFAULT_VISITOR) {
      window.localStorage.removeItem(VISITOR_NAME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(VISITOR_NAME_STORAGE_KEY, nextName);
    }
  } catch {
    // Ignore storage errors (private mode / restricted context)
  }
  visitorListeners.forEach((listener) => listener());
}

// Tiny cloud accent path matching the Navbar logo mark
const MINI_CLOUD_PATH =
  "M43.46 19.14C48.14 18.24 53.48 20.15 56.55 23.79C56.81 24.1 57.06 24.41 57.32 24.72C57.76 24.43 58.19 24.14 58.63 23.85C62.53 21.24 65.7 20.32 70.83 20.31C72.06 20.31 73.29 20.31 74.52 20.31C75.12 20.52 75.72 20.72 76.32 20.93C82.61 23.14 87.64 27.31 90.18 32.42C94 40.04 91.94 50.66 85.83 54.89C85.68 54.99 85.53 55.1 85.38 55.2C85.48 55.68 85.59 56.15 85.69 56.63C86.05 58.4 86.06 61.74 85.7 63.39C83.28 74.87 68.69 80.02 56.71 73.63C56.11 73.31 55.52 72.99 54.92 72.67C54.34 73.26 53.75 73.85 53.17 74.44C45.91 81.76 31.93 80.17 27.71 71.56C27.47 71.06 27.22 70.56 26.98 70.06C26.61 70.02 26.25 69.97 25.88 69.93C14.37 68.59 6.06 56.94 6.02 42.08C6 33.69 6.93 32.85 12.24 36.47C16.43 39.32 17.32 39.74 19.78 40C20.18 40.04 20.57 40.09 20.97 40.13C21.08 39.77 21.2 39.41 21.31 39.05C22.65 34.82 26.82 31.94 31.29 32.18C31.84 32.21 32.4 32.25 32.95 32.28C32.95 31.92 32.95 31.56 32.95 31.2C32.95 25.66 37.67 20.25 43.46 19.14Z";

interface HeroProps {
  startAnimation: boolean;
}

function getVisitorFontSize(len: number): string {
  if (len <= 6) return "clamp(3.25rem, 9.2vw, 8.25rem)";
  if (len <= 9) return "clamp(2.6rem, 7.2vw, 6.75rem)";
  if (len <= 13) return "clamp(2.05rem, 5.4vw, 5.25rem)";
  return "clamp(1.7rem, 4.4vw, 4.25rem)";
}

export default function Hero({ startAnimation }: HeroProps) {
  const visitorName = useSyncExternalStore(
    subscribeVisitorName,
    getVisitorNameClient,
    getVisitorNameServer
  );
  const [draftName, setDraftName] = useState(DEFAULT_VISITOR);
  const [isEditing, setIsEditing] = useState(false);
  const [animateNameKey, setAnimateNameKey] = useState(0);

  const [typedCount, setTypedCount] = useState(0);
  const [showCursor, setShowCursor] = useState(false);
  const [isCursorBlinking, setIsCursorBlinking] = useState(false);

  const helloRef = useRef<HTMLSpanElement>(null);
  const visitorWrapRef = useRef<HTMLDivElement>(null);
  const visitorTextRef = useRef<HTMLSpanElement>(null);
  const meetRef = useRef<HTMLSpanElement>(null);
  const taglineWrapRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const taglineMeasureRef = useRef<HTMLSpanElement>(null);
  const sayeedRef = useRef<HTMLSpanElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const leftLinesRef = useRef<SVGSVGElement>(null);
  const rightLinesRef = useRef<SVGSVGElement>(null);
  const cloudRefs = useRef<(SVGSVGElement | null)[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasCompletedRef = useRef(false);

  // Focus & select the inline token input right when entering edit mode
  useEffect(() => {
    if (!isEditing) return;
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    input.select();
  }, [isEditing]);

  // Animate newly typed visitor name via masked SplitText line reveal
  useEffect(() => {
    if (animateNameKey === 0 || isEditing) return;
    const el = visitorTextRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const split = SplitText.create(el, { type: "lines", mask: "lines" });
    const tween = gsap.from(split.lines, {
      yPercent: 115,
      duration: 0.58,
      ease: "expo.out",
      onComplete: () => {
        split.revert();
      },
    });

    return () => {
      tween.kill();
      split.revert();
    };
  }, [animateNameKey, isEditing]);

  const beginEdit = () => {
    setDraftName(visitorName);
    setIsEditing(true);
  };

  const commitEdit = () => {
    const nextName = sanitizeVisitorName(draftName);
    const changed = nextName !== visitorName;
    saveVisitorName(nextName);
    setDraftName(nextName);
    setIsEditing(false);
    if (changed) {
      setAnimateNameKey((k) => k + 1);
    }
  };

  const cancelEdit = () => {
    setDraftName(visitorName);
    setIsEditing(false);
  };

  // Lock the tagline's md+ font-size in em so it spans 100% of SAYEED's width flush edge-to-edge
  useEffect(() => {
    let cancelled = false;
    const mq = window.matchMedia("(min-width: 768px)");

    const syncTaglineWidth = () => {
      if (cancelled || !mq.matches) return;
      const wrap = taglineWrapRef.current;
      const taglineEl = taglineRef.current;
      const measureEl = taglineMeasureRef.current;
      const sayeedEl = sayeedRef.current;
      if (!wrap || !taglineEl || !measureEl || !sayeedEl) return;

      const parentSize = parseFloat(getComputedStyle(wrap).fontSize);
      const currentTaglineSize = parseFloat(getComputedStyle(taglineEl).fontSize);
      const targetWidth = sayeedEl.getBoundingClientRect().width;
      const naturalWidth = measureEl.getBoundingClientRect().width;

      if (
        parentSize <= 0 ||
        currentTaglineSize <= 0 ||
        targetWidth <= 0 ||
        naturalWidth <= 0 ||
        Math.abs(targetWidth - naturalWidth) < 0.4
      ) {
        return;
      }

      const nextEm =
        (currentTaglineSize * (targetWidth / naturalWidth)) / parentSize;
      wrap.style.setProperty("--tagline-size", `${nextEm.toFixed(4)}em`);
    };

    syncTaglineWidth();
    document.fonts?.ready.then(syncTaglineWidth);

    const observer = new ResizeObserver(syncTaglineWidth);
    if (sayeedRef.current) observer.observe(sayeedRef.current);
    mq.addEventListener("change", syncTaglineWidth);

    return () => {
      cancelled = true;
      observer.disconnect();
      mq.removeEventListener("change", syncTaglineWidth);
    };
  }, []);

  // Start hero entrance and character-by-character typing strictly after the preloader finishes (or immediately if skipped)
  useEffect(() => {
    if (!startAnimation || hasCompletedRef.current) return;

    let cancelled = false;
    let typeTimer: number | null = null;
    let blinkTimer: number | null = null;
    let tl: gsap.core.Timeline | null = null;
    const activeSplits: SplitText[] = [];
    const soundCancels: (() => void)[] = [];

    const clearTimers = () => {
      if (typeTimer !== null) {
        window.clearTimeout(typeTimer);
        typeTimer = null;
      }
      if (blinkTimer !== null) {
        window.clearTimeout(blinkTimer);
        blinkTimer = null;
      }
    };

    const startTypewriter = () => {
      if (cancelled) return;
      let idx = 0;
      setShowCursor(true);
      setIsCursorBlinking(false);

      const typeNext = () => {
        if (cancelled) return;
        const ch = TAGLINE[idx];
        idx += 1;
        setTypedCount(idx);
        if (ch) playTypewriterTick(ch);

        if (idx < TAGLINE.length) {
          // Slightly longer breath on slashes/spaces for natural typing cadence
          const delay =
            ch === "/" ? 95 : ch === " " ? 42 : 28 + Math.random() * 24;
          typeTimer = window.setTimeout(typeNext, delay);
        } else {
          // Show blinking cursor briefly at the end, then hide it completely
          setIsCursorBlinking(true);
          blinkTimer = window.setTimeout(() => {
            if (cancelled) return;
            setShowCursor(false);
            setIsCursorBlinking(false);
          }, 850);
        }
      };

      typeTimer = window.setTimeout(typeNext, 120);
    };

    const startHeroAnimation = async () => {
      if (cancelled || hasCompletedRef.current) return;

      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      const clouds = cloudRefs.current.filter(
        (el): el is SVGSVGElement => el !== null
      );
      const hiddenContainers = [
        helloRef.current,
        visitorWrapRef.current,
        meetRef.current,
        sayeedRef.current,
        portraitRef.current,
        leftLinesRef.current,
        rightLinesRef.current,
        ...clouds,
      ].filter((el): el is HTMLElement | SVGSVGElement => el !== null);

      if (prefersReduced) {
        gsap.set(hiddenContainers, {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          rotation: 0,
          clipPath: "inset(0% 0% 0% 0%)",
        });
        setTypedCount(TAGLINE.length);
        setShowCursor(false);
        setIsCursorBlinking(false);
        hasCompletedRef.current = true;
        return;
      }

      // Ensure local Impact font metrics are ready before SplitText measures lines
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (cancelled || hasCompletedRef.current) return;

      tl = gsap.timeline({
        onComplete: () => {
          hasCompletedRef.current = true;
        },
      });

      // 1) Portrait wipes cleanly up into place via GPU clipPath + gentle transform
      if (portraitRef.current) {
        gsap.set(portraitRef.current, { opacity: 1 });
        tl.call(() => {
          soundCancels.push(playHeroImageReveal());
        }, undefined, 0.16);
        tl.fromTo(
          portraitRef.current,
          { clipPath: "inset(100% 0% 0% 0%)", y: 24 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.92,
            ease: "expo.out",
          },
          0.16
        );
      }

      // 2) Left & right flanking ink lines draw smoothly downward using GPU clipPath
      if (leftLinesRef.current) {
        gsap.set(leftLinesRef.current, { opacity: 1 });
        tl.fromTo(
          leftLinesRef.current,
          { clipPath: "inset(0% 0% 100% 0%)", y: -12 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.88,
            ease: "power3.out",
          },
          0.3
        );
      }
      if (rightLinesRef.current) {
        gsap.set(rightLinesRef.current, { opacity: 1 });
        tl.fromTo(
          rightLinesRef.current,
          { clipPath: "inset(0% 0% 100% 0%)", y: -12 },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            y: 0,
            duration: 0.92,
            ease: "power3.out",
          },
          0.38
        );
      }

      // 3) Mini clouds drift into their resting spots via gsap.from with airy cloud motion
      const cloudOrigins = [
        { x: -58, y: 26, rotation: -36, scale: 0.4, at: 0.46 },
        { x: -42, y: 34, rotation: 28, scale: 0.35, at: 0.56 },
        { x: 56, y: 28, rotation: 34, scale: 0.4, at: 0.52 },
      ];
      clouds.forEach((cloud, i) => {
        const origin = cloudOrigins[i] ?? {
          x: 0,
          y: 28,
          rotation: -20,
          scale: 0.4,
          at: 0.5,
        };
        tl?.call(() => playHeroCloudPop(i), undefined, origin.at);
        tl?.fromTo(
          cloud,
          {
            x: origin.x,
            y: origin.y,
            rotation: origin.rotation,
            scale: origin.scale,
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.95,
            ease: "elastic.out(1, 0.55)",
          },
          origin.at
        );
      });

      // 4) SplitText masked line reveals for all 4 giant Impact words
      const wordConfigs = [
        {
          wrap: helloRef.current,
          target: helloRef.current,
          at: 0.22,
        },
        {
          wrap: visitorWrapRef.current,
          target: visitorTextRef.current,
          at: 0.32,
        },
        {
          wrap: meetRef.current,
          target: meetRef.current,
          at: 0.4,
        },
        {
          wrap: sayeedRef.current,
          target: sayeedRef.current,
          at: 0.48,
        },
      ];

      wordConfigs.forEach(({ wrap, target, at }, wordIdx) => {
        if (!wrap || !target) return;
        const split = SplitText.create(target, { type: "lines", mask: "lines" });
        activeSplits.push(split);
        // Reveal wrapper now that SplitText masks conceal each line cleanly below
        gsap.set(wrap, { opacity: 1 });
        tl?.call(() => {
          soundCancels.push(playHeroTextReveal(wordIdx));
        }, undefined, at);
        tl?.fromTo(
          split.lines,
          { yPercent: 112 },
          {
            yPercent: 0,
            duration: 0.78,
            ease: "expo.out",
            onComplete: () => {
              split.revert();
            },
          },
          at
        );
      });

      // 5) Start character-by-character typewriter right after SAYEED lands
      tl.call(startTypewriter, undefined, 0.76);
    };

    startHeroAnimation();

    return () => {
      cancelled = true;
      clearTimers();
      soundCancels.forEach((cancel) => cancel());
      tl?.kill();
      activeSplits.forEach((s) => s.revert());
    };
  }, [startAnimation]);

  const typedText = TAGLINE.slice(0, typedCount);

  return (
    <section
      id="spring"
      data-cursor-color="cinnabar"
      className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-spring px-6 pt-24 pb-8 text-cinnabar md:px-10 md:pt-28 md:pb-12"
    >
      {/* Centered editorial container pulls corner typography closer to the portrait */}
      <div className="relative mx-auto flex w-full max-w-[1060px] flex-1 flex-col justify-between">
        {/* Subtle hand-drawn cinnabar lines & mini clouds flanking the manga portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
        >
          <div className="relative h-[min(76dvh,700px)] w-[min(86vw,520px)]">
            {/* Left vertical organic strokes */}
            <svg
              ref={leftLinesRef}
              viewBox="0 0 520 700"
              fill="none"
              style={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
              className="absolute inset-0 h-full w-full overflow-visible text-cinnabar will-change-[clip-path,transform]"
            >
              <path
                d="M78 205 C50 305, 102 400, 70 515 C54 570, 62 618, 82 662"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M104 270 C80 365, 128 445, 96 570 C88 602, 94 638, 108 676"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
              />
            </svg>

            {/* Right vertical organic strokes */}
            <svg
              ref={rightLinesRef}
              viewBox="0 0 520 700"
              fill="none"
              style={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
              className="absolute inset-0 h-full w-full overflow-visible text-cinnabar will-change-[clip-path,transform]"
            >
              <path
                d="M418 215 C454 310, 390 415, 432 530 C450 580, 442 622, 424 668"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d="M446 290 C472 380, 422 462, 462 565 C472 594, 470 625, 458 658"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.65"
              />
            </svg>

            {/* Echoing tiny cloud marks tied to the logo motif */}
            <svg
              ref={(el) => {
                cloudRefs.current[0] = el;
              }}
              viewBox="0 0 100 100"
              fill="currentColor"
              style={{ opacity: 0 }}
              className="absolute top-[18%] left-[10%] h-7 w-7 -rotate-12 text-cinnabar will-change-transform md:h-9 md:w-9"
            >
              <path d={MINI_CLOUD_PATH} />
            </svg>
            <svg
              ref={(el) => {
                cloudRefs.current[1] = el;
              }}
              viewBox="0 0 100 100"
              fill="currentColor"
              style={{ opacity: 0 }}
              className="absolute top-[28%] left-[15%] h-5 w-5 rotate-12 text-cinnabar will-change-transform md:h-6 md:w-6"
            >
              <path d={MINI_CLOUD_PATH} />
            </svg>
            <svg
              ref={(el) => {
                cloudRefs.current[2] = el;
              }}
              viewBox="0 0 100 100"
              fill="currentColor"
              style={{ opacity: 0 }}
              className="absolute top-[23%] right-[11%] h-6 w-6 rotate-6 text-cinnabar will-change-transform md:h-8 md:w-8"
            >
              <path d={MINI_CLOUD_PATH} />
            </svg>
          </div>
        </div>

        {/* Centered manga cutout portrait blended seamlessly onto bg-spring */}
        <div
          ref={portraitRef}
          style={{ opacity: 0, clipPath: "inset(100% 0% 0% 0%)" }}
          className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center will-change-[clip-path,transform] md:inset-0 md:-bottom-12 md:items-end"
        >
          <div className="relative h-[52dvh] w-[min(78vw,460px)] md:h-[min(86dvh,800px)] md:w-[min(42vw,500px)]">
            <Image
              src="/images/hero.webp"
              alt="Sayeed illustration"
              fill
              preload
              loading="eager"
              sizes="(max-width: 768px) 78vw, 500px"
              className="object-contain object-bottom mix-blend-multiply"
            />
          </div>
        </div>

        {/* Top row: HELLO (left) & editable visitor name (right) */}
        <div className="relative z-20 flex flex-wrap items-start justify-between gap-4 md:flex-nowrap md:items-center">
          <span
            ref={helloRef}
            style={{ opacity: 0 }}
            className="block font-impact text-[clamp(3.25rem,9.2vw,8.25rem)] leading-[0.86] uppercase tracking-tight text-cinnabar"
          >
            HELLO
          </span>

          <div
            ref={visitorWrapRef}
            style={{ opacity: 0 }}
            className="flex flex-col items-end"
          >
            {isEditing ? (
              <div className="flex items-center gap-1.5 font-social text-[clamp(1.25rem,2.6vw,2.25rem)] text-cinnabar md:gap-2">
                <span aria-hidden="true">{"{{"}</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={draftName}
                  maxLength={MAX_VISITOR_LENGTH}
                  onChange={(e) => {
                    setDraftName(e.target.value);
                    playUiSound("type");
                  }}
                  onBlur={commitEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      playUiSound("submit");
                      commitEdit();
                    } else if (e.key === "Escape") {
                      e.preventDefault();
                      cancelEdit();
                    }
                  }}
                  aria-label="Type your name"
                  data-cursor-color="cinnabar"
                  style={{
                    width: `${Math.max(4, Math.min(draftName.length || 4, MAX_VISITOR_LENGTH)) + 1.2}ch`,
                  }}
                  className="border-b-2 border-cinnabar/50 bg-transparent px-1 py-0.5 text-center font-social lowercase text-cinnabar caret-cinnabar outline-none selection:bg-cinnabar selection:text-spring"
                />
                <span aria-hidden="true">{"}}"}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={beginEdit}
                aria-label={`Visitor name: ${visitorName}. Click to type your name`}
                data-cursor-color="cinnabar"
                className="group relative flex flex-col items-end text-right focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cinnabar"
              >
                <span
                  ref={visitorTextRef}
                  style={{ fontSize: getVisitorFontSize(visitorName.length) }}
                  className="block leading-[0.86] font-impact uppercase tracking-tight text-cinnabar transition-opacity duration-200 group-hover:opacity-80"
                >
                  {visitorName}
                </span>
                <span className="mt-1 font-social text-[10px] uppercase tracking-[0.2em] text-ink/55 transition-colors duration-200 group-hover:text-cinnabar md:text-[11px]">
                  click to type your name
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom row: MEET (left) & typewriter tagline + SAYEED (right) */}
        <div className="relative z-20 mt-auto flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <span
            ref={meetRef}
            style={{ opacity: 0 }}
            className="block font-impact text-[clamp(3.25rem,9.2vw,8.25rem)] leading-[0.86] uppercase tracking-tight text-cinnabar"
          >
            MEET
          </span>

          {/* Tagline spans 100% of SAYEED's width on md+ and stays right-aligned on smaller screens */}
          <div
            ref={taglineWrapRef}
            style={{ fontSize: "clamp(3.25rem, 9.2vw, 8.25rem)" }}
            className="relative z-20 inline-flex flex-col items-end self-end text-right"
          >
            <p
              ref={taglineRef}
              aria-label={TAGLINE}
              className="relative mb-1.5 w-0 min-w-full font-social text-[max(9px,0.092em)] leading-snug uppercase tracking-[0.04em] text-ink md:mb-2 md:text-[length:var(--tagline-size,0.138em)] md:tracking-[0.01em] md:whitespace-nowrap"
            >
              <span
                ref={taglineMeasureRef}
                aria-hidden="true"
                className="invisible inline-block select-none md:whitespace-nowrap"
              >
                {TAGLINE}
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 text-right md:text-left md:whitespace-nowrap"
              >
                {typedText}
                {showCursor && (
                  <span
                    className={`ml-[1px] inline-block h-[1em] w-[2px] translate-y-[0.12em] bg-cinnabar align-baseline ${
                      isCursorBlinking ? "animate-caret-blink" : ""
                    }`}
                  />
                )}
              </span>
            </p>

            <span
              ref={sayeedRef}
              style={{ opacity: 0 }}
              className="block text-[1em] leading-[0.86] font-impact uppercase tracking-tight text-cinnabar"
            >
              SAYEED
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
