"use client";

import { useEffect, useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { ProjectItem } from "@/public/data/projectData";
import Footer from "@/components/Footer";
import {
  FooterRevealSpacer,
  FooterRevealText,
} from "@/components/FooterReveal";
import SmoothScroll from "@/components/SmoothScroll";
import { playUiSound } from "@/lib/ui-sounds";
import {
  AccentTitleSvg,
  LeadTitleSvg,
  TailTitleSvg,
} from "@/components/ProjectTitleSvg";

gsap.registerPlugin(
  CustomEase,
  DrawSVGPlugin,
  MorphSVGPlugin,
  ScrollTrigger,
  ScrollSmoother,
  useGSAP
);

const METRIC_ROLL_EASE = "metric-nav-roll";
const METRIC_ROLL_DURATION = 1.1;

function buildDigitStrip(target: number, fromBottom: boolean): number[] {
  // Always visibly roll through digits (even when target is 0)
  const countUp =
    target === 0
      ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
      : Array.from({ length: target + 1 }, (_, i) => i);
  return fromBottom ? countUp : [...countUp].reverse();
}

function MetricOdometer({
  value,
  metricIdx,
}: {
  value: string;
  metricIdx: number;
}) {
  let digitCounter = 0;

  return (
    <span className="inline-flex items-baseline font-impact text-[clamp(2rem,4vw,3rem)] leading-none text-cinnabar">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex items-center leading-none">
        {Array.from(value).map((ch, charIdx) => {
          if (!/^\d$/.test(ch)) {
            return (
              <span
                key={`sym-${charIdx}`}
                className="inline-flex h-[1em] items-center leading-none"
              >
                {ch}
              </span>
            );
          }

          const target = Number(ch);
          const currentDigitIdx = digitCounter++;
          // Alternate every digit (and starting direction across metrics): one comes from down, next from up
          const fromBottom = (metricIdx + currentDigitIdx) % 2 === 0;
          const strip = buildDigitStrip(target, fromBottom);
          const endShift = -((strip.length - 1) / strip.length) * 100;
          const startYPercent = fromBottom ? 0 : endShift;
          const endYPercent = fromBottom ? endShift : 0;

          return (
            <span
              key={`dig-${charIdx}`}
              className="relative inline-block h-[1em] overflow-hidden leading-none"
            >
              <span
                data-metric-reel
                data-metric-idx={metricIdx}
                data-digit-idx={currentDigitIdx}
                data-start-y={startYPercent}
                data-end-y={endYPercent}
                className="flex flex-col leading-none will-change-transform"
                style={{
                  transform: `translate3d(0, ${startYPercent}%, 0)`,
                }}
              >
                {strip.map((n, i) => (
                  <span
                    key={i}
                    className="flex h-[1em] items-center justify-center leading-none"
                  >
                    {n}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

// Hand-drawn closed arrow silhouette in a shared 0 0 100 100 space matching HamburgerMenu's exact cloud morph
const BACK_ARROW_PATH =
  "M 14 48 C 25 36, 36 25, 44 17 C 48 14, 53 19, 49 24 C 42 32, 34 39, 29 44 C 49 41, 67 42, 84 43 C 89 44, 89 53, 83 54 C 66 56, 48 57, 30 55 C 36 62, 43 69, 49 75 C 53 80, 46 86, 41 81 C 31 71, 21 62, 13 54 C 10 51, 10 50, 14 48 Z";
const CUTOUT_SEED_PATH =
  "M38 48.5L62 48.5A1.5 1.5 0 0 1 62 51.5L38 51.5A1.5 1.5 0 0 1 38 48.5Z";
const CLOUD_OUTER_PATH =
  "M43.46 19.14C48.14 18.24 53.48 20.15 56.55 23.79C56.81 24.1 57.06 24.41 57.32 24.72C57.76 24.43 58.19 24.14 58.63 23.85C62.53 21.24 65.7 20.32 70.83 20.31C72.06 20.31 73.29 20.31 74.52 20.31C75.12 20.52 75.72 20.72 76.32 20.93C82.61 23.14 87.64 27.31 90.18 32.42C94 40.04 91.94 50.66 85.83 54.89C85.68 54.99 85.53 55.1 85.38 55.2C85.48 55.68 85.59 56.15 85.69 56.63C86.05 58.4 86.06 61.74 85.7 63.39C83.28 74.87 68.69 80.02 56.71 73.63C56.11 73.31 55.52 72.99 54.92 72.67C54.34 73.26 53.75 73.85 53.17 74.44C45.91 81.76 31.93 80.17 27.71 71.56C27.47 71.06 27.22 70.56 26.98 70.06C26.61 70.02 26.25 69.97 25.88 69.93C14.37 68.59 6.06 56.94 6.02 42.08C6 33.69 6.93 32.85 12.24 36.47C16.43 39.32 17.32 39.74 19.78 40C20.18 40.04 20.57 40.09 20.97 40.13C21.08 39.77 21.2 39.41 21.31 39.05C22.65 34.82 26.82 31.94 31.29 32.18C31.84 32.21 32.4 32.25 32.95 32.28C32.95 31.92 32.95 31.56 32.95 31.2C32.95 25.66 37.67 20.25 43.46 19.14Z";
const CLOUD_INNER_PATH =
  "M49.13 23.5C54.77 25.54 57.62 32.54 54.94 37.78C52.91 41.76 47.44 42.42 47.03 38.74C46.81 36.75 46.31 36.11 44.96 36.11C42.14 36.11 42.15 40.62 44.99 43.3C52.15 50.08 63.14 39.46 59.54 29.23C59.23 28.36 59.28 28.31 61.62 26.84C74.98 18.47 92.69 32.34 86.98 46.7C85.21 51.16 81.86 53.25 76.51 53.22C72.1 53.21 69.74 51.44 68.93 47.56C67.94 42.77 73.34 39.47 77.49 42.32C78.99 43.36 80.32 43.23 80.95 42.01C82.72 38.58 74.86 35.69 70.09 38.03C61.96 42.01 63.71 54.64 72.72 57.06C74.42 57.51 78.62 57.53 80.19 57.09C81.53 56.72 81.39 56.63 81.62 57.88C83.04 65.4 77.09 71.91 68.46 72.24C63.57 72.42 58.86 70.95 56.39 68.45C54.39 66.43 53.13 66.6 51.95 69C48.19 76.66 35.02 77.13 31.29 69.72C28.82 64.82 29.34 60.43 32.55 59.06C35.38 57.85 37.78 58.76 38.53 61.35C39.33 64.1 42.61 63.98 42.61 61.21C42.61 57.63 39.03 54.48 34.95 54.48C29.24 54.48 25.19 58.78 25.63 64.38C25.75 65.88 25.74 65.89 23.87 65.27C16.86 62.97 12.36 57.21 10.59 48.29C10.07 45.68 9.83 39.95 10.24 40.19C10.38 40.28 11.13 40.76 11.9 41.28C15 43.36 17.19 44.07 20.43 44.07C24.06 44.06 24.68 43.69 25.09 41.34C25.8 37.25 29.49 35.19 33.23 36.8C36.18 38.06 36.93 37.47 36.93 33.84C36.93 25.6 42.32 21.03 49.13 23.5Z";

interface ProjectDetailViewProps {
  project: ProjectItem;
  nextProject: ProjectItem;
}

export default function ProjectDetailView({
  project,
  nextProject,
}: ProjectDetailViewProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const backMorphPathRef = useRef<SVGPathElement>(null);
  const backCutoutRef = useRef<SVGPathElement>(null);
  const backMaskId = `back-cloud-mask-${useId().replace(/:/g, "")}`;
  const { details } = project;

  const morphBackToCloud = (toCloud: boolean) => {
    const pathEl = backMorphPathRef.current;
    const cutoutEl = backCutoutRef.current;
    if (!pathEl || !cutoutEl) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      gsap.set(pathEl, {
        attr: { d: toCloud ? CLOUD_OUTER_PATH : BACK_ARROW_PATH },
        fill: toCloud ? "#e33529" : "#1c1b1a",
      });
      gsap.set(cutoutEl, {
        attr: { d: toCloud ? CLOUD_INNER_PATH : CUTOUT_SEED_PATH },
        opacity: toCloud ? 1 : 0,
      });
      return;
    }

    gsap.killTweensOf([pathEl, cutoutEl]);
    gsap.to(pathEl, {
      morphSVG: toCloud ? CLOUD_OUTER_PATH : BACK_ARROW_PATH,
      fill: toCloud ? "#e33529" : "#1c1b1a",
      scale: toCloud ? 1.06 : 1,
      transformOrigin: "50% 50%",
      duration: toCloud ? 0.44 : 0.34,
      ease: toCloud ? "back.out(1.4)" : "power2.inOut",
    });
    gsap.to(cutoutEl, {
      morphSVG: toCloud ? CLOUD_INNER_PATH : CUTOUT_SEED_PATH,
      opacity: toCloud ? 1 : 0,
      duration: toCloud ? 0.42 : 0.24,
      delay: toCloud ? 0.04 : 0,
      ease: toCloud ? "power3.out" : "power2.in",
    });
  };

  const isReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hoverLogo = (e: React.SyntheticEvent<HTMLElement>, entering: boolean) => {
    const target = e.currentTarget.querySelector<HTMLElement>("[data-logo-mark]");
    if (!target) return;
    if (isReducedMotion()) {
      gsap.set(target, { opacity: entering ? 0.82 : 1, scale: 1 });
      return;
    }
    gsap.to(target, {
      opacity: entering ? 0.82 : 1,
      scale: entering ? 0.96 : 1,
      duration: 0.26,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const hoverActionPrimary = (
    e: React.SyntheticEvent<HTMLElement>,
    entering: boolean
  ) => {
    const el = e.currentTarget;
    if (isReducedMotion()) {
      gsap.set(el, { backgroundColor: entering ? "#e33529" : "#1c1b1a", y: 0 });
      return;
    }
    gsap.to(el, {
      backgroundColor: entering ? "#e33529" : "#1c1b1a",
      y: entering ? -2 : 0,
      duration: 0.24,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const hoverActionSecondary = (
    e: React.SyntheticEvent<HTMLElement>,
    entering: boolean
  ) => {
    const el = e.currentTarget;
    if (isReducedMotion()) {
      gsap.set(el, {
        backgroundColor: entering ? "#2b52d9" : "rgba(43, 82, 217, 0)",
        borderColor: entering ? "#2b52d9" : "rgba(28, 27, 26, 0.25)",
        color: entering ? "#f3f3e9" : "#1c1b1a",
        y: 0,
      });
      return;
    }
    gsap.to(el, {
      backgroundColor: entering ? "#2b52d9" : "rgba(43, 82, 217, 0)",
      borderColor: entering ? "#2b52d9" : "rgba(28, 27, 26, 0.25)",
      color: entering ? "#f3f3e9" : "#1c1b1a",
      y: entering ? -2 : 0,
      duration: 0.24,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const hoverNextProject = (
    e: React.SyntheticEvent<HTMLElement>,
    entering: boolean
  ) => {
    const root = e.currentTarget;
    const title = root.querySelector<HTMLElement>("[data-next-title]");
    const arrow = root.querySelector<HTMLElement>("[data-next-arrow]");
    const img = root.querySelector<HTMLElement>("[data-next-img] img");
    if (isReducedMotion()) {
      if (title) gsap.set(title, { color: entering ? "#e33529" : "#1c1b1a" });
      if (arrow) gsap.set(arrow, { x: 0 });
      if (img) gsap.set(img, { scale: 1 });
      return;
    }
    if (title) {
      gsap.to(title, {
        color: entering ? "#e33529" : "#1c1b1a",
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (arrow) {
      gsap.to(arrow, {
        x: entering ? 10 : 0,
        duration: 0.3,
        ease: "power3.out",
        overwrite: "auto",
        force3D: true,
      });
    }
    if (img) {
      gsap.to(img, {
        scale: entering ? 1.06 : 1,
        duration: 0.5,
        ease: "power3.out",
        overwrite: "auto",
        force3D: true,
      });
    }
  };

  useEffect(() => {
    const smoother = ScrollSmoother.get();
    if (smoother) {
      smoother.scrollTo(0, false);
    } else {
      window.scrollTo(0, 0);
    }
  }, [project.id]);

  useGSAP(
    () => {
      const page = pageRef.current;
      if (!page) return;

      const allStrokes = gsap.utils.toArray<SVGPathElement>(
        "[data-title-svg]",
        page
      );
      const metricReels = gsap.utils.toArray<HTMLElement>(
        "[data-metric-reel]",
        page
      );
      const impactSection = page.querySelector<HTMLElement>("[data-impact-section]");
      const header = headerRef.current;
      const main = mainRef.current;

      // Register the nav link custom roll timing curve: cubic-bezier(0.16, 1, 0.3, 1)
      CustomEase.create(METRIC_ROLL_EASE, "M0,0 C0.16,1 0.3,1 1,1");

      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isMotion: "(prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced } = context.conditions ?? {};
          const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]", page);

          // Keep header hidden while the top 30svh hero image is still in view; reveal once covered by <main>
          if (header && main) {
            const setHeaderVisible = (visible: boolean) => {
              gsap.killTweensOf(header);
              if (isReduced) {
                gsap.set(header, { autoAlpha: visible ? 1 : 0, y: 0 });
                return;
              }
              gsap.to(header, {
                autoAlpha: visible ? 1 : 0,
                y: visible ? 0 : -14,
                duration: visible ? 0.32 : 0.22,
                ease: visible ? "power3.out" : "power2.in",
                force3D: true,
              });
            };

            gsap.set(header, {
              autoAlpha: 0,
              y: isReduced ? 0 : -14,
              force3D: true,
            });

            ScrollTrigger.create({
              trigger: main,
              start: "top top",
              invalidateOnRefresh: true,
              onEnter: () => setHeaderVisible(true),
              onEnterBack: () => setHeaderVisible(true),
              onLeaveBack: () => setHeaderVisible(false),
            });
          }

          if (isReduced) {
            gsap.set(reveals, { opacity: 1, y: 0 });
            if (allStrokes.length) {
              gsap.set(allStrokes, { drawSVG: "0% 100%" });
            }
            metricReels.forEach((reel) => {
              const endY = parseFloat(reel.dataset.endY ?? "0");
              gsap.set(reel, { y: 0, yPercent: endY });
            });
            return;
          }

          // Project-specific hand-drawn SVG accents sketch around the headline
          if (allStrokes.length) {
            gsap.set(allStrokes, { drawSVG: "0% 0%" });
            gsap.to(allStrokes, {
              drawSVG: "0% 100%",
              duration: 0.56,
              stagger: 0.09,
              delay: 0.16,
              ease: "power2.inOut",
            });
          }

          // Impact odometer count-up triggers via ScrollTrigger when the numbers are well inside view
          if (impactSection && metricReels.length) {
            metricReels.forEach((reel) => {
              const startY = parseFloat(reel.dataset.startY ?? "0");
              gsap.set(reel, { y: 0, yPercent: startY, force3D: true });
            });

            const metricTl = gsap.timeline({
              scrollTrigger: {
                trigger: impactSection,
                start: "top 80%",
                once: true,
                invalidateOnRefresh: true,
              },
            });

            metricReels.forEach((reel) => {
              const endY = parseFloat(reel.dataset.endY ?? "0");
              const mIdx = Number(reel.dataset.metricIdx ?? 0);
              const dIdx = Number(reel.dataset.digitIdx ?? 0);
              metricTl.to(
                reel,
                {
                  y: 0,
                  yPercent: endY,
                  duration: METRIC_ROLL_DURATION,
                  ease: METRIC_ROLL_EASE,
                  force3D: true,
                },
                mIdx * 0.08 + dIdx * 0.055
              );
            });
          }

          // Crisp staggered fade-up reveals for editorial case-study sections
          reveals.forEach((el) => {
            gsap.fromTo(
              el,
              { opacity: 0, y: 28 },
              {
                opacity: 1,
                y: 0,
                duration: 0.72,
                ease: "power3.out",
                force3D: true,
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  once: true,
                  invalidateOnRefresh: true,
                },
              }
            );
          });
        }
      );

      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
      const onFontsReady = () => ScrollTrigger.refresh();
      const onLoad = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(onFontsReady);
      window.addEventListener("load", onLoad, { once: true });

      return () => {
        cancelAnimationFrame(refreshId);
        window.removeEventListener("load", onLoad);
        mm.revert();
      };
    },
    { scope: pageRef, dependencies: [project.id] }
  );

  return (
    <div
      ref={pageRef}
      data-cursor-color="cinnabar"
      className="relative min-h-dvh w-full bg-spring text-ink"
    >
      {/* Floating header: hidden while the top 30svh image is in view, revealed once scrolled past it */}
      <header
        ref={headerRef}
        style={{ opacity: 0, visibility: "hidden" }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 will-change-transform sm:px-8 sm:py-5 lg:px-12"
      >
        <Link
          href="/"
          onClick={() => playUiSound("navClick")}
          onPointerEnter={(e) => hoverLogo(e, true)}
          onPointerLeave={(e) => hoverLogo(e, false)}
          onFocus={(e) => hoverLogo(e, true)}
          onBlur={(e) => hoverLogo(e, false)}
          data-custom-sound
          data-cursor-color="cinnabar"
          aria-label="Back to home"
          className="pointer-events-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cinnabar"
        >
          <span
            data-logo-mark
            aria-hidden="true"
            className="block h-8 aspect-[122.13/43.45] bg-cinnabar drop-shadow-[0_1px_6px_rgba(28,27,26,0.35)] will-change-transform sm:h-9"
            style={{
              WebkitMaskImage: 'url("/logo/logo.svg")',
              maskImage: 'url("/logo/logo.svg")',
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskPosition: "left center",
              maskPosition: "left center",
            }}
          />
        </Link>

        <Link
          href="/"
          onClick={() => playUiSound("navClick")}
          onPointerEnter={() => morphBackToCloud(true)}
          onPointerLeave={() => morphBackToCloud(false)}
          onFocus={() => morphBackToCloud(true)}
          onBlur={() => morphBackToCloud(false)}
          data-custom-sound
          data-cursor-color="cinnabar"
          data-cursor-label="HOME"
          data-cursor-variant="wave"
          data-cursor-bg="none"
          aria-label="Back to home"
          className="pointer-events-auto relative z-50 flex h-11 w-11 items-center justify-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cinnabar md:h-12 md:w-12"
        >
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className="h-8 w-8 overflow-visible drop-shadow-[0_1px_6px_rgba(243,243,233,0.75)] md:h-9 md:w-9"
          >
            <defs>
              <mask
                id={backMaskId}
                maskUnits="userSpaceOnUse"
                x="-20"
                y="-20"
                width="140"
                height="140"
              >
                <rect x="-20" y="-20" width="140" height="140" fill="white" />
                <path
                  ref={backCutoutRef}
                  d={CUTOUT_SEED_PATH}
                  fill="black"
                  style={{ opacity: 0 }}
                />
              </mask>
            </defs>

            <path
              ref={backMorphPathRef}
              d={BACK_ARROW_PATH}
              fill="#1c1b1a"
              mask={`url(#${backMaskId})`}
            />
          </svg>
        </Link>
      </header>

      {/* Fixed top image (30% viewport height): sits behind SmoothScroll for a pure scroll-under reveal */}
      <div className="fixed inset-x-0 top-0 z-0 h-[30svh] w-full overflow-hidden bg-ink">
        <Image
          src={project.img}
          alt={`${project.name} hero preview`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top"
        />
      </div>

      {/* Fixed watermark revealed beneath the main footer when scrolled to the bottom */}
      <FooterRevealText />

      {/* Smooth-scrolled opaque cream case-study sheet gliding directly over the fixed top image */}
      <SmoothScroll>
        <div className="relative z-10 w-full pt-[30svh]">
          <main
            ref={mainRef}
            className="w-full bg-spring shadow-[0_-24px_64px_rgba(28,27,26,0.18)]"
          >
        <div className="mx-auto w-full max-w-[1180px] px-5 pt-16 pb-20 sm:px-8 sm:pt-22 sm:pb-24 lg:px-12 lg:pt-26 lg:pb-28">
          {/* 1. Centered poster headline with unique per-project hand-drawn SVG shapes & cursive script accent */}
          <header data-reveal className="text-center">
            <p className="mb-3 font-note text-base tracking-[0.04em] text-cobalt sm:mb-4 sm:text-lg">
              ✦ case study &middot; {details.year} ↓
            </p>
            <h1 className="font-impact text-[clamp(2.4rem,6.8vw,5.6rem)] uppercase leading-[1.08] tracking-[-0.015em] text-ink">
              <span className="relative inline-block pb-1 sm:pb-2">
                <LeadTitleSvg projectId={project.id} />
                {details.headlineLead}
              </span>{" "}
              <span className="relative inline-block px-4 py-1 sm:px-6">
                <span className="relative z-10 inline-block -rotate-2 font-hand text-[0.98em] font-semibold lowercase leading-[1.02] tracking-[0.01em] text-cinnabar">
                  {details.headlineAccent}
                </span>
                <AccentTitleSvg projectId={project.id} />
              </span>
              {details.headlineTail ? (
                <>
                  <br />
                  <span className="relative mt-2 inline-block pb-1 sm:mt-3">
                    {details.headlineTail}
                    <TailTitleSvg projectId={project.id} />
                  </span>
                </>
              ) : null}
            </h1>
          </header>

          {/* 2. Left metadata + links | Right project overview */}
          <section
            data-reveal
            aria-label="Project overview"
            className="mt-14 grid grid-cols-1 gap-10 border-b border-ink/12 pb-14 md:grid-cols-12 md:gap-12 lg:mt-20 lg:pb-16"
          >
            <div className="flex flex-col justify-between gap-6 md:col-span-4">
              <div>
                <h2 className="font-impact text-[clamp(1.75rem,2.8vw,2.5rem)] uppercase leading-[0.95] text-ink">
                  {project.name}
                </h2>
                <dl className="mt-5 flex flex-col gap-2 font-social text-[11px] uppercase tracking-[0.12em] text-ink/70">
                  <div className="flex gap-2">
                    <dt className="text-grey">Type:</dt>
                    <dd className="text-ink">{project.type}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-grey">Role:</dt>
                    <dd className="text-ink">{details.role}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-grey">Year:</dt>
                    <dd className="text-ink">{details.year}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-grey">Timeline:</dt>
                    <dd className="text-ink">{details.timeline}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-grey">Status:</dt>
                    <dd className="font-hand text-base leading-none text-cinnabar">
                      {details.status} ✓
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Action links */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-color="cinnabar"
                    onPointerEnter={(e) => hoverActionPrimary(e, true)}
                    onPointerLeave={(e) => hoverActionPrimary(e, false)}
                    onFocus={(e) => hoverActionPrimary(e, true)}
                    onBlur={(e) => hoverActionPrimary(e, false)}
                    className="inline-flex items-center gap-1.5 rounded-[3px] bg-ink px-4 py-2 font-social text-[11px] uppercase tracking-[0.12em] text-spring will-change-transform"
                  >
                    Live Demo <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.frontEndCode && (
                  <a
                    href={project.frontEndCode}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-color="cobalt"
                    onPointerEnter={(e) => hoverActionSecondary(e, true)}
                    onPointerLeave={(e) => hoverActionSecondary(e, false)}
                    onFocus={(e) => hoverActionSecondary(e, true)}
                    onBlur={(e) => hoverActionSecondary(e, false)}
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-ink/25 px-3.5 py-2 font-social text-[11px] uppercase tracking-[0.12em] text-ink will-change-transform"
                  >
                    Frontend <span aria-hidden="true">↗</span>
                  </a>
                )}
                {project.backEndCode && (
                  <a
                    href={project.backEndCode}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor-color="cobalt"
                    onPointerEnter={(e) => hoverActionSecondary(e, true)}
                    onPointerLeave={(e) => hoverActionSecondary(e, false)}
                    onFocus={(e) => hoverActionSecondary(e, true)}
                    onBlur={(e) => hoverActionSecondary(e, false)}
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-ink/25 px-3.5 py-2 font-social text-[11px] uppercase tracking-[0.12em] text-ink will-change-transform"
                  >
                    Backend <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-5 font-helvetica text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.68] text-ink/90 md:col-span-8 md:pl-4">
              {details.overview.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* 3. Side-by-side "idea / plan" vs "reality / shipped UI" */}
          <section
            data-reveal
            aria-label="Plan versus shipped result"
            className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-20 lg:gap-10"
          >
            <div className="flex flex-col gap-3">
              <span className="-rotate-2 text-center font-hand text-[2.1rem] font-medium leading-[1.1] text-cinnabar sm:text-[2.5rem]">
                the plan ~
              </span>
              <div className="flex h-full flex-col justify-between gap-5 rounded-[6px] border border-ink/10 bg-white/85 p-6 shadow-[0_14px_38px_rgba(28,27,26,0.08)] sm:p-7">
                <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                  <span className="font-social text-[11px] uppercase tracking-[0.14em] text-ink">
                    Engineering Brief
                  </span>
                  <span className="font-note text-base tracking-[0.04em] text-cinnabar">
                    v0.1 spec *
                  </span>
                </div>
                <p className="font-helvetica text-[0.98rem] leading-[1.6] text-ink/85">
                  {details.ideaNote}
                </p>
                <ul className="flex flex-col gap-2.5 border-t border-ink/10 pt-4 font-social text-[11px] leading-[1.5] text-ink/80">
                  {details.ideaBullets.map((bullet, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 font-hand text-lg leading-none text-cinnabar"
                      >
                        →
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="rotate-1 text-center font-hand text-[2.1rem] font-medium leading-[1.1] text-cinnabar sm:text-[2.5rem]">
                reality :)
              </span>
              <div className="relative flex h-full min-h-[260px] flex-col justify-center overflow-hidden rounded-[6px] border border-ink/10 bg-ink shadow-[0_14px_38px_rgba(28,27,26,0.12)]">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={project.img}
                    alt={`${project.name} shipped interface`}
                    fill
                    sizes="(max-width: 767px) 100vw, 560px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 4. Asymmetric row: THE PROBLEM */}
          <section
            data-reveal
            aria-label="The problem"
            className="mt-20 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-12 lg:mt-24"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                The Problem
              </h2>
              <p className="mt-1 font-note text-base text-cinnabar">
                (why build this?)
              </p>
            </div>
            <div className="md:col-span-8 md:pl-4">
              <p className="font-helvetica text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.68] text-ink/90">
                {details.problem}
              </p>
            </div>
          </section>

          {/* 5. Asymmetric row: TECH STACK */}
          <section
            data-reveal
            aria-label="Tech stack"
            className="mt-20 grid grid-cols-1 gap-6 border-t border-ink/12 pt-14 md:grid-cols-12 md:gap-12 lg:mt-24 lg:pt-16"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Tech Stack
              </h2>
              <p className="mt-1 font-hand text-xl text-cobalt">
                tools &amp; toys ✦
              </p>
            </div>
            <div className="flex flex-col gap-6 md:col-span-8 md:pl-4">
              {details.stackGroups.map((group) => (
                <div
                  key={group.category}
                  className="flex flex-col gap-2.5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <h3 className="w-36 shrink-0 font-social text-[11px] uppercase tracking-[0.12em] text-cinnabar">
                    {group.category}
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-ink/20 px-3 py-1 font-social text-[11px] tracking-[0.04em] text-ink"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 6. Asymmetric row: ARCHITECTURE & CODE STRUCTURE */}
          <section
            data-reveal
            aria-label="Architecture and decisions"
            className="mt-20 grid grid-cols-1 gap-6 border-t border-ink/12 pt-14 md:grid-cols-12 md:gap-12 lg:mt-24 lg:pt-16"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Architecture
              </h2>
              <p className="mt-1 font-note text-base text-ink/65">
                {"// how it fits together"}
              </p>
            </div>
            <div className="flex flex-col gap-8 md:col-span-8 md:pl-4">
              <p className="font-helvetica text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.68] text-ink/90">
                {details.architectureNote}
              </p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {details.architectureDecisions.map((decision) => (
                  <div
                    key={decision.title}
                    className="rounded-[4px] border border-ink/12 bg-white/65 p-4"
                  >
                    <h3 className="font-impact text-lg uppercase leading-tight text-ink">
                      {decision.title}
                    </h3>
                    <p className="mt-2 font-helvetica text-[0.9rem] leading-[1.52] text-ink/78">
                      {decision.summary}
                    </p>
                  </div>
                ))}
              </div>

              {/* Developer code / folder snippet block */}
              <div
                data-cursor-color="marigold"
                className="overflow-hidden rounded-[6px] border border-ink/15 bg-ink text-spring shadow-[0_18px_46px_rgba(28,27,26,0.16)]"
              >
                <div className="flex items-center justify-between border-b border-spring/12 px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-cinnabar" />
                    <span className="h-2.5 w-2.5 rounded-full bg-marigold" />
                    <span className="h-2.5 w-2.5 rounded-full bg-sail" />
                  </div>
                  <span className="font-social text-[10px] tracking-[0.08em] text-spring/70">
                    {details.codeSnippetTitle}
                  </span>
                </div>
                <pre className="overflow-x-auto p-5 font-social text-[12px] leading-[1.65] text-spring/92 sm:p-6 sm:text-[13px]">
                  <code>{details.codeSnippet}</code>
                </pre>
              </div>
            </div>
          </section>

          {/* 7. Asymmetric row: KEY FEATURES */}
          <section
            data-reveal
            aria-label="Key features"
            className="mt-20 grid grid-cols-1 gap-6 border-t border-ink/12 pt-14 md:grid-cols-12 md:gap-12 lg:mt-24 lg:pt-16"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Key Features
              </h2>
              <p className="mt-1 font-hand text-xl text-cinnabar">
                the good stuff ↓
              </p>
            </div>
            <ol className="flex flex-col divide-y divide-ink/12 md:col-span-8 md:pl-4">
              {details.features.map((feat, idx) => (
                <li
                  key={feat.title}
                  className="flex flex-col gap-1.5 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <span className="w-8 shrink-0 font-social text-[11px] text-cinnabar">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1">
                    <h3 className="font-impact text-[clamp(1.2rem,2vw,1.5rem)] uppercase leading-tight text-ink">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 font-helvetica text-[0.98rem] leading-[1.6] text-ink/80">
                      {feat.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* 8. Asymmetric row: CHALLENGES & SOLUTIONS */}
          <section
            data-reveal
            aria-label="Challenges and solutions"
            className="mt-20 grid grid-cols-1 gap-6 border-t border-ink/12 pt-14 md:grid-cols-12 md:gap-12 lg:mt-24 lg:pt-16"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Challenges &amp; Fixes
              </h2>
              <p className="mt-1 font-note text-base text-cobalt">
                bugs &amp; breakthroughs!
              </p>
            </div>
            <div className="flex flex-col gap-6 md:col-span-8 md:pl-4">
              {details.challenges.map((entry, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-4 rounded-[4px] border border-ink/12 bg-white/60 p-5 sm:grid-cols-2 sm:gap-6 sm:p-6"
                >
                  <div>
                    <span className="font-hand text-xl font-medium text-cinnabar">
                      challenge {String(idx + 1).padStart(2, "0")} ~
                    </span>
                    <p className="mt-2 font-helvetica text-[0.96rem] leading-[1.58] text-ink/88">
                      {entry.challenge}
                    </p>
                  </div>
                  <div className="border-t border-ink/10 pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                    <span className="font-hand text-xl font-medium text-cobalt">
                      how i solved it ✓
                    </span>
                    <p className="mt-2 font-helvetica text-[0.96rem] leading-[1.58] text-ink/88">
                      {entry.solution}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 9. Performance & Impact metrics strip */}
          <section
            data-reveal
            data-impact-section
            aria-label="Performance and impact metrics"
            className="mt-20 grid grid-cols-1 gap-6 border-y border-ink/15 py-10 md:grid-cols-12 md:gap-12 lg:mt-24 lg:py-12"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Impact
              </h2>
              <p className="mt-1 font-hand text-xl text-cinnabar">
                numbers &amp; vibes
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 md:col-span-8 md:pl-4">
              {details.metrics.map((metric, idx) => (
                <div key={metric.label} className="flex flex-col gap-1">
                  <MetricOdometer value={metric.value} metricIdx={idx} />
                  <span className="mt-1 font-social text-[11px] uppercase tracking-[0.12em] text-ink">
                    {metric.label}
                  </span>
                  <span className="font-note text-sm text-grey">
                    {metric.note}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 10. Editorial Bento Preview Gallery (swap dummy shots later) */}
          <section
            data-reveal
            aria-label="Project gallery"
            className="mt-20 lg:mt-24"
          >
            <div className="mb-6 flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                Gallery
              </h2>
              <p className="font-social text-[11px] uppercase tracking-[0.12em] text-grey">
                {details.galleryCaption}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:grid-rows-[210px_210px] lg:grid-rows-[240px_240px]">
              {/* Tall / featured left tile */}
              {details.gallery[0] && (
                <figure className="relative overflow-hidden rounded-[6px] border border-ink/10 bg-ink shadow-[0_14px_34px_rgba(28,27,26,0.12)] md:col-span-5 md:row-span-2">
                  <div className="relative aspect-[16/10] w-full md:aspect-auto md:h-full">
                    <Image
                      src={details.gallery[0].src}
                      alt={details.gallery[0].alt}
                      fill
                      sizes="(max-width: 767px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="absolute bottom-3 left-3 rounded-[2px] bg-spring/92 px-2.5 py-1 font-social text-[10px] uppercase tracking-[0.08em] text-ink">
                    {details.gallery[0].caption}
                  </figcaption>
                </figure>
              )}

              {/* Two top-right tiles */}
              {details.gallery[1] && (
                <figure className="relative overflow-hidden rounded-[6px] border border-ink/10 bg-ink shadow-[0_14px_34px_rgba(28,27,26,0.1)] md:col-span-4">
                  <div className="relative aspect-[16/10] w-full md:aspect-auto md:h-full">
                    <Image
                      src={details.gallery[1].src}
                      alt={details.gallery[1].alt}
                      fill
                      sizes="(max-width: 767px) 100vw, 380px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="absolute bottom-3 left-3 rounded-[2px] bg-ink/85 px-2.5 py-1 font-social text-[10px] uppercase tracking-[0.08em] text-spring">
                    {details.gallery[1].caption}
                  </figcaption>
                </figure>
              )}

              {details.gallery[2] && (
                <figure className="relative overflow-hidden rounded-[6px] border border-ink/10 bg-ink shadow-[0_14px_34px_rgba(28,27,26,0.1)] md:col-span-3">
                  <div className="relative aspect-[16/10] w-full md:aspect-auto md:h-full">
                    <Image
                      src={details.gallery[2].src}
                      alt={details.gallery[2].alt}
                      fill
                      sizes="(max-width: 767px) 100vw, 300px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="absolute bottom-3 left-3 rounded-[2px] bg-ink/85 px-2.5 py-1 font-social text-[10px] uppercase tracking-[0.08em] text-spring">
                    {details.gallery[2].caption}
                  </figcaption>
                </figure>
              )}

              {/* Wide bottom-right tile */}
              {details.gallery[3] && (
                <figure className="relative overflow-hidden rounded-[6px] border border-ink/10 bg-ink shadow-[0_14px_34px_rgba(28,27,26,0.1)] md:col-span-7">
                  <div className="relative aspect-[16/9] w-full md:aspect-auto md:h-full">
                    <Image
                      src={details.gallery[3].src}
                      alt={details.gallery[3].alt}
                      fill
                      sizes="(max-width: 767px) 100vw, 680px"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="absolute bottom-3 left-3 rounded-[2px] bg-spring/92 px-2.5 py-1 font-social text-[10px] uppercase tracking-[0.08em] text-ink">
                    {details.gallery[3].caption}
                  </figcaption>
                </figure>
              )}
            </div>
          </section>

          {/* 11. Asymmetric row: WHAT I LEARNT */}
          <section
            data-reveal
            aria-label="What I learnt"
            className="mt-20 grid grid-cols-1 gap-4 border-t border-ink/12 pt-14 md:grid-cols-12 md:gap-12 lg:mt-24 lg:pt-16"
          >
            <div className="md:col-span-4">
              <h2 className="font-social text-[14px] uppercase tracking-[0.08em] text-ink sm:text-[15px] lg:text-[16px]">
                What I Learnt
              </h2>
              <p className="mt-1 font-hand text-xl text-cinnabar">
                p.s. honest notes :)
              </p>
            </div>
            <div className="flex flex-col gap-5 font-helvetica text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.68] text-ink/90 md:col-span-8 md:pl-4">
              {details.learnings.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* 12. Next project CTA */}
          <section
            data-reveal
            aria-label="Next project"
            className="mt-20 border-t border-ink/15 pt-12 lg:mt-28 lg:pt-16"
          >
            <Link
              href={`/projects/${nextProject.id}`}
              onClick={() => playUiSound("navClick")}
              onPointerEnter={(e) => hoverNextProject(e, true)}
              onPointerLeave={(e) => hoverNextProject(e, false)}
              onFocus={(e) => hoverNextProject(e, true)}
              onBlur={(e) => hoverNextProject(e, false)}
              data-custom-sound
              data-cursor-color="cinnabar"
              data-cursor-label="NEXT"
              data-cursor-variant="wave"
              data-cursor-bg="none"
              className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"
            >
              <div>
                <span className="font-hand text-2xl text-cinnabar sm:text-3xl">
                  up next ~
                </span>
                <p
                  data-next-title
                  className="mt-2 font-impact text-[clamp(2.2rem,5.2vw,4.4rem)] uppercase leading-[0.94] text-ink"
                >
                  {nextProject.name}
                  <span
                    data-next-arrow
                    aria-hidden="true"
                    className="ml-3 inline-block text-cinnabar will-change-transform"
                  >
                    →
                  </span>
                </p>
                <span className="mt-2 block font-social text-[11px] uppercase tracking-[0.12em] text-ink/65">
                  {nextProject.type}
                </span>
              </div>

              <div
                data-next-img
                className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] border border-ink/12 bg-ink shadow-[0_14px_34px_rgba(28,27,26,0.14)] sm:w-56 md:w-64 lg:w-72"
              >
                <Image
                  src={nextProject.img}
                  alt={nextProject.name}
                  fill
                  sizes="(max-width: 639px) 100vw, 288px"
                  className="object-cover will-change-transform"
                />
              </div>
            </Link>
          </section>
        </div>

        <Footer isSubPage />
          </main>
        </div>
        <FooterRevealSpacer />
      </SmoothScroll>
    </div>
  );
}
