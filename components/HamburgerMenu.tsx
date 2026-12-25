"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import {
  playCloudBounce,
  playCloudTravel,
  playMenuClose,
  playMenuOpen,
  playUiSound,
} from "@/lib/ui-sounds";
import { smoothScrollWithSound } from "@/lib/scroll-to";

gsap.registerPlugin(CustomEase, MorphSVGPlugin, ScrollSmoother);

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface MenuSocialItem {
  label: string;
  href: string;
  external?: boolean;
}

interface HamburgerMenuProps {
  links: NavLinkItem[];
  socialLinks?: MenuSocialItem[];
  logoSlot?: React.ReactNode;
  canvasSlot?: React.ReactNode;
}

// Closed pill paths in a shared 0 0 100 100 coordinate space for smooth MorphSVGPlugin transitions
const BAR_TOP_PATH =
  "M13.5 26.5L86.5 26.5A3.5 3.5 0 0 1 86.5 33.5L13.5 33.5A3.5 3.5 0 0 1 13.5 26.5Z";
const BAR_MID_PATH =
  "M13.5 46.5L86.5 46.5A3.5 3.5 0 0 1 86.5 53.5L13.5 53.5A3.5 3.5 0 0 1 13.5 46.5Z";
const BAR_BOT_PATH =
  "M13.5 66.5L86.5 66.5A3.5 3.5 0 0 1 86.5 73.5L13.5 73.5A3.5 3.5 0 0 1 13.5 66.5Z";

// Diagonal 'X' close paths centered at (50, 50)
const CLOSE_TOP_PATH =
  "M32.32 27.37L72.63 67.68A3.5 3.5 0 0 1 67.68 72.63L27.37 32.32A3.5 3.5 0 0 1 32.32 27.37Z";
const CLOSE_BOT_PATH =
  "M27.37 67.68L67.68 27.37A3.5 3.5 0 0 1 72.63 32.32L32.32 72.63A3.5 3.5 0 0 1 27.37 67.68Z";

// Seed pill hidden inside the SVG mask when in bars/close state; expands into CLOUD_INNER_PATH on hover
const CUTOUT_SEED_PATH =
  "M38 48.5L62 48.5A1.5 1.5 0 0 1 62 51.5L38 51.5A1.5 1.5 0 0 1 38 48.5Z";

// Normalized outer & inner contours of Navbar's BURST_SVG_PATH mapped into viewBox="0 0 100 100"
// Outer contour is wound CW (matching all bar/close/inner paths) so MorphSVGPlugin expands smoothly without twisting
const CLOUD_OUTER_PATH =
  "M43.46 19.14C48.14 18.24 53.48 20.15 56.55 23.79C56.81 24.1 57.06 24.41 57.32 24.72C57.76 24.43 58.19 24.14 58.63 23.85C62.53 21.24 65.7 20.32 70.83 20.31C72.06 20.31 73.29 20.31 74.52 20.31C75.12 20.52 75.72 20.72 76.32 20.93C82.61 23.14 87.64 27.31 90.18 32.42C94 40.04 91.94 50.66 85.83 54.89C85.68 54.99 85.53 55.1 85.38 55.2C85.48 55.68 85.59 56.15 85.69 56.63C86.05 58.4 86.06 61.74 85.7 63.39C83.28 74.87 68.69 80.02 56.71 73.63C56.11 73.31 55.52 72.99 54.92 72.67C54.34 73.26 53.75 73.85 53.17 74.44C45.91 81.76 31.93 80.17 27.71 71.56C27.47 71.06 27.22 70.56 26.98 70.06C26.61 70.02 26.25 69.97 25.88 69.93C14.37 68.59 6.06 56.94 6.02 42.08C6 33.69 6.93 32.85 12.24 36.47C16.43 39.32 17.32 39.74 19.78 40C20.18 40.04 20.57 40.09 20.97 40.13C21.08 39.77 21.2 39.41 21.31 39.05C22.65 34.82 26.82 31.94 31.29 32.18C31.84 32.21 32.4 32.25 32.95 32.28C32.95 31.92 32.95 31.56 32.95 31.2C32.95 25.66 37.67 20.25 43.46 19.14Z";
const CLOUD_INNER_PATH =
  "M49.13 23.5C54.77 25.54 57.62 32.54 54.94 37.78C52.91 41.76 47.44 42.42 47.03 38.74C46.81 36.75 46.31 36.11 44.96 36.11C42.14 36.11 42.15 40.62 44.99 43.3C52.15 50.08 63.14 39.46 59.54 29.23C59.23 28.36 59.28 28.31 61.62 26.84C74.98 18.47 92.69 32.34 86.98 46.7C85.21 51.16 81.86 53.25 76.51 53.22C72.1 53.21 69.74 51.44 68.93 47.56C67.94 42.77 73.34 39.47 77.49 42.32C78.99 43.36 80.32 43.23 80.95 42.01C82.72 38.58 74.86 35.69 70.09 38.03C61.96 42.01 63.71 54.64 72.72 57.06C74.42 57.51 78.62 57.53 80.19 57.09C81.53 56.72 81.39 56.63 81.62 57.88C83.04 65.4 77.09 71.91 68.46 72.24C63.57 72.42 58.86 70.95 56.39 68.45C54.39 66.43 53.13 66.6 51.95 69C48.19 76.66 35.02 77.13 31.29 69.72C28.82 64.82 29.34 60.43 32.55 59.06C35.38 57.85 37.78 58.76 38.53 61.35C39.33 64.1 42.61 63.98 42.61 61.21C42.61 57.63 39.03 54.48 34.95 54.48C29.24 54.48 25.19 58.78 25.63 64.38C25.75 65.88 25.74 65.89 23.87 65.27C16.86 62.97 12.36 57.21 10.59 48.29C10.07 45.68 9.83 39.95 10.24 40.19C10.38 40.28 11.13 40.76 11.9 41.28C15 43.36 17.19 44.07 20.43 44.07C24.06 44.06 24.68 43.69 25.09 41.34C25.8 37.25 29.49 35.19 33.23 36.8C36.18 38.06 36.93 37.47 36.93 33.84C36.93 25.6 42.32 21.03 49.13 23.5Z";

const CLOUD_COMPOUND_PATH = `${CLOUD_OUTER_PATH} ${CLOUD_INNER_PATH}`;

// Physics constants tuned to match CursorBall's snappy, bouncy personality
const DROP_GRAVITY = 2850; // px/s²
const DROP_RESTITUTION = 0.46;
const HOP_GRAVITY = 2500;
const HOP_LAUNCH_VY = -520;
const MIN_BOUNCE_VY = 115;
const NAV_ROLL_EASE = "nav-char-roll";
const NAV_ROLL_DURATION = 0.7;
const NAV_ROLL_STAGGER = 0.022;


function getButtonOrigin(el: HTMLElement | null) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!el) {
    return { x: vw - 48, y: 36, maxRadius: Math.hypot(vw, vh) };
  }
  const rect = el.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const maxRadius =
    Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) + 24;
  return { x, y, maxRadius };
}

function detectActiveLinkIndex(links: NavLinkItem[]) {
  const probeY = window.innerHeight * 0.35;
  let bestIdx = 0;
  let bestDist = Infinity;
  let foundContaining = false;

  links.forEach((item, idx) => {
    if (!item.href.startsWith("#")) return;
    const section = document.querySelector(item.href);
    if (!section) return;
    const rect = section.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom >= probeY) {
      bestIdx = idx;
      foundContaining = true;
    } else if (!foundContaining) {
      const dist = Math.min(
        Math.abs(rect.top - probeY),
        Math.abs(rect.bottom - probeY)
      );
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    }
  });

  return bestIdx;
}

/**
 * Alternating skip-one stagger delay map (1-indexed 2,4,6... then 1,3,5...).
 * Shared between outgoing and incoming layers so each character swaps in sync.
 */
function createAlternatingDelays(
  count: number,
  waveGap: number,
  microStep: number
): number[] {
  if (count <= 1) return count === 1 ? [0] : [];

  const delays = new Array<number>(count);
  let waveOneRank = 0;
  let waveTwoRank = 0;

  // Wave 1: 1-indexed even characters (2, 4, 6...) -> 0-indexed odd indices
  for (let i = 1; i < count; i += 2) {
    delays[i] = waveOneRank * microStep;
    waveOneRank += 1;
  }

  // Wave 2: 1-indexed odd characters (1, 3, 5...) -> 0-indexed even indices
  for (let i = 0; i < count; i += 2) {
    delays[i] = waveGap + waveTwoRank * microStep;
    waveTwoRank += 1;
  }

  return delays;
}

export default function HamburgerMenu({
  links,
  socialLinks = [],
  logoSlot,
  canvasSlot,
}: HamburgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  const rawId = useId();
  const safeId = rawId.replace(/:/g, "");
  const maskId = `hamburger-cloud-mask-${safeId}`;
  const overlayId = `fullscreen-nav-${safeId}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const topPathRef = useRef<SVGPathElement>(null);
  const midPathRef = useRef<SVGPathElement>(null);
  const botPathRef = useRef<SVGPathElement>(null);
  const cutoutRef = useRef<SVGPathElement>(null);

  const accentLayerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const linkInnerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const topCharRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const botCharRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const metaRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<SVGSVGElement>(null);

  // Single traveling physics cloud indicator
  const activeCloudRef = useRef<HTMLDivElement>(null);
  const activeCloudSvgRef = useRef<SVGSVGElement>(null);

  const isOpenRef = useRef(false);
  const isHeaderHiddenRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isNavigatingRef = useRef(false);
  const activeIdxRef = useRef(0);
  const motionModeRef = useRef<"desktop" | "touch" | "reduced">("desktop");
  const cloudPosRef = useRef({ x: 0, y: 0 });
  const iconTlRef = useRef<gsap.core.Timeline | null>(null);
  const menuTlRef = useRef<gsap.core.Timeline | null>(null);
  const linkHoverTlsRef = useRef<(gsap.core.Timeline | null)[]>([]);
  const idleBobTweenRef = useRef<gsap.core.Tween | null>(null);
  const cancelFlightRef = useRef<(() => void) | null>(null);
  const cloudSoundCancelRef = useRef<(() => void) | null>(null);
  const menuSoundCancelRef = useRef<(() => void) | null>(null);
  const pendingCloseTimerRef = useRef<number | null>(null);
  const closeMenuRef = useRef<() => void>(() => { });

  // Match media profile: rich clip-path pulse on desktop, lightweight fade on touch/mobile
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop:
          "(pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)",
        isTouchOrMobile: "(pointer: coarse), (max-width: 767px)",
        isReduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { isDesktop, isReduced } = context.conditions ?? {};
        if (isReduced) {
          motionModeRef.current = "reduced";
        } else if (isDesktop) {
          motionModeRef.current = "desktop";
        } else {
          motionModeRef.current = "touch";
        }
      }
    );

    return () => mm.revert();
  }, []);

  const setHeaderHidden = (hidden: boolean) => {
    const header = headerRef.current;
    if (!header || isHeaderHiddenRef.current === hidden) return;
    isHeaderHiddenRef.current = hidden;

    if (motionModeRef.current === "reduced") {
      gsap.set(header, { yPercent: hidden ? -105 : 0 });
      return;
    }

    gsap.to(header, {
      yPercent: hidden ? -105 : 0,
      duration: hidden ? 0.36 : 0.32,
      ease: hidden ? "power2.inOut" : "power3.out",
      overwrite: "auto",
    });
  };

  // Hide navbar on scroll down, reveal on scroll up (works with ScrollSmoother & native scroll)
  useEffect(() => {
    const getScrollY = () => {
      const smoother = ScrollSmoother.get();
      return Math.max(0, smoother ? smoother.scrollTop() : window.scrollY);
    };

    let lastY = getScrollY();
    const TOP_REVEAL_Y = 48;
    const DELTA_THRESHOLD = 8;

    const onScrollUpdate = () => {
      const header = headerRef.current;
      if (!header) return;

      const y = getScrollY();
      if (isOpenRef.current || y <= TOP_REVEAL_Y) {
        if (isHeaderHiddenRef.current) {
          isHeaderHiddenRef.current = false;
          gsap.to(header, {
            yPercent: 0,
            duration: motionModeRef.current === "reduced" ? 0 : 0.32,
            ease: "power3.out",
            overwrite: "auto",
          });
        }
        lastY = y;
        return;
      }

      const delta = y - lastY;
      if (Math.abs(delta) < DELTA_THRESHOLD) return;

      const shouldHide = delta > 0;
      if (isHeaderHiddenRef.current !== shouldHide) {
        isHeaderHiddenRef.current = shouldHide;
        if (motionModeRef.current === "reduced") {
          gsap.set(header, { yPercent: shouldHide ? -105 : 0 });
        } else {
          gsap.to(header, {
            yPercent: shouldHide ? -105 : 0,
            duration: shouldHide ? 0.36 : 0.32,
            ease: shouldHide ? "power2.inOut" : "power3.out",
            overwrite: "auto",
          });
        }
      }

      lastY = y;
    };

    window.addEventListener("scroll", onScrollUpdate, { passive: true });
    window.addEventListener("cursor-scroll-update", onScrollUpdate);
    return () => {
      window.removeEventListener("scroll", onScrollUpdate);
      window.removeEventListener("cursor-scroll-update", onScrollUpdate);
    };
  }, []);

  // Lock page & ScrollSmoother scrolling while the menu overlay is visible
  useEffect(() => {
    const smoother = ScrollSmoother.get();
    if (!isScrollLocked) {
      smoother?.paused(false);
      return;
    }

    smoother?.paused(true);
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    return () => {
      smoother?.paused(false);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [isScrollLocked]);

  const getSlotPosition = (idx: number) => {
    const row = rowRefs.current[idx];
    if (!row) return { x: 18, y: 0 };
    const isMd = window.innerWidth >= 768;
    const x = isMd ? 18 : 12;
    const y = row.offsetTop + row.offsetHeight / 2;
    return { x, y };
  };

  const applyCloudTransform = (
    x: number,
    y: number,
    scaleX = 1,
    scaleY = 1,
    rotation = 0
  ) => {
    const el = activeCloudRef.current;
    if (!el) return;
    cloudPosRef.current.x = x;
    cloudPosRef.current.y = y;
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scaleX}, ${scaleY}) rotate(${rotation}deg)`;
  };

  const startIdleBob = () => {
    idleBobTweenRef.current?.kill();
    const svg = activeCloudSvgRef.current;
    if (!svg) return;
    if (motionModeRef.current !== "desktop") return;
    idleBobTweenRef.current = gsap.to(svg, {
      y: -3.5,
      rotation: 4,
      duration: 1.8,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
  };

  const stopIdleBob = () => {
    idleBobTweenRef.current?.kill();
    idleBobTweenRef.current = null;
    if (activeCloudSvgRef.current) {
      gsap.set(activeCloudSvgRef.current, { y: 0, rotation: 0 });
    }
  };

  const stopFlight = () => {
    if (pendingCloseTimerRef.current !== null) {
      window.clearTimeout(pendingCloseTimerRef.current);
      pendingCloseTimerRef.current = null;
    }
    cloudSoundCancelRef.current?.();
    cloudSoundCancelRef.current = null;
    cancelFlightRef.current?.();
    cancelFlightRef.current = null;
  };

  /**
   * Physics flight for the active cloud indicator:
   * - Down (toIdx > fromIdx): anticipation pop -> gravity drop -> squash & multi-bounce restitution
   * - Up (toIdx < fromIdx): crouch -> curved left swoosh arc -> overshoot -> spring settle
   * - Same (toIdx === fromIdx): joyful vertical hop + bounce in place
   */
  const flyCloudTo = (fromIdx: number, toIdx: number, onLand: () => void) => {
    stopFlight();
    stopIdleBob();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const target = getSlotPosition(toIdx);

    if (prefersReduced || !activeCloudRef.current) {
      applyCloudTransform(target.x, target.y, 1, 1, 0);
      onLand();
      return;
    }

    const start = { x: cloudPosRef.current.x, y: cloudPosRef.current.y };
    if (start.y === 0) {
      const measured = getSlotPosition(fromIdx);
      start.x = measured.x;
      start.y = measured.y;
    }

    let cancelled = false;
    let tickFn: ((time: number, deltaTime: number) => void) | null = null;
    let flightTl: gsap.core.Timeline | null = null;

    cancelFlightRef.current = () => {
      cancelled = true;
      if (tickFn) {
        gsap.ticker.remove(tickFn);
        tickFn = null;
      }
      flightTl?.kill();
      flightTl = null;
    };

    const finish = () => {
      if (cancelled) return;
      if (tickFn) {
        gsap.ticker.remove(tickFn);
        tickFn = null;
      }
      cancelFlightRef.current = null;
      applyCloudTransform(target.x, target.y, 1, 1, 0);
      startIdleBob();
      onLand();
    };

    if (toIdx > fromIdx) {
      // DROP DOWN with real gravity, outward sway, stretch, impact squash & bounces
      cloudSoundCancelRef.current = playCloudTravel("down");
      const dropDist = Math.max(target.y - start.y, 60);
      let curY = start.y;
      let vy = -230; // brief upward anticipation pop before plummeting
      let scaleX = 0.84;
      let scaleY = 1.18;
      let rot = -10;
      let bounceCount = 0;
      let elapsed = 0;

      tickFn = (_time: number, deltaTime: number) => {
        if (cancelled) return;
        const dt = Math.min(deltaTime / 1000, 0.04);
        elapsed += dt;

        vy += DROP_GRAVITY * dt;
        curY += vy * dt;

        const fallProgress = Math.min(
          Math.max((curY - start.y) / dropDist, 0),
          1
        );
        // Gentle outward curve on initial fall that snaps cleanly into targetX
        const sway =
          bounceCount === 0 ? -Math.sin(fallProgress * Math.PI) * 18 : 0;
        const curX = start.x + (target.x - start.x) * fallProgress + sway;

        if (curY >= target.y) {
          curY = target.y;
          const impactSpeed = Math.abs(vy);

          if (impactSpeed > MIN_BOUNCE_VY && bounceCount < 3) {
            playCloudBounce(Math.min(impactSpeed / 950, 1));
            vy = -impactSpeed * DROP_RESTITUTION;
            const squash = Math.min(impactSpeed / 1950, 0.44);
            scaleX = 1 + squash;
            scaleY = 1 - squash * 0.78;
            rot = bounceCount === 0 ? 10 : -5;
            bounceCount += 1;
          } else {
            applyCloudTransform(target.x, target.y, 1, 1, 0);
            finish();
            return;
          }
        } else {
          // Velocity-based stretch while falling/rising
          const stretch = Math.min(Math.abs(vy) / 2600, 0.34);
          const lerp = 1 - Math.exp(-16 * dt);
          scaleX += (1 - stretch * 0.6 - scaleX) * lerp;
          scaleY += (1 + stretch - scaleY) * lerp;
          const targetRot = bounceCount === 0 ? Math.max(-18, Math.min(18, vy / 65)) : 0;
          rot += (targetRot - rot) * lerp;
        }

        // Guard against any edge-case runaway loop
        if (elapsed > 1.35) {
          finish();
          return;
        }

        applyCloudTransform(curX, curY, scaleX, scaleY, rot);
      };

      gsap.ticker.add(tickFn);
    } else if (toIdx < fromIdx) {
      // FLY UP from lower navlink to higher navlink on an airy curved swoosh arc + spring settle
      cloudSoundCancelRef.current = playCloudTravel("up");
      const riseDist = Math.max(start.y - target.y, 60);
      const arcOutX = -Math.min(Math.max(riseDist * 0.24, 28), 64);
      const state = {
        x: start.x,
        y: start.y,
        scaleX: 1,
        scaleY: 1,
        rot: 0,
      };

      const tl = gsap.timeline({
        onUpdate: () => {
          applyCloudTransform(
            state.x,
            state.y,
            state.scaleX,
            state.scaleY,
            state.rot
          );
        },
        onComplete: finish,
      });
      flightTl = tl;

      // 1) Quick crouch anticipation before takeoff
      tl.to(state, {
        y: start.y + 12,
        scaleX: 1.24,
        scaleY: 0.74,
        rot: 8,
        duration: 0.09,
        ease: "power2.out",
      })
        // 2) Soar upward past target with graceful horizontal swing outward & back in
        .to(
          state,
          {
            y: target.y - 22,
            scaleX: 0.76,
            scaleY: 1.3,
            duration: 0.3,
            ease: "power3.out",
          },
          0.09
        )
        .to(
          state,
          {
            x: start.x + arcOutX,
            rot: -20,
            duration: 0.16,
            ease: "sine.out",
          },
          0.09
        )
        .to(
          state,
          {
            x: target.x + 8,
            rot: 14,
            duration: 0.16,
            ease: "sine.inOut",
          },
          0.25
        )
        // 3) Settle onto the top slot with bouncy squash
        .call(() => playCloudBounce(0.62), undefined, 0.42)
        .to(
          state,
          {
            x: target.x,
            y: target.y + 7,
            scaleX: 1.32,
            scaleY: 0.72,
            rot: -6,
            duration: 0.11,
            ease: "power2.in",
          },
          0.39
        )
        .to(
          state,
          {
            y: target.y,
            scaleX: 1,
            scaleY: 1,
            rot: 0,
            duration: 0.28,
            ease: "elastic.out(1.25, 0.42)",
          },
          0.5
        );
    } else {
      // SAME LINK: happy vertical hop & bounce in place
      cloudSoundCancelRef.current = playCloudTravel("hop");
      let curY = start.y;
      let vy = HOP_LAUNCH_VY;
      let scaleX = 0.78;
      let scaleY = 1.26;
      let bounceCount = 0;

      tickFn = (_time: number, deltaTime: number) => {
        if (cancelled) return;
        const dt = Math.min(deltaTime / 1000, 0.04);

        vy += HOP_GRAVITY * dt;
        curY += vy * dt;

        if (curY >= target.y) {
          curY = target.y;
          const impactSpeed = Math.abs(vy);
          if (impactSpeed > MIN_BOUNCE_VY && bounceCount < 2) {
            playCloudBounce(Math.min(impactSpeed / 820, 0.85));
            vy = -impactSpeed * 0.44;
            const squash = Math.min(impactSpeed / 1700, 0.36);
            scaleX = 1 + squash;
            scaleY = 1 - squash * 0.8;
            bounceCount += 1;
          } else {
            finish();
            return;
          }
        } else {
          const stretch = Math.min(Math.abs(vy) / 2300, 0.26);
          const lerp = 1 - Math.exp(-16 * dt);
          scaleX += (1 - stretch * 0.55 - scaleX) * lerp;
          scaleY += (1 + stretch - scaleY) * lerp;
        }

        applyCloudTransform(target.x, curY, scaleX, scaleY, 0);
      };

      gsap.ticker.add(tickFn);
    }
  };

  /**
   * Dual-layer alternating skip-one character hover (2,4,6... then 1,3,5...):
   * - Hover IN: current text exits up; same text rises in from the BOTTOM
   * - Hover OUT: current text exits down; returning text drops in from the TOP
   */
  const animateLinkHover = (idx: number, entering: boolean) => {
    if (isNavigatingRef.current) return;
    const topChars = (topCharRefs.current[idx] ?? []).filter(
      (el): el is HTMLSpanElement => el !== null
    );
    const botChars = (botCharRefs.current[idx] ?? []).filter(
      (el): el is HTMLSpanElement => el !== null
    );
    if (topChars.length === 0 || botChars.length === 0) return;

    linkHoverTlsRef.current[idx]?.kill();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      gsap.set(topChars, { yPercent: entering ? -115 : 0 });
      gsap.set(botChars, { yPercent: entering ? 0 : 115 });
      return;
    }

    // Keep your alternating skip-one wave, or use `topChars.map((_, i) => i * NAV_ROLL_STAGGER)` for sequential
    const delays = createAlternatingDelays(topChars.length, 0.06, NAV_ROLL_STAGGER);
    const tl = gsap.timeline();
    linkHoverTlsRef.current[idx] = tl;

    const targetTop = entering ? -115 : 0;
    const targetBot = entering ? 0 : 115;

    topChars.forEach((topEl, i) => {
      const botEl = botChars[i];
      if (!botEl) return;

      const currentTop = Number(gsap.getProperty(topEl, "yPercent")) || 0;
      const remaining = Math.abs(targetTop - currentTop) / 115;
      if (remaining <= 0.001) {
        gsap.set(topEl, { yPercent: targetTop });
        gsap.set(botEl, { yPercent: targetBot });
        return;
      }

      const charDuration = Math.max(0.12, NAV_ROLL_DURATION * remaining);
      const charDelay = remaining < 0.999 ? delays[i] * remaining : delays[i];

      tl.to(
        topEl,
        {
          yPercent: targetTop,
          duration: charDuration,
          ease: NAV_ROLL_EASE,
          force3D: true,
        },
        charDelay
      );
      tl.to(
        botEl,
        {
          yPercent: targetBot,
          duration: charDuration,
          ease: NAV_ROLL_EASE,
          force3D: true,
        },
        charDelay
      );
    });
  };

  const resetAllLinkTexts = () => {
    isNavigatingRef.current = false;
    linkHoverTlsRef.current.forEach((tl) => tl?.kill());
    links.forEach((_, idx) => {
      const inner = linkInnerRefs.current[idx];
      if (inner) gsap.set(inner, { x: 0, yPercent: 0, scaleX: 1, scaleY: 1 });
      const topChars = (topCharRefs.current[idx] ?? []).filter(
        (el): el is HTMLSpanElement => el !== null
      );
      const botChars = (botCharRefs.current[idx] ?? []).filter(
        (el): el is HTMLSpanElement => el !== null
      );
      if (topChars.length) gsap.set(topChars, { yPercent: 0 });
      if (botChars.length) gsap.set(botChars, { yPercent: 115 });
    });
  };

  const morphIconTo = (target: "bars" | "cloud" | "close") => {
    const svg = svgRef.current;
    const top = topPathRef.current;
    const mid = midPathRef.current;
    const bot = botPathRef.current;
    const cutout = cutoutRef.current;
    if (!svg || !top || !mid || !bot || !cutout) return;

    iconTlRef.current?.kill();

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      if (target === "cloud") {
        gsap.set(top, { morphSVG: CLOUD_OUTER_PATH, opacity: 1 });
        gsap.set(cutout, { morphSVG: CLOUD_INNER_PATH, opacity: 1 });
        gsap.set(mid, { opacity: 0, scaleX: 0.25 });
        gsap.set(bot, { opacity: 0, y: -14, scaleX: 0.28 });
        gsap.set(svg, { scale: 1.24, rotation: 0 });
      } else if (target === "close") {
        gsap.set(top, { morphSVG: CLOSE_TOP_PATH, opacity: 1 });
        gsap.set(cutout, { morphSVG: CUTOUT_SEED_PATH, opacity: 0 });
        gsap.set(mid, { opacity: 0, scaleX: 0 });
        gsap.set(bot, {
          morphSVG: CLOSE_BOT_PATH,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });
        gsap.set(svg, { scale: 1, rotation: 0 });
      } else {
        gsap.set(top, { morphSVG: BAR_TOP_PATH, opacity: 1 });
        gsap.set(cutout, { morphSVG: CUTOUT_SEED_PATH, opacity: 0 });
        gsap.set(mid, { opacity: 1, scaleX: 1, scaleY: 1 });
        gsap.set(bot, {
          morphSVG: BAR_BOT_PATH,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
        });
        gsap.set(svg, { scale: 1, rotation: 0 });
      }
      return;
    }

    const tl = gsap.timeline();
    iconTlRef.current = tl;

    if (target === "cloud") {
      tl.to(
        mid,
        {
          scaleX: 0.25,
          scaleY: 0.4,
          opacity: 0,
          transformOrigin: "50% 50%",
          duration: 0.22,
          ease: "power2.in",
        },
        0
      )
        .to(
          bot,
          {
            y: -14,
            scaleX: 0.28,
            scaleY: 0.45,
            opacity: 0,
            transformOrigin: "50% 50%",
            duration: 0.26,
            ease: "power2.in",
          },
          0
        )
        .to(
          top,
          {
            morphSVG: { shape: CLOUD_OUTER_PATH, type: "rotational" },
            duration: 0.56,
            ease: "expo.out",
          },
          0
        )
        .to(
          cutout,
          {
            morphSVG: { shape: CLOUD_INNER_PATH, type: "rotational" },
            duration: 0.54,
            ease: "expo.out",
          },
          0.03
        )
        .to(
          cutout,
          {
            opacity: 1,
            duration: 0.16,
            ease: "power2.out",
          },
          0.06
        )
        .to(
          svg,
          {
            scale: 1.28,
            rotation: -4,
            transformOrigin: "50% 50%",
            duration: 0.45,
            ease: "back.out(1.8)",
          },
          0
        );
    } else if (target === "close") {
      tl.to(
        cutout,
        {
          opacity: 0,
          duration: 0.15,
          ease: "power2.in",
        },
        0
      )
        .to(
          cutout,
          {
            morphSVG: { shape: CUTOUT_SEED_PATH, type: "rotational" },
            duration: 0.28,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          mid,
          {
            scaleX: 0,
            opacity: 0,
            transformOrigin: "50% 50%",
            duration: 0.2,
            ease: "power2.in",
          },
          0
        )
        .to(
          top,
          {
            morphSVG: { shape: CLOSE_TOP_PATH, type: "rotational" },
            opacity: 1,
            duration: 0.5,
            ease: "expo.inOut",
          },
          0
        )
        .to(
          bot,
          {
            morphSVG: { shape: CLOSE_BOT_PATH, type: "rotational" },
            y: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            transformOrigin: "50% 50%",
            duration: 0.5,
            ease: "expo.inOut",
          },
          0
        )
        .to(
          svg,
          {
            scale: 1,
            rotation: 0,
            transformOrigin: "50% 50%",
            duration: 0.42,
            ease: "expo.out",
          },
          0
        );
    } else {
      // back to 3 bars
      tl.to(
        cutout,
        {
          opacity: 0,
          duration: 0.16,
          ease: "power2.in",
        },
        0
      )
        .to(
          cutout,
          {
            morphSVG: { shape: CUTOUT_SEED_PATH, type: "rotational" },
            duration: 0.34,
            ease: "power3.inOut",
          },
          0
        )
        .to(
          top,
          {
            morphSVG: { shape: BAR_TOP_PATH, type: "rotational" },
            opacity: 1,
            duration: 0.46,
            ease: "expo.out",
          },
          0.02
        )
        .to(
          mid,
          {
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            transformOrigin: "50% 50%",
            duration: 0.34,
            ease: "back.out(1.7)",
          },
          0.1
        )
        .to(
          bot,
          {
            morphSVG: { shape: BAR_BOT_PATH, type: "rotational" },
            y: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            transformOrigin: "50% 50%",
            duration: 0.38,
            ease: "back.out(1.6)",
          },
          0.08
        )
        .to(
          svg,
          {
            scale: 1,
            rotation: 0,
            transformOrigin: "50% 50%",
            duration: 0.42,
            ease: "power3.out",
          },
          0
        );
    }
  };

  const openMenu = () => {
    const accent = accentLayerRef.current;
    const overlay = overlayRef.current;
    if (!accent || !overlay) return;

    stopFlight();
    stopIdleBob();

    const detectedIdx = detectActiveLinkIndex(links);
    activeIdxRef.current = detectedIdx;
    setActiveIdx(detectedIdx);

    isOpenRef.current = true;
    setHeaderHidden(false);
    setIsOpen(true);
    setIsScrollLocked(true);
    morphIconTo("close");
    resetAllLinkTexts();

    menuTlRef.current?.kill();
    menuSoundCancelRef.current?.();
    menuSoundCancelRef.current = null;

    const { x, y, maxRadius } = getButtonOrigin(buttonRef.current);
    const linkEls = linkInnerRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null
    );
    const mode = motionModeRef.current;

    // Position the active cloud directly before the detected active navlink
    const slot = getSlotPosition(detectedIdx);
    applyCloudTransform(slot.x, slot.y, 1, 1, 0);

    if (mode === "reduced") {
      gsap.set([accent, overlay], {
        autoAlpha: 1,
        clipPath: `circle(150vmax at ${x}px ${y}px)`,
      });
      gsap.set(linkEls, { x: 0, yPercent: 0, scaleX: 1, scaleY: 1, opacity: 1 });
      if (activeCloudRef.current) gsap.set(activeCloudRef.current, { opacity: 1 });
      if (metaRef.current) gsap.set(metaRef.current, { y: 0, opacity: 1 });
      if (watermarkRef.current) {
        gsap.set(watermarkRef.current, { scale: 1, rotation: 0, opacity: 0.08 });
      }
      window.dispatchEvent(new Event("cursor-scroll-update"));
      return;
    }

    // Lightweight GPU-only fade on touch/phone devices (no dual clip-path wipe)
    if (mode === "touch") {
      const tl = gsap.timeline({
        onComplete: () => {
          window.dispatchEvent(new Event("cursor-scroll-update"));
        },
      });
      menuTlRef.current = tl;

      gsap.set(accent, { autoAlpha: 0, clipPath: "none" });
      gsap.set(overlay, { autoAlpha: 0, clipPath: "none" });
      gsap.set(linkEls, { yPercent: 28, opacity: 0 });
      if (activeCloudRef.current) {
        gsap.set(activeCloudRef.current, { opacity: 0 });
      }
      if (metaRef.current) gsap.set(metaRef.current, { y: 10, opacity: 0 });
      if (watermarkRef.current) {
        gsap.set(watermarkRef.current, { scale: 1, rotation: 0, opacity: 0.08 });
      }

      tl.to(
        overlay,
        {
          autoAlpha: 1,
          duration: 0.28,
          ease: "power2.out",
        },
        0
      ).to(
        linkEls,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.05,
          ease: "power2.out",
        },
        0.06
      );

      if (activeCloudRef.current) {
        const cloudState = { scale: 0.85, opacity: 0 };
        tl.to(
          cloudState,
          {
            scale: 1,
            opacity: 1,
            duration: 0.28,
            ease: "power2.out",
            onUpdate: () => {
              const cur = getSlotPosition(activeIdxRef.current);
              if (activeCloudRef.current) {
                activeCloudRef.current.style.opacity = String(cloudState.opacity);
              }
              applyCloudTransform(cur.x, cur.y, cloudState.scale, cloudState.scale, 0);
            },
          },
          0.1
        );
      }

      if (metaRef.current) {
        tl.to(
          metaRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.24,
            ease: "power2.out",
          },
          0.14
        );
      }
      return;
    }

    // Desktop animated dual-pulse circle wipe sound (skipped on smaller/touch/reduced devices)
    menuSoundCancelRef.current = playMenuOpen();

    const tl = gsap.timeline({
      onComplete: () => {
        // Keep full coverage even if the viewport expands while the menu is open
        gsap.set([accent, overlay], {
          clipPath: `circle(150vmax at ${x}px ${y}px)`,
        });
        window.dispatchEvent(new Event("cursor-scroll-update"));
        startIdleBob();
      },
    });
    menuTlRef.current = tl;

    const openAccent = Math.round(maxRadius * 0.3);
    const recoilAccent = Math.round(maxRadius * 0.18);
    const openOverlay = Math.round(maxRadius * 0.22);
    const recoilOverlay = Math.round(maxRadius * 0.12);
    const fullRadius = Math.round(maxRadius);

    gsap.set([accent, overlay], {
      autoAlpha: 1,
      clipPath: `circle(0px at ${x}px ${y}px)`,
    });
    gsap.set(linkEls, { yPercent: 112, opacity: 0 });
    if (activeCloudRef.current) {
      gsap.set(activeCloudRef.current, { opacity: 0 });
    }
    if (metaRef.current) gsap.set(metaRef.current, { y: 20, opacity: 0 });
    if (watermarkRef.current) {
      gsap.set(watermarkRef.current, { scale: 0.72, rotation: -18, opacity: 0 });
    }

    // Slower smooth pulse open: gentle swell -> pause -> smooth shrink pulse -> pause -> full open
    tl.to(
      accent,
      {
        keyframes: [
          {
            clipPath: `circle(${openAccent}px at ${x}px ${y}px)`,
            duration: 0.42,
            ease: "power2.out",
          },
          {
            clipPath: `circle(${openAccent}px at ${x}px ${y}px)`,
            duration: 0.1,
            ease: "none",
          },
          {
            clipPath: `circle(${recoilAccent}px at ${x}px ${y}px)`,
            duration: 0.36,
            ease: "sine.inOut",
          },
          {
            clipPath: `circle(${recoilAccent}px at ${x}px ${y}px)`,
            duration: 0.08,
            ease: "none",
          },
          {
            clipPath: `circle(${fullRadius}px at ${x}px ${y}px)`,
            duration: 0.72,
            ease: "power3.out",
          },
        ],
      },
      0
    )
      .to(
        overlay,
        {
          keyframes: [
            {
              clipPath: `circle(${openOverlay}px at ${x}px ${y}px)`,
              duration: 0.42,
              ease: "power2.out",
            },
            {
              clipPath: `circle(${openOverlay}px at ${x}px ${y}px)`,
              duration: 0.1,
              ease: "none",
            },
            {
              clipPath: `circle(${recoilOverlay}px at ${x}px ${y}px)`,
              duration: 0.36,
              ease: "sine.inOut",
            },
            {
              clipPath: `circle(${recoilOverlay}px at ${x}px ${y}px)`,
              duration: 0.08,
              ease: "none",
            },
            {
              clipPath: `circle(${fullRadius}px at ${x}px ${y}px)`,
              duration: 0.76,
              ease: "power3.out",
            },
          ],
        },
        0.06
      )
      .to(
        linkEls,
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.075,
          ease: "expo.out",
        },
        1.22
      );

    if (activeCloudRef.current) {
      const popState = { scale: 0.2, rot: -24, opacity: 0 };
      tl.to(
        popState,
        {
          scale: 1,
          rot: 0,
          opacity: 1,
          duration: 0.56,
          ease: "back.out(2.1)",
          onUpdate: () => {
            const cur = getSlotPosition(activeIdxRef.current);
            if (activeCloudRef.current) {
              activeCloudRef.current.style.opacity = String(popState.opacity);
            }
            applyCloudTransform(cur.x, cur.y, popState.scale, popState.scale, popState.rot);
          },
        },
        1.32
      );
    }

    if (metaRef.current) {
      tl.to(
        metaRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          ease: "power3.out",
        },
        1.36
      );
    }

    if (watermarkRef.current) {
      tl.to(
        watermarkRef.current,
        {
          scale: 1,
          rotation: 0,
          opacity: 0.08,
          duration: 0.9,
          ease: "expo.out",
        },
        1.02
      );
    }
  };

  const closeMenu = (onDone?: () => void) => {
    stopFlight();
    stopIdleBob();

    const accent = accentLayerRef.current;
    const overlay = overlayRef.current;
    if (!accent || !overlay) {
      isOpenRef.current = false;
      setIsOpen(false);
      setIsScrollLocked(false);
      onDone?.();
      return;
    }

    isOpenRef.current = false;
    setIsOpen(false);
    morphIconTo(isHoveredRef.current ? "cloud" : "bars");

    menuTlRef.current?.kill();
    menuSoundCancelRef.current?.();
    menuSoundCancelRef.current = null;

    const { x, y, maxRadius } = getButtonOrigin(buttonRef.current);
    const linkEls = linkInnerRefs.current.filter(
      (el): el is HTMLSpanElement => el !== null
    );
    const mode = motionModeRef.current;

    if (mode === "reduced") {
      gsap.set([accent, overlay], {
        autoAlpha: 0,
        clipPath: `circle(0px at ${x}px ${y}px)`,
      });
      setIsScrollLocked(false);
      window.dispatchEvent(new Event("cursor-scroll-update"));
      onDone?.();
      return;
    }

    // Lightweight GPU-only fade out on touch/phone devices
    if (mode === "touch") {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set([accent, overlay], { autoAlpha: 0, clipPath: "none" });
          ScrollSmoother.get()?.paused(false);
          setIsScrollLocked(false);
          window.dispatchEvent(new Event("cursor-scroll-update"));
          onDone?.();
        },
      });
      menuTlRef.current = tl;

      gsap.set(accent, { autoAlpha: 0, clipPath: "none" });

      if (activeCloudRef.current) {
        tl.to(
          activeCloudRef.current,
          { opacity: 0, duration: 0.14, ease: "power2.in" },
          0
        );
      }

      tl.to(
        linkEls,
        {
          yPercent: -12,
          opacity: 0,
          duration: 0.16,
          ease: "power2.in",
        },
        0
      );

      if (metaRef.current) {
        tl.to(
          metaRef.current,
          { opacity: 0, duration: 0.14, ease: "power2.in" },
          0
        );
      }

      tl.to(
        overlay,
        {
          autoAlpha: 0,
          duration: 0.22,
          ease: "power2.in",
        },
        0.04
      );
      return;
    }

    // Desktop animated circle collapse wipe sound (skipped on smaller/touch/reduced devices)
    menuSoundCancelRef.current = playMenuClose();

    const fullRadius = Math.round(maxRadius);

    // Start shrinking from the exact viewport corner radius so there's zero delay
    gsap.set([accent, overlay], {
      autoAlpha: 1,
      clipPath: `circle(${fullRadius}px at ${x}px ${y}px)`,
    });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([accent, overlay], { autoAlpha: 0 });
        ScrollSmoother.get()?.paused(false);
        setIsScrollLocked(false);
        window.dispatchEvent(new Event("cursor-scroll-update"));
        onDone?.();
      },
    });
    menuTlRef.current = tl;

    if (activeCloudRef.current) {
      tl.to(
        activeCloudRef.current,
        {
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    tl.to(
      linkEls,
      {
        yPercent: -105,
        opacity: 0,
        duration: 0.28,
        stagger: 0.03,
        ease: "power3.in",
      },
      0
    );

    if (metaRef.current) {
      tl.to(
        metaRef.current,
        {
          y: 12,
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        },
        0
      );
    }

    if (watermarkRef.current) {
      tl.to(
        watermarkRef.current,
        {
          scale: 0.8,
          opacity: 0,
          duration: 0.25,
          ease: "power2.in",
        },
        0
      );
    }

    tl.to(
      overlay,
      {
        clipPath: `circle(0px at ${x}px ${y}px)`,
        duration: 0.56,
        ease: "expo.inOut",
      },
      0.1
    ).to(
      accent,
      {
        clipPath: `circle(0px at ${x}px ${y}px)`,
        duration: 0.58,
        ease: "expo.inOut",
      },
      0.16
    );
  };

  const handleToggle = () => {
    if (isOpenRef.current) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    if (isOpenRef.current) {
      if (svgRef.current) {
        gsap.to(svgRef.current, {
          rotation: 90,
          scale: 1.08,
          transformOrigin: "50% 50%",
          duration: 0.36,
          ease: "back.out(1.7)",
          overwrite: "auto",
        });
      }
      return;
    }
    morphIconTo("cloud");
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (isOpenRef.current) {
      if (svgRef.current) {
        gsap.to(svgRef.current, {
          rotation: 0,
          scale: 1,
          transformOrigin: "50% 50%",
          duration: 0.34,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
      return;
    }
    morphIconTo("bars");
  };

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    targetIdx: number
  ) => {
    const isHash = href.startsWith("#");
    if (isHash) {
      e.preventDefault();
    }

    const fromIdx = activeIdxRef.current;
    activeIdxRef.current = targetIdx;
    setActiveIdx(targetIdx);
    isNavigatingRef.current = true;

    // Stop any in-flight text hover animation so clicking never animates the letters
    linkHoverTlsRef.current.forEach((tl) => tl?.kill());
    playUiSound("navClick");

    // Slide only the clicked link slightly to the right
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    linkInnerRefs.current.forEach((el, idx) => {
      if (!el) return;
      if (idx === targetIdx) {
        if (prefersReduced) {
          gsap.set(el, { x: 16 });
        } else {
          gsap.to(el, { x: 16, duration: 0.28, ease: "power2.out", overwrite: "auto" });
        }
      } else {
        gsap.to(el, { x: 0, duration: 0.2, ease: "power2.out", overwrite: "auto" });
      }
    });

    const navigate = () => {
      if (!isHash) return;
      smoothScrollWithSound(href);
    };

    // Fly / drop the cloud with physics to the clicked link first, then close & scroll
    flyCloudTo(fromIdx, targetIdx, () => {
      pendingCloseTimerRef.current = window.setTimeout(() => {
        pendingCloseTimerRef.current = null;
        if (!isOpenRef.current) return;
        closeMenu(navigate);
      }, 130);
    });
  };

  // Re-align the parked active cloud when viewport resizes while the menu is open
  useEffect(() => {
    if (!isOpen) return;
    const onResize = () => {
      if (cancelFlightRef.current) return;
      const slot = getSlotPosition(activeIdxRef.current);
      applyCloudTransform(slot.x, slot.y, 1, 1, 0);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [isOpen]);

  // Close on Escape and clean up active timelines/physics on unmount
  useEffect(() => {
    closeMenuRef.current = () => closeMenu();
  });

  useEffect(() => {
    const hoverTls = linkHoverTlsRef.current;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpenRef.current) {
        closeMenuRef.current();
        buttonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopFlight();
      menuSoundCancelRef.current?.();
      menuSoundCancelRef.current = null;
      stopIdleBob();
      iconTlRef.current?.kill();
      menuTlRef.current?.kill();
      hoverTls.forEach((tl) => tl?.kill());
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* Leading cinnabar circle wipe expanding from the hamburger button */}
      <div
        ref={accentLayerRef}
        aria-hidden="true"
        style={{
          visibility: "hidden",
          clipPath: "circle(0px at calc(100% - 48px) 36px)",
        }}
        className="pointer-events-none fixed inset-0 z-30 bg-cinnabar will-change-[clip-path]"
      />

      {/* Full-screen navigation overlay expanding from the hamburger button */}
      <div
        id={overlayId}
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
        data-cursor-color="cinnabar"
        style={{
          visibility: "hidden",
          clipPath: "circle(0px at calc(100% - 48px) 36px)",
        }}
        className={`fixed inset-0 z-30 flex flex-col justify-between overflow-hidden bg-ink px-6 pt-20 pb-6 text-spring will-change-[clip-path] md:px-12 md:pt-24 md:pb-8 ${isOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
      >
        {/* Subtle decorative cloud watermark echoing the logo burst */}
        <svg
          ref={watermarkRef}
          viewBox="0 0 100 100"
          fill="currentColor"
          fillRule="evenodd"
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-24 h-[min(70vw,560px)] w-[min(70vw,560px)] text-spring opacity-0"
        >
          <path d={CLOUD_COMPOUND_PATH} />
        </svg>

        {/* Main menu nav stack (cloud watermark sits on the right side) */}
        <nav aria-label="Full screen" className="relative z-10 my-auto w-full min-w-0">
          <ul ref={listRef} className="relative flex flex-col gap-0 sm:gap-0.5">
              {/* Single traveling cloud icon parked before the active navlink */}
              <div
                ref={activeCloudRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-10 h-6 w-6 text-cinnabar opacity-0 will-change-transform md:h-9 md:w-9"
              >
                <svg
                  ref={activeCloudSvgRef}
                  viewBox="0 0 100 100"
                  fill="currentColor"
                  fillRule="evenodd"
                  className="h-full w-full overflow-visible"
                >
                  <path d={CLOUD_COMPOUND_PATH} />
                </svg>
              </div>

              {links.map((item, idx) => (
                <li
                  key={item.href}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  className="relative overflow-hidden pl-8 sm:pl-10 md:pl-12"
                >
                  <span
                    ref={(el) => {
                      linkInnerRefs.current[idx] = el;
                    }}
                    className="block"
                  >
                    <Link
                      href={item.href}
                      aria-label={item.label}
                      aria-current={activeIdx === idx ? "location" : undefined}
                      data-cursor-color="cinnabar"
                      data-custom-sound
                      onPointerEnter={(e) => {
                        if (e.pointerType === "touch") return;
                        animateLinkHover(idx, true);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "touch") return;
                        animateLinkHover(idx, false);
                      }}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(":focus-visible")) {
                          animateLinkHover(idx, true);
                        }
                      }}
                      onBlur={() => {
                        animateLinkHover(idx, false);
                      }}
                      onClick={(e) => handleLinkClick(e, item.href, idx)}
                      className="group inline-flex items-center text-spring transition-colors duration-[350ms] delay-0 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-cinnabar focus-visible:text-cinnabar motion-reduce:transition-none"
                    >
                      {/* Dual-layer per-character masked text inheriting the 350ms color transition */}
                      <span
                        aria-hidden="true"
                        className="relative inline-block overflow-hidden font-impact text-[clamp(3.1rem,min(14.5vw,13.6dvh),10.2rem)] leading-[0.95] uppercase tracking-[-0.015em]"
                      >
                        <span className="inline-flex">
                          {Array.from(item.label).map((ch, charIdx) => (
                            <span
                              key={`top-${charIdx}`}
                              ref={(el) => {
                                if (!topCharRefs.current[idx]) {
                                  topCharRefs.current[idx] = [];
                                }
                                topCharRefs.current[idx][charIdx] = el;
                              }}
                              className="inline-block will-change-transform"
                            >
                              {ch === " " ? "\u00A0" : ch}
                            </span>
                          ))}
                        </span>
                        <span className="absolute inset-0 inline-flex">
                          {Array.from(item.label).map((ch, charIdx) => (
                            <span
                              key={`bot-${charIdx}`}
                              ref={(el) => {
                                if (!botCharRefs.current[idx]) {
                                  botCharRefs.current[idx] = [];
                                }
                                botCharRefs.current[idx][charIdx] = el;
                              }}
                              className="inline-block will-change-transform"
                            >
                              {ch === " " ? "\u00A0" : ch}
                            </span>
                          ))}
                        </span>
                      </span>
                    </Link>
                  </span>
                </li>
              ))}
            </ul>
        </nav>

        <div
          ref={metaRef}
          className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 font-social text-xs uppercase tracking-[0.1em] sm:text-[13px]"
        >
          {socialLinks.length > 0 ? (
            <ul aria-label="Social links" className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-7">
              {socialLinks.map((social) => {
                const isExternal = social.external !== false;
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                      data-cursor-color="cinnabar"
                      className="text-spring transition-colors duration-200 hover:text-cinnabar focus-visible:text-cinnabar"
                    >
                      {social.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <span />
          )}

          <span className="tracking-widest text-spring/60">Press Esc to close</span>
        </div>
      </div>

      {/* Logo burst canvas sits above the menu overlay and beneath the header */}
      {canvasSlot}

      <header
        ref={headerRef}
        onFocusCapture={() => setHeaderHidden(false)}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 will-change-transform"
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex items-center justify-between px-6 py-4 md:px-12"
        >
          <div className="pointer-events-auto">{logoSlot}</div>

          {/* Hamburger / Cloud / Close SVG toggle button */}
          <button
            ref={buttonRef}
            type="button"
            onClick={handleToggle}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            aria-expanded={isOpen}
            aria-controls={overlayId}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            data-cursor-color="cinnabar"
            className={`pointer-events-auto relative z-50 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cinnabar md:h-12 md:w-12 ${isOpen
              ? "text-spring hover:text-cinnabar"
              : "text-ink hover:text-cinnabar"
              }`}
          >
            <svg
              ref={svgRef}
              viewBox="0 0 100 100"
              fill="currentColor"
              aria-hidden="true"
              className="h-8 w-8 overflow-visible md:h-9 md:w-9"
            >
              <defs>
                <mask
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x="-20"
                  y="-20"
                  width="140"
                  height="140"
                >
                  <rect x="-20" y="-20" width="140" height="140" fill="white" />
                  <path
                    ref={cutoutRef}
                    d={CUTOUT_SEED_PATH}
                    fill="black"
                    style={{ opacity: 0 }}
                  />
                </mask>
              </defs>

              <path
                ref={topPathRef}
                d={BAR_TOP_PATH}
                mask={`url(#${maskId})`}
              />
              <path ref={midPathRef} d={BAR_MID_PATH} />
              <path ref={botPathRef} d={BAR_BOT_PATH} />
            </svg>
          </button>
        </nav>
      </header>
    </div>
  );
}
