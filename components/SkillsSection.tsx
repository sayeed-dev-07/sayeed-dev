"use client";

import { useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, useGSAP);

const PALETTE = {
  spring: "#f3f3e9",
  ink: "#1c1b1a",
  cinnabar: "#e33529",
  cherub: "#f4ced3",
  sail: "#afd8fb",
  cobalt: "#2b52d9",
  marigold: "#f2a900",
  restBorder: "rgba(28, 27, 26, 0.22)",
  restLine: "rgba(28, 27, 26, 0.16)",
  clearBg: "rgba(28, 27, 26, 0)",
} as const;

interface SkillGroup {
  id: string;
  label: string;
  wipeBgClass: string;
  activeText: string;
  activeTagBorder: string;
  activeLine: string;
  tagHoverBg: string;
  tagHoverText: string;
  cursorColor: string;
  items: string[];
}

const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    label: "Languages",
    wipeBgClass: "bg-cinnabar",
    activeText: PALETTE.spring,
    activeTagBorder: "rgba(243, 243, 233, 0.45)",
    activeLine: "rgba(243, 243, 233, 0.28)",
    tagHoverBg: PALETTE.spring,
    tagHoverText: PALETTE.cinnabar,
    cursorColor: "marigold",
    items: ["JavaScript (ES6+)", "TypeScript", "Python", "Node.js"],
  },
  {
    id: "frontend",
    label: "Frontend",
    wipeBgClass: "bg-cobalt",
    activeText: PALETTE.spring,
    activeTagBorder: "rgba(243, 243, 233, 0.45)",
    activeLine: "rgba(243, 243, 233, 0.28)",
    tagHoverBg: PALETTE.spring,
    tagHoverText: PALETTE.cobalt,
    cursorColor: "marigold",
    items: ["React.js", "Next.js", "Tailwind CSS", "HTML5 & CSS3"],
  },
  {
    id: "backend-apis",
    label: "Backend & APIs",
    wipeBgClass: "bg-marigold",
    activeText: PALETTE.ink,
    activeTagBorder: "rgba(28, 27, 26, 0.35)",
    activeLine: "rgba(28, 27, 26, 0.24)",
    tagHoverBg: PALETTE.ink,
    tagHoverText: PALETTE.marigold,
    cursorColor: "cinnabar",
    items: ["Express.js", "RESTful APIs", "JWT & OAuth2", "Zod Validation"],
  },
  {
    id: "database-orm",
    label: "Database & ORM",
    wipeBgClass: "bg-ink",
    activeText: PALETTE.spring,
    activeTagBorder: "rgba(243, 243, 233, 0.35)",
    activeLine: "rgba(243, 243, 233, 0.22)",
    tagHoverBg: PALETTE.marigold,
    tagHoverText: PALETTE.ink,
    cursorColor: "marigold",
    items: ["PostgreSQL", "Prisma ORM", "NeonDB", "Relational Design"],
  },
  {
    id: "web-animation",
    label: "Web Animation",
    wipeBgClass: "bg-sail",
    activeText: PALETTE.ink,
    activeTagBorder: "rgba(28, 27, 26, 0.35)",
    activeLine: "rgba(28, 27, 26, 0.24)",
    tagHoverBg: PALETTE.ink,
    tagHoverText: PALETTE.sail,
    cursorColor: "cinnabar",
    items: [
      "GSAP & ScrollTrigger",
      "Framer Motion",
      "Lenis Smooth Scroll",
      "SVG Animation",
    ],
  },
  {
    id: "tools-state",
    label: "Tools & State",
    wipeBgClass: "bg-cherub",
    activeText: PALETTE.ink,
    activeTagBorder: "rgba(28, 27, 26, 0.35)",
    activeLine: "rgba(28, 27, 26, 0.24)",
    tagHoverBg: PALETTE.cobalt,
    tagHoverText: PALETTE.spring,
    cursorColor: "cobalt",
    items: [
      "Git & GitHub",
      "TanStack Query",
      "Zustand",
      "Playwright (Scraping)",
    ],
  },
];

export default function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wipeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tagRefs = useRef<(HTMLLIElement | null)[][]>([]);

  // Hand-drawn SVG stroke refs (only reveal animation in this section)
  const underlineRef = useRef<SVGPathElement>(null);
  const arrowRefs = useRef<(SVGPathElement | null)[]>([]);
  const rayRefs = useRef<(SVGPathElement | null)[]>([]);
  const sparkleRefs = useRef<(SVGPathElement | null)[]>([]);
  const loopRefs = useRef<(SVGPathElement | null)[]>([]);

  const hoveredRowRef = useRef<number | null>(null);
  const touchActiveRowRef = useRef<number | null>(null);

  const isRowActive = (idx: number) =>
    hoveredRowRef.current === idx || touchActiveRowRef.current === idx;

  useGSAP(
    () => {
      const section = sectionRef.current;
      const header = headerRef.current;
      if (!section || !header) return;

      // Seed every full-bleed wipe cleanly offscreen via GSAP only
      wipeRefs.current.forEach((wipe) => {
        if (!wipe) return;
        gsap.set(wipe, {
          y: 0,
          yPercent: 101,
          visibility: "hidden",
          force3D: true,
        });
      });

      const underline = underlineRef.current;
      const arrows = arrowRefs.current.filter(
        (el): el is SVGPathElement => el !== null
      );
      const rays = rayRefs.current.filter(
        (el): el is SVGPathElement => el !== null
      );
      const sparkles = sparkleRefs.current.filter(
        (el): el is SVGPathElement => el !== null
      );
      const loops = loopRefs.current.filter(
        (el): el is SVGPathElement => el !== null
      );
      const allStrokes = [
        underline,
        ...arrows,
        ...rays,
        ...sparkles,
        ...loops,
      ].filter((el): el is SVGPathElement => el !== null);

      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced } = context.conditions ?? {};

          if (isReduced) {
            if (allStrokes.length) {
              gsap.set(allStrokes, { drawSVG: "0% 100%" });
            }
            return;
          }

          // Animate ONLY the hand-drawn SVG lines & symbols when scrolled into view
          if (allStrokes.length) {
            gsap.set(allStrokes, { drawSVG: "0% 0%" });
          }

          const svgTl = gsap.timeline({
            scrollTrigger: {
              trigger: header,
              start: "top 82%",
              once: true,
              invalidateOnRefresh: true,
            },
          });

          if (underline) {
            svgTl.to(
              underline,
              {
                drawSVG: "0% 100%",
                duration: 0.55,
                ease: "power2.out",
              },
              0
            );
          }

          if (arrows.length) {
            svgTl.to(
              arrows,
              {
                drawSVG: "0% 100%",
                duration: 0.45,
                stagger: 0.08,
                ease: "power2.inOut",
              },
              0.12
            );
          }

          if (loops.length) {
            svgTl.to(
              loops,
              {
                drawSVG: "0% 100%",
                duration: 0.65,
                stagger: 0.08,
                ease: "power2.inOut",
              },
              0.18
            );
          }

          if (rays.length) {
            svgTl.to(
              rays,
              {
                drawSVG: "0% 100%",
                duration: 0.36,
                stagger: 0.06,
                ease: "power2.out",
              },
              0.38
            );
          }

          if (sparkles.length) {
            svgTl.to(
              sparkles,
              {
                drawSVG: "0% 100%",
                duration: 0.36,
                stagger: 0.05,
                ease: "power2.out",
              },
              0.42
            );
          }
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
    { scope: sectionRef }
  );

  const animateRowIn = (idx: number, fromTop: boolean) => {
    const group = SKILL_GROUPS[idx];
    const wipe = wipeRefs.current[idx];
    const title = titleRefs.current[idx];
    const line = lineRefs.current[idx];
    const tags = (tagRefs.current[idx] ?? []).filter(
      (el): el is HTMLLIElement => el !== null
    );
    if (!group || !wipe) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(wipe, { y: 0, yPercent: 0, visibility: "visible" });
      if (title) gsap.set(title, { color: group.activeText });
      if (line) gsap.set(line, { backgroundColor: group.activeLine });
      if (tags.length) {
        gsap.set(tags, {
          color: group.activeText,
          borderColor: group.activeTagBorder,
          backgroundColor: PALETTE.clearBg,
        });
      }
      return;
    }

    gsap.killTweensOf(wipe);
    gsap.fromTo(
      wipe,
      { y: 0, yPercent: fromTop ? -101 : 101, visibility: "visible" },
      {
        y: 0,
        yPercent: 0,
        duration: 0.42,
        ease: "power3.out",
        overwrite: "auto",
        force3D: true,
      }
    );

    if (title) {
      gsap.to(title, {
        x: 14,
        color: group.activeText,
        duration: 0.36,
        ease: "power3.out",
        overwrite: "auto",
        force3D: true,
      });
    }

    if (line) {
      gsap.to(line, {
        backgroundColor: group.activeLine,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (tags.length) {
      gsap.to(tags, {
        color: group.activeText,
        borderColor: group.activeTagBorder,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const animateRowOut = (idx: number, toTop: boolean) => {
    const wipe = wipeRefs.current[idx];
    const title = titleRefs.current[idx];
    const line = lineRefs.current[idx];
    const tags = (tagRefs.current[idx] ?? []).filter(
      (el): el is HTMLLIElement => el !== null
    );
    if (!wipe) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(wipe, { y: 0, yPercent: 101, visibility: "hidden" });
      if (title) gsap.set(title, { x: 0, color: PALETTE.ink });
      if (line) gsap.set(line, { backgroundColor: PALETTE.restLine });
      if (tags.length) {
        gsap.set(tags, {
          y: 0,
          color: PALETTE.ink,
          borderColor: PALETTE.restBorder,
          backgroundColor: PALETTE.clearBg,
        });
      }
      return;
    }

    gsap.killTweensOf(wipe);
    gsap.to(wipe, {
      y: 0,
      yPercent: toTop ? -101 : 101,
      duration: 0.36,
      ease: "power3.inOut",
      overwrite: "auto",
      force3D: true,
      onComplete: () => {
        gsap.set(wipe, { visibility: "hidden" });
      },
    });

    if (title) {
      gsap.to(title, {
        x: 0,
        color: PALETTE.ink,
        duration: 0.32,
        ease: "power3.out",
        overwrite: "auto",
        force3D: true,
      });
    }

    if (line) {
      gsap.to(line, {
        backgroundColor: PALETTE.restLine,
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (tags.length) {
      gsap.to(tags, {
        y: 0,
        color: PALETTE.ink,
        borderColor: PALETTE.restBorder,
        backgroundColor: PALETTE.clearBg,
        duration: 0.26,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  };

  const handleRowPointerEnter = (
    idx: number,
    e: React.PointerEvent<HTMLLIElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const row = rowRefs.current[idx];
    if (!row) return;

    const rect = row.getBoundingClientRect();
    const fromTop = e.clientY - rect.top < rect.height / 2;

    hoveredRowRef.current = idx;
    animateRowIn(idx, fromTop);
  };

  const handleRowPointerLeave = (
    idx: number,
    e: React.PointerEvent<HTMLLIElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const row = rowRefs.current[idx];
    if (!row) return;

    const rect = row.getBoundingClientRect();
    const toTop = e.clientY - rect.top < rect.height / 2;

    if (hoveredRowRef.current === idx) {
      hoveredRowRef.current = null;
    }
    animateRowOut(idx, toTop);
  };

  const handleTagPointerEnter = (
    rowIdx: number,
    tagIdx: number,
    e: React.PointerEvent<HTMLLIElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const tag = tagRefs.current[rowIdx]?.[tagIdx];
    const group = SKILL_GROUPS[rowIdx];
    if (!tag || !group) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(tag, {
        backgroundColor: group.tagHoverBg,
        borderColor: group.tagHoverBg,
        color: group.tagHoverText,
      });
      return;
    }

    gsap.to(tag, {
      y: -2,
      backgroundColor: group.tagHoverBg,
      borderColor: group.tagHoverBg,
      color: group.tagHoverText,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const handleTagPointerLeave = (
    rowIdx: number,
    tagIdx: number,
    e: React.PointerEvent<HTMLLIElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const tag = tagRefs.current[rowIdx]?.[tagIdx];
    const group = SKILL_GROUPS[rowIdx];
    if (!tag || !group) return;

    const active = isRowActive(rowIdx);
    const nextColor = active ? group.activeText : PALETTE.ink;
    const nextBorder = active ? group.activeTagBorder : PALETTE.restBorder;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(tag, {
        y: 0,
        backgroundColor: PALETTE.clearBg,
        borderColor: nextBorder,
        color: nextColor,
      });
      return;
    }

    gsap.to(tag, {
      y: 0,
      backgroundColor: PALETTE.clearBg,
      borderColor: nextBorder,
      color: nextColor,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const handleTouchToggle = (idx: number) => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const prev = touchActiveRowRef.current;
    if (prev === idx) {
      touchActiveRowRef.current = null;
      animateRowOut(idx, false);
      return;
    }
    if (prev !== null) {
      animateRowOut(prev, true);
    }
    touchActiveRowRef.current = idx;
    animateRowIn(idx, false);
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      data-cursor-color="cinnabar"
      aria-labelledby="skills-heading"
      className="relative w-full overflow-x-clip bg-spring pt-24 pb-0 text-ink sm:pt-32 lg:pt-40"
    >
      {/* Centered Poster Header with Hand-Drawn SVG Line & Symbol Accents */}
      <div
        ref={headerRef}
        className="mb-14 flex w-full flex-col items-center px-5 text-center sm:mb-20 sm:px-8 lg:mb-24 lg:px-12"
      >
        <h2
          id="skills-heading"
          className="font-impact text-[clamp(3.2rem,9.8vw,9.2rem)] uppercase leading-[0.88] tracking-[-0.02em] text-ink"
        >
          {/* Line 1: WHAT I BUILD + hand-drawn crown rays, cobalt arrow & marigold underline */}
          <span className="relative inline-block pb-2 sm:pb-3 lg:pb-4">
            {/* Hand-drawn marigold crown rays above Line 1 */}
            <svg
              viewBox="0 0 80 42"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 left-[38%] h-5 w-11 overflow-visible sm:-top-8 sm:h-7 sm:w-14 lg:-top-11 lg:h-9 lg:w-20"
            >
              <path
                ref={(el) => {
                  rayRefs.current[0] = el;
                }}
                d="M16 34 L 8 16"
                stroke={PALETTE.marigold}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                ref={(el) => {
                  rayRefs.current[1] = el;
                }}
                d="M40 30 L 40 6"
                stroke={PALETTE.marigold}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                ref={(el) => {
                  rayRefs.current[2] = el;
                }}
                d="M64 34 L 74 17"
                stroke={PALETTE.marigold}
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </svg>

            <svg
              viewBox="0 0 96 66"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -top-5 -left-14 hidden h-10 w-14 overflow-visible sm:block lg:-top-8 lg:-left-24 lg:h-16 lg:w-24"
            >
              <path
                ref={(el) => {
                  arrowRefs.current[0] = el;
                }}
                d="M8 10 C 26 4, 48 18, 48 38 C 48 50, 66 54, 86 44"
                stroke={PALETTE.cobalt}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                ref={(el) => {
                  arrowRefs.current[1] = el;
                }}
                d="M72 36 L 89 43 L 78 58"
                stroke={PALETTE.cobalt}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            What I Build

            <svg
              viewBox="0 0 380 24"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-full overflow-visible sm:h-3.5 lg:h-5"
            >
              <path
                ref={underlineRef}
                d="M4 14 C 92 5, 198 20, 286 9 C 324 5, 352 12, 376 8"
                stroke={PALETTE.marigold}
                strokeWidth="6.5"
                strokeLinecap="round"
              />
            </svg>
          </span>

          {/* Line 2: & SHIP WITH + hand-drawn loop & sparkle burst */}
          <span className="mt-4 block sm:mt-6 lg:mt-8">
            <span className="relative inline-block px-3 text-cinnabar sm:px-6">
              &amp; Ship With

              {/* Hand-drawn organic oval loop circling "& Ship With" */}
              <svg
                viewBox="0 0 420 128"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-[4%] -inset-y-[12%] h-[124%] w-[108%] overflow-visible"
              >
                <path
                  ref={(el) => {
                    loopRefs.current[0] = el;
                  }}
                  d="M46 20 C 148 2, 316 4, 386 30 C 424 44, 418 92, 368 108 C 292 130, 94 128, 30 102 C -12 84, 2 34, 62 18 C 122 4, 220 6, 286 14"
                  stroke={PALETTE.cinnabar}
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  ref={(el) => {
                    loopRefs.current[1] = el;
                  }}
                  d="M72 117 C 154 126, 290 124, 358 106"
                  stroke={PALETTE.ink}
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>

              {/* Hand-drawn cobalt & cinnabar sparkle burst */}
              <svg
                viewBox="0 0 56 56"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 -right-5 h-7 w-7 overflow-visible sm:-top-6 sm:-right-9 sm:h-10 sm:w-10 lg:-top-8 lg:-right-12 lg:h-12 lg:w-12"
              >
                <path
                  ref={(el) => {
                    sparkleRefs.current[0] = el;
                  }}
                  d="M28 4 C 30 18, 30 24, 28 52"
                  stroke={PALETTE.cobalt}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  ref={(el) => {
                    sparkleRefs.current[1] = el;
                  }}
                  d="M4 28 C 20 26, 36 30, 52 27"
                  stroke={PALETTE.cobalt}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  ref={(el) => {
                    sparkleRefs.current[2] = el;
                  }}
                  d="M13 13 L 20 20"
                  stroke={PALETTE.cinnabar}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <path
                  ref={(el) => {
                    sparkleRefs.current[3] = el;
                  }}
                  d="M43 43 L 36 36"
                  stroke={PALETTE.cinnabar}
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </span>
        </h2>
      </div>

      {/* Full-Width Top Hairline */}
      <div
        className="h-px w-full"
        style={{ backgroundColor: PALETTE.restLine }}
      />

      {/* Full-Bleed Clean Skill Ledger */}
      <ul aria-label="Technical skills by category" className="w-full">
        {SKILL_GROUPS.map((group, rowIdx) => (
          <li
            key={group.id}
            ref={(el) => {
              rowRefs.current[rowIdx] = el;
            }}
            onPointerEnter={(e) => handleRowPointerEnter(rowIdx, e)}
            onPointerLeave={(e) => handleRowPointerLeave(rowIdx, e)}
            onPointerCancel={(e) => handleRowPointerLeave(rowIdx, e)}
            onClick={() => handleTouchToggle(rowIdx)}
            data-cursor-color={group.cursorColor}
            className="relative w-full overflow-hidden"
          >
            {/* Full-bleed directional GSAP background wipe */}
            <div
              ref={(el) => {
                wipeRefs.current[rowIdx] = el;
              }}
              aria-hidden="true"
              style={{ visibility: "hidden" }}
              className={`pointer-events-none absolute inset-0 z-0 w-full ${group.wipeBgClass}`}
            />

            {/* Clean Full-Width Row Layout: Category Title (left) + Skill Pills (right) */}
            <div className="relative z-10 flex w-full flex-col gap-5 px-5 py-8 sm:gap-6 sm:px-8 sm:py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-12 lg:py-12 xl:px-16">
              <h3
                ref={(el) => {
                  titleRefs.current[rowIdx] = el;
                }}
                style={{ color: PALETTE.ink }}
                className="shrink-0 font-impact text-[clamp(2.2rem,4.6vw,4.75rem)] uppercase leading-[0.9] tracking-[-0.015em] will-change-transform"
              >
                {group.label}
              </h3>

              <ul
                aria-label={`${group.label} technologies`}
                className="flex flex-wrap gap-2.5 sm:gap-3 lg:justify-end"
              >
                {group.items.map((item, tagIdx) => (
                  <li
                    key={item}
                    ref={(el) => {
                      if (!tagRefs.current[rowIdx]) {
                        tagRefs.current[rowIdx] = [];
                      }
                      tagRefs.current[rowIdx][tagIdx] = el;
                    }}
                    onPointerEnter={(e) =>
                      handleTagPointerEnter(rowIdx, tagIdx, e)
                    }
                    onPointerLeave={(e) =>
                      handleTagPointerLeave(rowIdx, tagIdx, e)
                    }
                    style={{
                      color: PALETTE.ink,
                      borderColor: PALETTE.restBorder,
                      backgroundColor: PALETTE.clearBg,
                    }}
                    className="rounded-full border px-4 py-2 font-social text-xs uppercase tracking-[0.06em] will-change-transform sm:px-5 sm:py-2.5 sm:text-[13px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Full-Width Bottom Hairline */}
            <div
              ref={(el) => {
                lineRefs.current[rowIdx] = el;
              }}
              style={{ backgroundColor: PALETTE.restLine }}
              className="relative z-10 h-px w-full"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
