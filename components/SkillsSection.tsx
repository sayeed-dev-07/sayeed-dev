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
  /** Optional handwritten word split inside the row title */
  handWord?: string;
  /** Optional subtle hand-drawn underline under the row title */
  underlineTitle?: boolean;
  /** Index of the featured pill styled with Caveat + hand-drawn SVG border loop */
  featuredIdx: number;
  wipeBgClass: string;
  activeText: string;
  activeTagBorder: string;
  activeLine: string;
  tagHoverBg: string;
  tagHoverText: string;
  cursorColor: string;
  items: string[];
}

// Hand-drawn closed pill/loop paths (viewBox 0 0 180 52) so adjacent rows vary organically
const BADGE_PATHS: readonly string[] = [
  "M14 9 C 46 3, 134 4, 166 10 C 175 13, 176 37, 165 43 C 134 49, 44 48, 15 43 C 4 39, 4 14, 14 9 Z",
  "M11 11 C 48 4, 132 5, 168 8 C 176 12, 175 39, 167 44 C 126 49, 48 47, 12 41 C 3 36, 4 16, 11 11 Z",
  "M16 8 C 52 5, 128 3, 165 11 C 176 16, 175 38, 163 44 C 130 48, 46 49, 13 42 C 4 38, 5 12, 16 8 Z",
  "M12 10 C 44 4, 136 6, 167 9 C 176 14, 174 37, 164 43 C 128 47, 42 49, 14 42 C 5 37, 4 15, 12 10 Z",
];

const TITLE_UNDERLINES: readonly string[] = [
  "M3 9 C 42 4, 96 12, 137 6",
  "M4 8 C 46 12, 92 4, 136 9",
];

const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages",
    label: "Languages",
    underlineTitle: true,
    featuredIdx: 1,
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
    featuredIdx: 1,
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
    label: "Backend &",
    handWord: "apis",
    featuredIdx: 0,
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
    underlineTitle: true,
    featuredIdx: 0,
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
    label: "Web",
    handWord: "animation",
    featuredIdx: 0,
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
    label: "Tools &",
    handWord: "state",
    featuredIdx: 2,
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

  // Hand-drawn SVG stroke ref (single oval loop around the handwritten accent word)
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

      const loops = loopRefs.current.filter(
        (el): el is SVGPathElement => el !== null
      );
      const allStrokes = loops;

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

          if (loops.length) {
            svgTl.to(
              loops,
              {
                drawSVG: "0% 100%",
                duration: 0.65,
                ease: "power2.inOut",
              },
              0.12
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
      tags.forEach((tag) => {
        const isHand = tag.dataset.handBadge === "true";
        gsap.set(tag, {
          color: group.activeText,
          borderColor: isHand ? PALETTE.clearBg : group.activeTagBorder,
          backgroundColor: PALETTE.clearBg,
        });
      });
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
      tags.forEach((tag) => {
        const isHand = tag.dataset.handBadge === "true";
        if (reduced) {
          gsap.set(tag, {
            color: group.activeText,
            borderColor: isHand ? PALETTE.clearBg : group.activeTagBorder,
            backgroundColor: PALETTE.clearBg,
          });
        } else {
          gsap.to(tag, {
            color: group.activeText,
            borderColor: isHand ? PALETTE.clearBg : group.activeTagBorder,
            duration: 0.28,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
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
      tags.forEach((tag) => {
        const isHand = tag.dataset.handBadge === "true";
        gsap.set(tag, {
          y: 0,
          scale: 1,
          color: PALETTE.ink,
          borderColor: isHand ? PALETTE.clearBg : PALETTE.restBorder,
          backgroundColor: PALETTE.clearBg,
        });
      });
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
      tags.forEach((tag) => {
        const isHand = tag.dataset.handBadge === "true";
        gsap.to(tag, {
          y: 0,
          scale: 1,
          color: PALETTE.ink,
          borderColor: isHand ? PALETTE.clearBg : PALETTE.restBorder,
          backgroundColor: PALETTE.clearBg,
          duration: 0.26,
          ease: "power2.out",
          overwrite: "auto",
        });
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

    const isHand = tag.dataset.handBadge === "true";
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isHand) {
      if (reduced) {
        gsap.set(tag, { y: 0, scale: 1 });
        return;
      }
      gsap.to(tag, {
        y: -2,
        scale: 1.05,
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto",
        force3D: true,
      });
      return;
    }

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

    const isHand = tag.dataset.handBadge === "true";
    const active = isRowActive(rowIdx);
    const nextColor = active ? group.activeText : PALETTE.ink;
    const nextBorder = isHand
      ? PALETTE.clearBg
      : active
        ? group.activeTagBorder
        : PALETTE.restBorder;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(tag, {
        y: 0,
        scale: 1,
        backgroundColor: PALETTE.clearBg,
        borderColor: nextBorder,
        color: nextColor,
      });
      return;
    }

    gsap.to(tag, {
      y: 0,
      scale: 1,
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
      className="relative w-full overflow-x-clip bg-spring pt-16 pb-0 text-ink sm:pt-24 lg:pt-28"
    >
      {/* Centered Poster Header with Hand-Drawn SVG Line & Symbol Accents */}
      <div
        ref={headerRef}
        className="mb-10 flex w-full flex-col items-center px-5 text-center sm:mb-14 sm:px-8 lg:mb-16 lg:px-12"
      >
        <h2
          id="skills-heading"
          className="font-impact text-[clamp(2.65rem,8vw,7.5rem)] uppercase leading-[0.88] tracking-[-0.02em] text-ink"
        >
          {/* Line 1: WHAT I BUILD */}
          <span className="inline-block">What I Build</span>

          {/* Line 2: & ship (handwritten with single oval loop) WITH */}
          <span className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 sm:mt-4 sm:gap-x-4 lg:mt-6 lg:gap-x-5">
            <span>&amp;</span>
            <span className="relative inline-block px-3.5 py-0.5 text-cinnabar sm:px-5 lg:px-6">
              <span className="relative z-10 inline-block -rotate-2 font-hand text-[1.12em] font-semibold lowercase leading-[0.84]">
                ship
              </span>
              {/* Single clean hand-drawn oval loop circling "ship" */}
              <svg
                viewBox="0 0 220 112"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-[6%] -inset-y-[10%] h-[120%] w-[112%] overflow-visible"
              >
                <path
                  ref={(el) => {
                    loopRefs.current[0] = el;
                  }}
                  d="M28 18 C 78 2, 162 4, 200 26 C 220 40, 218 82, 190 96 C 148 114, 52 112, 18 90 C -6 74, 2 30, 36 16 C 72 4, 128 6, 164 12"
                  stroke={PALETTE.cinnabar}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>With</span>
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
            <div className="relative z-10 flex w-full flex-col gap-3.5 px-5 py-6 sm:gap-4 sm:px-7 sm:py-7 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-10 lg:py-8 xl:px-14">
              <h3
                ref={(el) => {
                  titleRefs.current[rowIdx] = el;
                }}
                style={{ color: PALETTE.ink }}
                className="relative inline-flex shrink-0 flex-wrap items-baseline gap-x-2.5 self-start pb-1 font-impact text-[clamp(1.85rem,3.8vw,3.75rem)] uppercase leading-[0.9] tracking-[-0.015em] will-change-transform lg:self-auto"
              >
                <span>{group.label}</span>
                {group.handWord && (
                  <span className="inline-block -rotate-2 font-hand text-[1.12em] font-semibold lowercase leading-[0.82]">
                    {group.handWord}
                  </span>
                )}
                {group.underlineTitle && (
                  <svg
                    viewBox="0 0 140 14"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-2.5 w-full overflow-visible"
                  >
                    <path
                      d={TITLE_UNDERLINES[rowIdx % TITLE_UNDERLINES.length]}
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </h3>

              <ul
                aria-label={`${group.label}${group.handWord ? ` ${group.handWord}` : ""} technologies`}
                className="flex flex-wrap items-center gap-2 sm:gap-2.5 lg:justify-end"
              >
                {group.items.map((item, tagIdx) => {
                  const isFeatured = tagIdx === group.featuredIdx;
                  const tiltDeg = rowIdx % 2 === 0 ? -1.8 : 1.6;
                  return (
                    <li
                      key={item}
                      ref={(el) => {
                        if (!tagRefs.current[rowIdx]) {
                          tagRefs.current[rowIdx] = [];
                        }
                        tagRefs.current[rowIdx][tagIdx] = el;
                      }}
                      data-hand-badge={isFeatured ? "true" : undefined}
                      onPointerEnter={(e) =>
                        handleTagPointerEnter(rowIdx, tagIdx, e)
                      }
                      onPointerLeave={(e) =>
                        handleTagPointerLeave(rowIdx, tagIdx, e)
                      }
                      style={{
                        color: PALETTE.ink,
                        borderColor: isFeatured
                          ? PALETTE.clearBg
                          : PALETTE.restBorder,
                        backgroundColor: PALETTE.clearBg,
                        transform: isFeatured
                          ? `rotate(${tiltDeg}deg)`
                          : undefined,
                      }}
                      className={
                        isFeatured
                          ? "relative inline-flex items-center justify-center px-4 py-1.5 font-hand text-[1.2rem] font-semibold leading-none will-change-transform sm:px-4.5 sm:py-2 sm:text-[1.32rem]"
                          : "rounded-full border px-3.5 py-1.5 font-social text-[11px] uppercase tracking-[0.06em] will-change-transform sm:px-4 sm:py-2 sm:text-xs"
                      }
                    >
                      {isFeatured && (
                        <svg
                          viewBox="0 0 180 52"
                          fill="none"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                        >
                          <path
                            d={BADGE_PATHS[rowIdx % BADGE_PATHS.length]}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                      <span className="relative z-10">{item}</span>
                    </li>
                  );
                })}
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
