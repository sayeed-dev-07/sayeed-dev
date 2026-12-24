"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import projectsData from "@/public/data/projectData";
import { playProjectImageReveal, playUiSound } from "@/lib/ui-sounds";

gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger, useGSAP);

interface RawProject {
  id: string;
  name: string;
  type: string;
  tech: string[];
  live: string;
  frontEndCode?: string;
  backEndCode?: string;
  img: string;
  projectType: string;
}

interface CardPresentation {
  cursorColor: string;
  overlayClass: string;
  captionClass: string;
  placementClass: string;
  parallaxY: number;
}

interface ProjectCardItem extends RawProject, CardPresentation {}

// Editorial rhythm applied sequentially to entries from public/data/projectData.ts
// 1 col on mobile -> balanced 2 col on tablet -> staggered 12 col editorial grid on desktop
const CARD_PRESENTATIONS: CardPresentation[] = [
  {
    cursorColor: "cinnabar",
    overlayClass: "bg-ink/12 group-hover:bg-cinnabar/15",
    captionClass: "bg-spring/95 text-ink",
    placementClass: "sm:mt-0 lg:col-span-6 lg:mt-0",
    parallaxY: -22,
  },
  {
    cursorColor: "marigold",
    overlayClass: "bg-[#8d1414]/22 mix-blend-multiply group-hover:bg-[#8d1414]/10",
    captionClass: "bg-ink/85 text-spring",
    placementClass: "sm:mt-12 lg:col-span-5 lg:col-start-8 lg:mt-20",
    parallaxY: 28,
  },
  {
    cursorColor: "cobalt",
    overlayClass: "bg-ink/15 group-hover:bg-cobalt/20",
    captionClass: "bg-spring/95 text-ink",
    placementClass: "sm:mt-0 lg:col-span-5 lg:col-start-2 lg:mt-8",
    parallaxY: -18,
  },
  {
    cursorColor: "ink",
    overlayClass: "bg-spring/10 group-hover:bg-cinnabar/12",
    captionClass: "bg-cinnabar text-spring",
    placementClass: "sm:mt-12 lg:col-span-5 lg:col-start-8 lg:mt-24",
    parallaxY: 24,
  },
  {
    cursorColor: "cinnabar",
    overlayClass: "bg-ink/15 group-hover:bg-cinnabar/18",
    captionClass: "bg-ink/85 text-spring",
    placementClass: "sm:mt-0 lg:col-span-7 lg:col-start-1 lg:mt-12",
    parallaxY: -20,
  },
  {
    cursorColor: "cobalt",
    overlayClass: "bg-cobalt/12 group-hover:bg-cobalt/22",
    captionClass: "bg-spring/95 text-ink",
    placementClass: "sm:mt-12 lg:col-span-4 lg:col-start-9 lg:mt-32",
    parallaxY: 30,
  },
  {
    cursorColor: "marigold",
    overlayClass: "bg-ink/15 group-hover:bg-marigold/18",
    captionClass: "bg-marigold text-ink",
    placementClass: "sm:mt-0 lg:col-span-5 lg:col-start-1 lg:mt-10",
    parallaxY: -18,
  },
  {
    cursorColor: "ink",
    overlayClass: "bg-ink/12 group-hover:bg-cinnabar/15",
    captionClass: "bg-cinnabar text-spring",
    placementClass: "sm:mt-12 lg:col-span-6 lg:col-start-7 lg:mt-20",
    parallaxY: 24,
  },
];

const PROJECTS: ProjectCardItem[] = (projectsData as RawProject[]).map(
  (item, idx) => ({
    ...item,
    ...CARD_PRESENTATIONS[idx % CARD_PRESENTATIONS.length],
  })
);

interface RepeatedRow {
  id: string;
  text: string;
  startX: number;
  toneClass: string;
  /** Infinite marquee direction on smaller screens (< 1024px) */
  marqueeDir: "rtl" | "ltr";
  /** Seconds per seamless marquee loop on smaller screens */
  marqueeDuration: number;
}

const OUTER_TOP_ROWS: RepeatedRow[] = [
  {
    id: "top-1",
    text: "CRAFT • MOTION • CODE • ".repeat(6),
    startX: -62,
    toneClass: "text-ink/85",
    marqueeDir: "rtl",
    marqueeDuration: 24,
  },
  {
    id: "top-2",
    text: "FEEL • BUILD • INTERACT • ".repeat(6),
    startX: 62,
    toneClass: "text-ink/35",
    marqueeDir: "ltr",
    marqueeDuration: 30,
  },
  {
    id: "top-3",
    text: "STORY • RHYTHM • PIXELS • ".repeat(6),
    startX: -54,
    toneClass: "text-ink/75",
    marqueeDir: "rtl",
    marqueeDuration: 26,
  },
];

const OUTER_BOTTOM_ROWS: RepeatedRow[] = [
  {
    id: "bot-1",
    text: "DETAILS • DEPTH • PLAY • ".repeat(6),
    startX: 54,
    toneClass: "text-ink/75",
    marqueeDir: "ltr",
    marqueeDuration: 25,
  },
  {
    id: "bot-2",
    text: "DESIGN • FLUID • ALIVE • ".repeat(6),
    startX: -62,
    toneClass: "text-ink/35",
    marqueeDir: "rtl",
    marqueeDuration: 31,
  },
  {
    id: "bot-3",
    text: "MAKE • SHAPE • SHIP • ".repeat(6),
    startX: 62,
    toneClass: "text-ink/85",
    marqueeDir: "ltr",
    marqueeDuration: 23,
  },
];

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const wallPinRef = useRef<HTMLDivElement>(null);
  const wallFadeRef = useRef<HTMLDivElement>(null);
  const centerStatementRef = useRef<HTMLDivElement>(null);
  const outerRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const marqueeTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollHintRef = useRef<HTMLSpanElement>(null);

  // Hand-made SVG stroke refs over centerpiece text
  const strikePathRefs = useRef<(SVGPathElement | null)[]>([]);
  const underlinePathRef = useRef<SVGPathElement>(null);
  const loopPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const arrowPathRefs = useRef<(SVGPathElement | null)[]>([]);
  const sparkleGroupRef = useRef<SVGGElement>(null);
  const sparklePathRefs = useRef<(SVGPathElement | null)[]>([]);
  const crownPathRefs = useRef<(SVGPathElement | null)[]>([]);

  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const captionRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardsEndRef = useRef<HTMLDivElement>(null);

  // Pinned typographic wall (outside text converges to middle + hand-drawn SVGs draw on) + smooth translate & opacity cards
  useGSAP(
    () => {
      const section = sectionRef.current;
      const wallPin = wallPinRef.current;
      const wallFade = wallFadeRef.current;
      const centerStatement = centerStatementRef.current;
      if (!section || !wallPin || !wallFade || !centerStatement) return;

      const soundCancels: (() => void)[] = [];
      const mm = gsap.matchMedia();

      const getAllSvgStrokes = () =>
        [
          ...strikePathRefs.current,
          underlinePathRef.current,
          ...loopPathRefs.current,
          ...arrowPathRefs.current,
          ...sparklePathRefs.current,
          ...crownPathRefs.current,
        ].filter((el): el is SVGPathElement => el !== null);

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
          const cards = cardRefs.current.filter(
            (el): el is HTMLElement => el !== null
          );
          const captions = captionRefs.current.filter(
            (el): el is HTMLSpanElement => el !== null
          );
          const outerRows = outerRowRefs.current.filter(
            (el): el is HTMLDivElement => el !== null
          );
          const marqueeTracks = marqueeTrackRefs.current.filter(
            (el): el is HTMLDivElement => el !== null
          );
          const allSvgStrokes = getAllSvgStrokes();
          const strikePaths = strikePathRefs.current.filter(
            (el): el is SVGPathElement => el !== null
          );
          const loopPaths = loopPathRefs.current.filter(
            (el): el is SVGPathElement => el !== null
          );
          const arrowPaths = arrowPathRefs.current.filter(
            (el): el is SVGPathElement => el !== null
          );
          const sparklePaths = sparklePathRefs.current.filter(
            (el): el is SVGPathElement => el !== null
          );
          const crownPaths = crownPathRefs.current.filter(
            (el): el is SVGPathElement => el !== null
          );
          const allRepeatedMeta = [...OUTER_TOP_ROWS, ...OUTER_BOTTOM_ROWS];

          if (isReduced) {
            gsap.set(wallFade, { opacity: 0.22 });
            gsap.set(outerRows, { xPercent: 0, opacity: 1 });
            gsap.set(marqueeTracks, { xPercent: 0 });
            gsap.set(centerStatement, { opacity: 1, scale: 1, y: 0 });
            gsap.set(allSvgStrokes, { drawSVG: "0% 100%" });
            if (scrollHintRef.current) {
              gsap.set(scrollHintRef.current, { opacity: 0 });
            }
            gsap.set([...cards, ...captions], { opacity: 1, y: 0 });
            return;
          }

          // Start hand-made SVGs undrawn so they sketch themselves over the text
          gsap.set(allSvgStrokes, { drawSVG: "0% 0%" });

          // Subtle living hand-drawn float/wiggle on the sparkle cluster
          if (sparkleGroupRef.current) {
            gsap.to(sparkleGroupRef.current, {
              rotation: 12,
              scale: 1.08,
              transformOrigin: "50% 50%",
              duration: 1.9,
              ease: "sine.inOut",
              yoyo: true,
              repeat: -1,
            });
          }

          if (isDesktop) {
            // Pin the background typographic wall across the full Projects section on desktop
            ScrollTrigger.create({
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              pin: wallPin,
              pinSpacing: false,
              invalidateOnRefresh: true,
            });

            // Keep background text hidden offscreen until user scrolls into the section
            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              gsap.set(rowEl, {
                x: 0,
                xPercent: meta?.startX ?? 0,
                opacity: 0,
                force3D: true,
              });
            });
            gsap.set(marqueeTracks, { x: 0, xPercent: 0 });
            gsap.set(centerStatement, {
              scale: 0.92,
              y: 28,
              opacity: 0,
              force3D: true,
            });
            gsap.set(wallFade, { opacity: 1, scale: 1 });

            // 1) Scrubbed reveal with snap: true — text enters as you scroll and snaps cleanly to finished poster
            const wallTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: "top 60%",
                end: "top top",
                scrub: 0.75,
                snap: {
                  snapTo: [0, 1],
                  duration: { min: 0.25, max: 0.55 },
                  delay: 0.08,
                  ease: "power2.inOut",
                },
                invalidateOnRefresh: true,
              },
            });

            // Outside repeated rows sweep inward from left/right edges into the center
            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              const distFromCenter = Math.abs(idx - 2.5);
              wallTl.fromTo(
                rowEl,
                {
                  x: 0,
                  xPercent: meta?.startX ?? 0,
                  opacity: 0,
                },
                {
                  x: 0,
                  xPercent: 0,
                  opacity: 1,
                  duration: 0.62,
                  ease: "power3.out",
                  force3D: true,
                },
                0.02 + distFromCenter * 0.04
              );
            });

            // Centerpiece manifesto rises and settles sharp in the middle
            wallTl.fromTo(
              centerStatement,
              {
                scale: 0.92,
                y: 28,
                opacity: 0,
              },
              {
                scale: 1,
                y: 0,
                opacity: 1,
                duration: 0.52,
                ease: "power3.out",
                force3D: true,
              },
              0.08
            );

            // Hand-made SVGs sketch over the text as the poster locks in
            if (strikePaths.length) {
              wallTl.to(
                strikePaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.24,
                  stagger: 0.05,
                  ease: "power2.inOut",
                },
                0.32
              );
            }

            if (underlinePathRef.current) {
              wallTl.to(
                underlinePathRef.current,
                {
                  drawSVG: "0% 100%",
                  duration: 0.2,
                  ease: "power2.out",
                },
                0.42
              );
            }

            if (arrowPaths.length) {
              wallTl.to(
                arrowPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.22,
                  stagger: 0.05,
                  ease: "power2.inOut",
                },
                0.46
              );
            }

            if (loopPaths.length) {
              wallTl.to(
                loopPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.3,
                  stagger: 0.05,
                  ease: "power2.inOut",
                },
                0.52
              );
            }

            if (crownPaths.length) {
              wallTl.to(
                crownPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.2,
                  stagger: 0.04,
                  ease: "power2.out",
                },
                0.62
              );
            }

            if (sparklePaths.length) {
              wallTl.to(
                sparklePaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.2,
                  stagger: 0.03,
                  ease: "power2.out",
                },
                0.66
              );
            }

            // 2) After landing on the poster, dim it softly into background texture as cards glide up over it
            gsap.fromTo(
              wallFade,
              { opacity: 1, scale: 1 },
              {
                opacity: 0.17,
                scale: 1.03,
                ease: "power2.out",
                immediateRender: false,
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: () => `+=${Math.round(window.innerHeight * 0.72)}`,
                  scrub: 0.8,
                  invalidateOnRefresh: true,
                },
              }
            );

            // 3) Only AFTER all project cards have completely scrolled out of view, exit in exact reverse
            const cardsEnd = cardsEndRef.current;
            const wallExitTl = gsap.timeline({
              scrollTrigger: {
                trigger: cardsEnd ?? section,
                start: cardsEnd ? "top top" : "bottom bottom",
                endTrigger: section,
                end: "bottom bottom",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            });

            // Bring poster back crisp right as the last card clears the top edge
            wallExitTl.fromTo(
              wallFade,
              { opacity: 0.17, scale: 1.03 },
              {
                opacity: 1,
                scale: 1,
                duration: 0.22,
                ease: "power2.out",
                immediateRender: false,
              },
              0
            );

            // Reverse order of SVG draw-on: sparkle -> crown -> loop -> arrow -> underline -> strike
            if (sparklePaths.length) {
              wallExitTl.fromTo(
                sparklePaths,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.16,
                  stagger: { each: 0.02, from: "end" },
                  ease: "power2.in",
                  immediateRender: false,
                },
                0.22
              );
            }

            if (crownPaths.length) {
              wallExitTl.fromTo(
                crownPaths,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.16,
                  stagger: { each: 0.025, from: "end" },
                  ease: "power2.in",
                  immediateRender: false,
                },
                0.26
              );
            }

            if (loopPaths.length) {
              wallExitTl.fromTo(
                loopPaths,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.22,
                  stagger: { each: 0.03, from: "end" },
                  ease: "power2.inOut",
                  immediateRender: false,
                },
                0.32
              );
            }

            if (arrowPaths.length) {
              wallExitTl.fromTo(
                arrowPaths,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.18,
                  stagger: { each: 0.035, from: "end" },
                  ease: "power2.inOut",
                  immediateRender: false,
                },
                0.36
              );
            }

            if (underlinePathRef.current) {
              wallExitTl.fromTo(
                underlinePathRef.current,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.16,
                  ease: "power2.in",
                  immediateRender: false,
                },
                0.4
              );
            }

            if (strikePaths.length) {
              wallExitTl.fromTo(
                strikePaths,
                { drawSVG: "0% 100%" },
                {
                  drawSVG: "0% 0%",
                  duration: 0.18,
                  stagger: { each: 0.035, from: "end" },
                  ease: "power2.inOut",
                  immediateRender: false,
                },
                0.44
              );
            }

            // Centerpiece retreats back down the exact way it rose in
            wallExitTl.fromTo(
              centerStatement,
              { scale: 1, y: 0, opacity: 1 },
              {
                scale: 0.92,
                y: 28,
                opacity: 0,
                duration: 0.42,
                ease: "power3.in",
                force3D: true,
                immediateRender: false,
              },
              0.46
            );

            // Outer repeated rows slide back out to the exact same left/right edges they came from
            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              const distFromEdge = 2.5 - Math.abs(idx - 2.5);
              wallExitTl.fromTo(
                rowEl,
                { x: 0, xPercent: 0, opacity: 1 },
                {
                  x: 0,
                  xPercent: meta?.startX ?? 0,
                  opacity: 0,
                  duration: 0.46,
                  ease: "power3.in",
                  force3D: true,
                  immediateRender: false,
                },
                0.46 + distFromEdge * 0.035
              );
            });
          } else {
            // Touch & compact screens: native 60/120Hz scroll + CSS sticky (no ScrollSmoother, no snap)
            // Keep the exact same 3-phase choreography (enter -> dim behind cards -> exit in reverse)
            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              gsap.set(rowEl, {
                x: 0,
                xPercent: meta?.startX ?? 0,
                opacity: 0,
                force3D: true,
              });
            });
            gsap.set(marqueeTracks, { x: 0, xPercent: 0 });
            gsap.set(centerStatement, {
              scale: 0.94,
              y: 26,
              opacity: 0,
              force3D: true,
            });
            gsap.set(wallFade, { opacity: 1 });

            // One-shot hand-drawn SVG timeline (plays/reverses cleanly without per-pixel scrub jank)
            const svgDrawTl = gsap.timeline({ paused: true });
            if (strikePaths.length) {
              svgDrawTl.to(
                strikePaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.34,
                  stagger: 0.06,
                  ease: "power2.out",
                },
                0
              );
            }
            if (underlinePathRef.current) {
              svgDrawTl.to(
                underlinePathRef.current,
                {
                  drawSVG: "0% 100%",
                  duration: 0.28,
                  ease: "power2.out",
                },
                0.14
              );
            }
            if (arrowPaths.length) {
              svgDrawTl.to(
                arrowPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.28,
                  stagger: 0.05,
                  ease: "power2.out",
                },
                0.2
              );
            }
            if (loopPaths.length) {
              svgDrawTl.to(
                loopPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.36,
                  stagger: 0.05,
                  ease: "power2.out",
                },
                0.26
              );
            }
            const accentPaths = [...crownPaths, ...sparklePaths];
            if (accentPaths.length) {
              svgDrawTl.to(
                accentPaths,
                {
                  drawSVG: "0% 100%",
                  duration: 0.26,
                  stagger: 0.04,
                  ease: "power2.out",
                },
                0.38
              );
            }

            let posterEntered = false;
            let posterExiting = false;

            const syncSvgState = () => {
              if (posterEntered && !posterExiting) {
                svgDrawTl.play();
              } else {
                svgDrawTl.reverse();
              }
            };

            // 1) Enter: GPU-only xPercent/y/opacity scrub (no snap so touch flicks stay natural)
            const wallTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: "top 68%",
                end: "top top",
                scrub: 0.35,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const shouldShowSvgs = self.progress >= 0.45;
                  if (shouldShowSvgs !== posterEntered) {
                    posterEntered = shouldShowSvgs;
                    syncSvgState();
                  }
                },
              },
            });

            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              const distFromCenter = Math.abs(idx - 2.5);
              wallTl.fromTo(
                rowEl,
                {
                  x: 0,
                  xPercent: meta?.startX ?? 0,
                  opacity: 0,
                },
                {
                  x: 0,
                  xPercent: 0,
                  opacity: 1,
                  duration: 0.68,
                  ease: "power2.out",
                  force3D: true,
                },
                distFromCenter * 0.04
              );
            });

            wallTl.fromTo(
              centerStatement,
              {
                scale: 0.94,
                y: 26,
                opacity: 0,
              },
              {
                scale: 1,
                y: 0,
                opacity: 1,
                duration: 0.58,
                ease: "power2.out",
                force3D: true,
              },
              0.08
            );

            if (scrollHintRef.current) {
              wallTl.fromTo(
                scrollHintRef.current,
                { opacity: 1 },
                {
                  opacity: 0,
                  duration: 0.25,
                  ease: "power1.out",
                },
                0.72
              );
            }

            // 2) Dim opacity-only behind incoming cards (no full-screen scale rasterization on mobile)
            gsap.fromTo(
              wallFade,
              { opacity: 1 },
              {
                opacity: 0.17,
                ease: "none",
                immediateRender: false,
                scrollTrigger: {
                  trigger: section,
                  start: "top top",
                  end: () => `+=${Math.round(wallPin.offsetHeight * 0.52)}`,
                  scrub: 0.35,
                  invalidateOnRefresh: true,
                },
              }
            );

            // 3) Reverse exit after the last project card clears the top edge
            const cardsEnd = cardsEndRef.current;
            const wallExitTl = gsap.timeline({
              scrollTrigger: {
                trigger: cardsEnd ?? section,
                start: cardsEnd ? "top top" : "bottom bottom",
                endTrigger: section,
                end: "bottom bottom",
                scrub: 0.35,
                invalidateOnRefresh: true,
                onUpdate: (self) => {
                  const shouldExitSvgs = self.progress >= 0.28;
                  if (shouldExitSvgs !== posterExiting) {
                    posterExiting = shouldExitSvgs;
                    syncSvgState();
                  }
                },
              },
            });

            wallExitTl.fromTo(
              wallFade,
              { opacity: 0.17 },
              {
                opacity: 1,
                duration: 0.26,
                ease: "none",
                immediateRender: false,
              },
              0
            );

            wallExitTl.fromTo(
              centerStatement,
              { scale: 1, y: 0, opacity: 1 },
              {
                scale: 0.94,
                y: 26,
                opacity: 0,
                duration: 0.44,
                ease: "power2.in",
                force3D: true,
                immediateRender: false,
              },
              0.42
            );

            outerRows.forEach((rowEl, idx) => {
              const meta = allRepeatedMeta[idx];
              const distFromEdge = 2.5 - Math.abs(idx - 2.5);
              wallExitTl.fromTo(
                rowEl,
                { x: 0, xPercent: 0, opacity: 1 },
                {
                  x: 0,
                  xPercent: meta?.startX ?? 0,
                  opacity: 0,
                  duration: 0.48,
                  ease: "power2.in",
                  force3D: true,
                  immediateRender: false,
                },
                0.42 + distFromEdge * 0.035
              );
            });
          }

          // Smooth GPU translate + opacity reveal for project cards + dedicated reveal sound
          PROJECTS.forEach((project, idx) => {
            const card = cardRefs.current[idx];
            const caption = captionRefs.current[idx];
            if (!card) return;

            gsap.set(card, { opacity: 0, y: 48, force3D: true });
            if (caption) {
              gsap.set(caption, { opacity: 0, y: 12, force3D: true });
            }

            const cardTl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: "top 88%",
                once: true,
                invalidateOnRefresh: true,
              },
            });

            if (isDesktop) {
              cardTl.call(
                () => {
                  soundCancels.push(playProjectImageReveal(idx));
                },
                undefined,
                0.02
              );
            }

            cardTl.to(
              card,
              {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                force3D: true,
              },
              0
            );

            if (caption) {
              cardTl.to(
                caption,
                {
                  opacity: 1,
                  y: 0,
                  duration: 0.56,
                  ease: "power3.out",
                  force3D: true,
                },
                0.35
              );
            }

            const parallaxEl = parallaxRefs.current[idx];
            if (isDesktop && parallaxEl) {
              gsap.fromTo(
                parallaxEl,
                { y: -project.parallaxY * 0.5 },
                {
                  y: project.parallaxY * 0.5,
                  ease: "none",
                  scrollTrigger: {
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1.05,
                    invalidateOnRefresh: true,
                  },
                }
              );
            }
          });
        }
      );

      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
      const onFontsReady = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(onFontsReady);

      return () => {
        cancelAnimationFrame(refreshId);
        soundCancels.forEach((cancel) => cancel());
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      data-cursor-color="cinnabar"
      data-cursor-label="SCROLL DOWN"
      data-cursor-icon="down"
      data-cursor-variant="wave"
      aria-label="Selected projects"
      className="relative w-full overflow-x-clip bg-spring text-ink"
    >
      {/* Pinned full-viewport typographic wall: CSS sticky (svh) on touch/compact, GSAP pin on desktop */}
      <div
        ref={wallPinRef}
        aria-hidden="true"
        className="projects-wall-pin pointer-events-none z-0 flex w-full items-center justify-center overflow-hidden select-none"
      >
        <div
          ref={wallFadeRef}
          className="projects-wall-fade flex h-full w-full flex-col items-center justify-between gap-4 py-8 font-impact uppercase leading-[0.86] tracking-[0.01em] sm:gap-5 sm:py-10 lg:gap-0 lg:py-3"
        >
          {/* Outer TOP repeated lines: scroll-in + snap on desktop, infinite marquee on mobile/tablet */}
          <div className="flex w-full flex-col items-center justify-center gap-0.5 lg:gap-1">
            {OUTER_TOP_ROWS.map((row, idx) => (
              <div
                key={row.id}
                ref={(el) => {
                  outerRowRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
                className="w-full overflow-hidden will-change-[transform,opacity]"
              >
                <div
                  ref={(el) => {
                    marqueeTrackRefs.current[idx] = el;
                  }}
                  style={{ fontSize: "clamp(1.75rem, min(8.2dvh, 6.2vw), 7rem)" }}
                  className={`flex w-max whitespace-nowrap will-change-transform ${row.toneClass}`}
                >
                  <span className="shrink-0 pr-[0.3em]">
                    {row.text.trimEnd()}
                  </span>
                  <span aria-hidden="true" className="shrink-0 pr-[0.3em]">
                    {row.text.trimEnd()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Centerpiece manifesto with animated hand-made SVGs overlaid right on the words */}
          <div
            ref={centerStatementRef}
            style={{ opacity: 0 }}
            className="relative z-10 flex w-full max-w-[1420px] flex-col items-center justify-center px-5 py-4 text-center will-change-transform sm:px-8 lg:px-6 lg:py-1"
          >
            {/* Line 1: I DON'T CREATE WEBSITES (with hand-drawn strike-through over WEBSITES) */}
            <div
              className="relative flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 leading-[0.9] sm:gap-x-3.5 lg:gap-x-5"
              style={{ fontSize: "clamp(2.1rem, min(11dvh, 7.6vw), 8.8rem)" }}
            >
              <span className="text-ink">I DON&apos;T CREATE</span>

              <span className="relative inline-block text-ink/45">
                WEBSITES
                {/* Hand-drawn double slash strike-through over WEBSITES */}
                <svg
                  viewBox="0 0 320 96"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-[6%] top-[4%] h-[92%] w-[112%] overflow-visible"
                >
                  <path
                    ref={(el) => {
                      strikePathRefs.current[0] = el;
                    }}
                    d="M8 62 C 74 44, 152 38, 224 46 C 266 50, 294 38, 314 32"
                    stroke="#e33529"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                  <path
                    ref={(el) => {
                      strikePathRefs.current[1] = el;
                    }}
                    d="M16 40 C 86 58, 178 48, 250 56 C 278 59, 296 52, 310 58"
                    stroke="#1c1b1a"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </div>

            {/* Line 2: I CREATE EXPERIENCES (with hand-drawn underline, curved arrow, circle loop, crown & sparkles) */}
            <div
              className="relative mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 leading-[0.92] sm:mt-3 sm:gap-x-3.5 lg:mt-1 lg:gap-x-5"
              style={{ fontSize: "clamp(2.2rem, min(11.8dvh, 8vw), 9.6rem)" }}
            >
              {/* Hand-drawn swoopy arrow pointing from above-left down into EXPERIENCES */}
              <svg
                viewBox="0 0 110 74"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute -top-7 left-[8%] hidden h-10 w-16 overflow-visible sm:block lg:-top-9 lg:left-[16%] lg:h-16 lg:w-24"
              >
                <path
                  ref={(el) => {
                    arrowPathRefs.current[0] = el;
                  }}
                  d="M8 10 C 30 6, 48 26, 44 48 C 42 58, 60 64, 92 54"
                  stroke="#2b52d9"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  ref={(el) => {
                    arrowPathRefs.current[1] = el;
                  }}
                  d="M78 44 L 96 53 L 82 67"
                  stroke="#2b52d9"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <span className="relative inline-block text-ink">
                I CREATE
                {/* Hand-drawn marker underline under I CREATE */}
                <svg
                  viewBox="0 0 240 24"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full overflow-visible sm:-bottom-1.5 sm:h-4 lg:-bottom-2.5 lg:h-5"
                >
                  <path
                    ref={underlinePathRef}
                    d="M4 14 C 58 6, 124 20, 178 10 C 204 6, 224 12, 236 9"
                    stroke="#f2a900"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>

              <span className="relative inline-block px-2.5 text-cinnabar sm:px-4 lg:px-5">
                EXPERIENCES
                {/* Hand-drawn organic oval loop circling EXPERIENCES */}
                <svg
                  viewBox="0 0 420 128"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-[4%] -inset-y-[12%] h-[124%] w-[108%] overflow-visible"
                >
                  <path
                    ref={(el) => {
                      loopPathRefs.current[0] = el;
                    }}
                    d="M46 20 C 148 2, 316 4, 386 30 C 424 44, 418 92, 368 108 C 292 130, 94 128, 30 102 C -12 84, 2 34, 62 18 C 122 4, 220 6, 286 14"
                    stroke="#e33529"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    ref={(el) => {
                      loopPathRefs.current[1] = el;
                    }}
                    d="M66 116 C 148 126, 288 124, 356 106"
                    stroke="#1c1b1a"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Tiny hand-drawn energy rays / crown ticks above EXPERIENCES */}
                <svg
                  viewBox="0 0 80 42"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 left-[38%] h-5 w-11 overflow-visible sm:-top-6 sm:h-7 sm:w-14 lg:-top-8 lg:h-9 lg:w-20"
                >
                  <path
                    ref={(el) => {
                      crownPathRefs.current[0] = el;
                    }}
                    d="M16 34 L 8 16"
                    stroke="#f2a900"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    ref={(el) => {
                      crownPathRefs.current[1] = el;
                    }}
                    d="M40 30 L 40 6"
                    stroke="#f2a900"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <path
                    ref={(el) => {
                      crownPathRefs.current[2] = el;
                    }}
                    d="M64 34 L 74 17"
                    stroke="#f2a900"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Hand-drawn sparkle burst drifting gently beside top-right */}
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-4 -right-3 h-7 w-7 overflow-visible sm:-top-5 sm:-right-7 sm:h-10 sm:w-10 lg:-top-7 lg:-right-10 lg:h-14 lg:w-14"
                >
                  <g ref={sparkleGroupRef}>
                    <path
                      ref={(el) => {
                        sparklePathRefs.current[0] = el;
                      }}
                      d="M32 4 C 34 20, 34 24, 32 60"
                      stroke="#2b52d9"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      ref={(el) => {
                        sparklePathRefs.current[1] = el;
                      }}
                      d="M4 32 C 22 30, 38 34, 60 31"
                      stroke="#2b52d9"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      ref={(el) => {
                        sparklePathRefs.current[2] = el;
                      }}
                      d="M15 16 L 23 24"
                      stroke="#e33529"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <path
                      ref={(el) => {
                        sparklePathRefs.current[3] = el;
                      }}
                      d="M49 48 L 41 40"
                      stroke="#e33529"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </span>
            </div>
          </div>

          {/* Outer BOTTOM repeated lines: scroll-in + snap on desktop, infinite marquee on mobile/tablet */}
          <div className="flex w-full flex-col items-center justify-center gap-0.5 lg:gap-1">
            {OUTER_BOTTOM_ROWS.map((row, idx) => {
              const rowIndex = OUTER_TOP_ROWS.length + idx;
              return (
                <div
                  key={row.id}
                  ref={(el) => {
                    outerRowRefs.current[rowIndex] = el;
                  }}
                  style={{ opacity: 0 }}
                  className="w-full overflow-hidden will-change-[transform,opacity]"
                >
                  <div
                    ref={(el) => {
                      marqueeTrackRefs.current[rowIndex] = el;
                    }}
                    style={{
                      fontSize: "clamp(1.75rem, min(8.2dvh, 6.2vw), 7rem)",
                    }}
                    className={`flex w-max whitespace-nowrap will-change-transform ${row.toneClass}`}
                  >
                    <span className="shrink-0 pr-[0.3em]">
                      {row.text.trimEnd()}
                    </span>
                    <span aria-hidden="true" className="shrink-0 pr-[0.3em]">
                      {row.text.trimEnd()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Touch/click-device scroll cue (desktop fine pointer uses the wave SCROLL DOWN cursor) */}
        <span
          ref={scrollHintRef}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 font-social text-[10px] uppercase tracking-[0.22em] text-cinnabar [@media(hover:hover)_and_(pointer:fine)]:hidden"
        >
          scroll down ↓
        </span>
      </div>

      {/* Responsive staggered project cards sourced from public/data/projectData.ts */}
      <div className="projects-cards-wrap relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-4 pb-0 sm:px-8 sm:pt-6 lg:px-14 lg:pt-0">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:items-start sm:gap-x-6 sm:gap-y-10 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12">
          {PROJECTS.map((project, idx) => (
            <div
              key={project.id}
              ref={(el) => {
                parallaxRefs.current[idx] = el;
              }}
              className={`will-change-transform ${project.placementClass}`}
            >
              <article
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ opacity: 0 }}
                className="group relative will-change-transform"
              >
                {/* Ready for a dedicated project route — plays tactile click sound without opening a modal */}
                <button
                  type="button"
                  onClick={() => playUiSound("navClick")}
                  data-cursor-label="OPEN"
                  data-cursor-icon=""
                  data-cursor-variant="wave"
                  data-cursor-color={project.cursorColor}
                  data-custom-sound
                  aria-label={`Open ${project.name}`}
                  className="flex w-full flex-col gap-3 text-left transition-transform duration-150 ease-out active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-cinnabar"
                >
                  <div className="relative w-full overflow-hidden rounded-[2px] bg-ink shadow-[0_18px_42px_rgba(28,27,26,0.14)]">
                    <Image
                      src={project.img}
                      alt={project.name}
                      width={2174}
                      height={1358}
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, (max-width: 1280px) 58vw, 840px"
                      className="block h-auto w-full transition-transform duration-500 ease-out will-change-transform group-hover:scale-[1.03]"
                    />

                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-colors duration-500 ${project.overlayClass}`}
                    />

                    {/* Always-visible OPEN cue on touch/click devices (no hover cursor available) */}
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-ink/82 px-3 py-1.5 font-social text-[10px] leading-none uppercase tracking-[0.16em] text-spring backdrop-blur-[2px] [@media(hover:hover)_and_(pointer:fine)]:hidden"
                    >
                      Open ↗
                    </span>

                    {/* Project type caption badge — no numbers */}
                    <span
                      ref={(el) => {
                        captionRefs.current[idx] = el;
                      }}
                      className={`absolute bottom-3 left-3 max-w-[85%] px-2.5 py-1.5 font-social text-[10px] leading-snug tracking-[0.04em] transition-transform duration-300 ease-out group-hover:translate-x-1 sm:bottom-4 sm:left-4 sm:px-3 sm:text-[11px] lg:bottom-5 lg:left-5 lg:text-xs ${project.captionClass}`}
                    >
                      {project.type}
                    </span>
                  </div>

                  {/* Clean card title bar directly underneath the frame */}
                  <div className="flex items-baseline justify-between gap-3 px-0.5 pt-0.5 sm:gap-4 sm:pt-1">
                    <h3 className="font-impact text-[clamp(1.45rem,2.6vw,2.25rem)] leading-[0.92] uppercase tracking-tight text-ink transition-colors duration-300 group-hover:text-cinnabar">
                      {project.name}
                    </h3>
                    <div className="flex shrink-0 items-center gap-2 font-social text-[10px] uppercase tracking-[0.16em] text-ink/60 sm:gap-2.5 md:text-[11px]">
                      <span>{project.projectType}</span>
                      <span
                        aria-hidden="true"
                        className="text-sm leading-none text-cinnabar transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1"
                      >
                        ↗
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            </div>
          ))}
        </div>
        {/* Marker sitting right beneath the last card so desktop exit waits until all cards clear the top edge */}
        <div ref={cardsEndRef} aria-hidden="true" className="h-px w-full" />
      </div>

      {/* Runway giving uninterrupted space to reverse cleanly after all cards clear (~65svh on touch/compact, ~85dvh on desktop) */}
      <div aria-hidden="true" className="projects-wall-runway" />
    </section>
  );
}
