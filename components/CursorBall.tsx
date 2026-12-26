"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const ROUTE_RESET_EVENT = "cursor-route-reset";

function CursorRouteWatcher() {
  const pathname = usePathname();
  const isFirstRef = useRef(true);

  useEffect(() => {
    if (isFirstRef.current) {
      isFirstRef.current = false;
      return;
    }
    window.dispatchEvent(new Event(ROUTE_RESET_EVENT));
  }, [pathname]);

  return null;
}

interface CursorBallProps {
  /** Diameter of the main cursor ball in px */
  size?: number;
  /** Number of trailing dots following the ball */
  trailLength?: number;
  /** Fallback color when no section sets a cursor color (theme name or CSS color) */
  defaultColor?: string;
}

interface CursorMode {
  label: string;
  icon: "down" | "";
  variant: "wave" | "";
  noBg: boolean;
  textShadow: boolean;
}

const THEME_COLOR_NAMES = new Set([
  "spring",
  "ink",
  "cinnabar",
  "cherub",
  "sail",
  "cobalt",
  "marigold",
  "grey",
  "grey-soft",
]);

const GRAVITY = 2400; // px/s² downward acceleration
const LAUNCH_VY = -580; // px/s upward impulse on click (~70px peak height)
const JUGGLE_VY = -480; // minimum upward velocity when clicking mid-air
const RESTITUTION = 0.56; // bounce energy retention per floor impact
const MIN_BOUNCE_VY = 75; // stop bouncing below this impact speed

const LIGHT_CURSOR_COLORS = new Set([
  "var(--spring)",
  "var(--cherub)",
  "var(--sail)",
  "var(--marigold)",
  "#f3f3e9",
  "#f4ced3",
  "#afd8fb",
  "#f2a900",
]);

const DARK_CURSOR_COLORS = new Set([
  "var(--ink)",
  "#1c1b1a",
  "var(--cobalt)",
  "#2b52d9",
]);

function normalizeColor(value: string): string {
  const trimmed = value.trim();
  if (THEME_COLOR_NAMES.has(trimmed)) {
    return `var(--${trimmed})`;
  }
  return trimmed;
}

function resolveCursorMode(target: Element | null): CursorMode {
  if (!target) {
    return { label: "", icon: "", variant: "", noBg: false, textShadow: false };
  }
  const el = target.closest<HTMLElement>("[data-cursor-label]");
  const label = el?.dataset.cursorLabel?.trim() || "";
  if (!label) {
    return { label: "", icon: "", variant: "", noBg: false, textShadow: false };
  }

  const rawIcon = el?.dataset.cursorIcon?.trim().toLowerCase() || "";
  const rawVariant = el?.dataset.cursorVariant?.trim().toLowerCase() || "";
  const bgEl = el?.closest<HTMLElement>("[data-cursor-bg]");
  const noBg = bgEl?.dataset.cursorBg?.trim().toLowerCase() === "none";
  const textShadow = el?.dataset.cursorTextShadow?.trim().toLowerCase() === "true";

  return {
    label,
    icon: rawIcon === "down" ? "down" : "",
    variant: rawVariant === "wave" ? "wave" : "",
    noBg,
    textShadow,
  };
}

function resolveLabelTextColor(bgColor: string): string {
  return LIGHT_CURSOR_COLORS.has(bgColor.toLowerCase())
    ? "var(--ink)"
    : "var(--spring)";
}

function resolveCursorColor(target: Element | null, fallback: string): string {
  if (!target) return fallback;

  const computed = getComputedStyle(target)
    .getPropertyValue("--cursor-color")
    .trim();

  // Support arbitrary raw CSS colors via data-cursor-color="#..." too
  const attrEl = target.closest<HTMLElement>("[data-cursor-color]");
  const attrValue = attrEl?.dataset.cursorColor?.trim();

  if (attrValue && !THEME_COLOR_NAMES.has(attrValue)) {
    const attrComputed = attrEl
      ? getComputedStyle(attrEl).getPropertyValue("--cursor-color").trim()
      : "";
    if (!computed || computed === attrComputed) {
      return attrValue;
    }
  }

  return computed || fallback;
}

function createWaveRibbonPath(phase: number): string {
  const width = 120;
  const baseY = 10;
  const amp = 2.6;
  const step = 12;
  let d = `M 0 ${baseY + Math.sin(phase) * amp}`;
  for (let x = step; x <= width; x += step) {
    const prevX = x - step;
    const midX = (prevX + x) / 2;
    const midY = baseY + Math.sin(phase - (midX / width) * Math.PI * 3.2) * amp;
    const endY = baseY + Math.sin(phase - (x / width) * Math.PI * 3.2) * amp;
    d += ` Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${x} ${endY.toFixed(1)}`;
  }
  return d;
}

export default function CursorBall({
  size = 18,
  trailLength = 10,
  defaultColor = "ink",
}: CursorBallProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const labelPillRef = useRef<HTMLSpanElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);
  const labelIconRef = useRef<SVGSVGElement>(null);
  const labelWavePathRef = useRef<SVGPathElement>(null);
  const labelWaveSvgRef = useRef<SVGSVGElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const ball = ballRef.current;
      const labelPill = labelPillRef.current;
      const labelText = labelTextRef.current;
      const labelIcon = labelIconRef.current;
      const labelWavePath = labelWavePathRef.current;
      const labelWaveSvg = labelWaveSvgRef.current;
      const shadow = shadowRef.current;
      const ring = ringRef.current;
      if (
        !root ||
        !ball ||
        !labelPill ||
        !labelText ||
        !labelIcon ||
        !labelWavePath ||
        !labelWaveSvg ||
        !shadow ||
        !ring
      ) {
        return;
      }

      const isFinePointer = window.matchMedia("(pointer: fine)").matches;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (!isFinePointer || prefersReducedMotion) return;

      const fallbackColor = normalizeColor(defaultColor);
      let activeColor = fallbackColor;
      let activeLabel = "";
      let activeIcon: "down" | "" = "";
      let activeVariant: "wave" | "" = "";
      let activeNoBg = false;
      let activeTextShadow = false;
      let labelChars: HTMLSpanElement[] = [];
      let wavePhase = 0;
      let lastHoveredEl: Element | null = null;
      let hasMoved = false;
      let isVisible = false;
      let pointerX = -100;
      let pointerY = -100;

      // Smoothed "floor" position following the mouse via gsap.quickTo
      const floorPos = { x: -100, y: -100 };

      // Vertical bounce physics state (bounceY <= 0; 0 is the floor at floorPos.y)
      let bounceY = 0;
      let bounceVy = 0;
      let isAirborne = false;
      let scaleX = 1;
      let scaleY = 1;

      root.style.setProperty("--active-cursor-color", fallbackColor);
      root.style.setProperty(
        "--active-cursor-text-color",
        resolveLabelTextColor(fallbackColor)
      );

      gsap.set(labelPill, {
        scale: 0,
        opacity: 0,
      });

      const dots = trailRefs.current.filter(
        (el): el is HTMLSpanElement => el !== null
      );
      const trailPoints = dots.map(() => ({ x: -100, y: -100 }));

      gsap.set(ring, {
        xPercent: -50,
        yPercent: -50,
        x: -100,
        y: -100,
        opacity: 0,
        scale: 0.5,
      });

      // quickTo animates the smoothed floor target with zero per-frame allocations
      const xTo = gsap.quickTo(floorPos, "x", {
        duration: 0.22,
        ease: "power3.out",
      });
      const yTo = gsap.quickTo(floorPos, "y", {
        duration: 0.22,
        ease: "power3.out",
      });

      const updateVisibility = (next: boolean) => {
        if (isVisible === next) return;
        isVisible = next;
        root.style.opacity = next ? "1" : "0";
      };

      const applyTextShadow = (enabled: boolean, color: string) => {
        if (!enabled) {
          labelPill.classList.remove(
            "cursor-label-text-shadow",
            "cursor-label-text-shadow-light"
          );
          labelWaveSvg.style.filter = "";
          return;
        }
        const useLightHalo = DARK_CURSOR_COLORS.has(color.toLowerCase());
        labelPill.classList.toggle("cursor-label-text-shadow-light", useLightHalo);
        labelPill.classList.toggle("cursor-label-text-shadow", !useLightHalo);
        labelWaveSvg.style.filter = useLightHalo
          ? "drop-shadow(0 1px 2px rgba(243, 243, 233, 0.9))"
          : "drop-shadow(0 1px 3px rgba(28, 27, 26, 0.6))";
      };

      const renderLabelContent = (
        nextLabel: string,
        nextIcon: "down" | "",
        nextVariant: "wave" | "",
        nextNoBg: boolean,
        nextTextShadow: boolean
      ) => {
        labelText.textContent = "";
        labelChars = [];

        labelPill.classList.toggle("cursor-label-no-bg", nextNoBg);
        applyTextShadow(nextTextShadow, activeColor);
        labelPill.style.color = nextNoBg
          ? "var(--active-cursor-color)"
          : "var(--active-cursor-text-color)";
        labelPill.style.paddingLeft = nextNoBg ? "0px" : "";
        labelPill.style.paddingRight = nextNoBg ? "0px" : "";
        labelPill.style.overflow = nextNoBg ? "visible" : "hidden";
        labelPill.style.fontSize = nextTextShadow ? "15px" : nextNoBg ? "11px" : "";
        labelPill.style.fontWeight = nextTextShadow ? "700" : "";
        labelPill.style.webkitTextStroke = nextTextShadow
          ? "0.35px currentColor"
          : "";

        if (nextVariant === "wave") {
          for (const ch of Array.from(nextLabel)) {
            const span = document.createElement("span");
            span.textContent = ch === " " ? "\u00A0" : ch;
            span.style.display = "inline-block";
            span.style.willChange = "transform";
            labelText.appendChild(span);
            labelChars.push(span);
          }
          labelWaveSvg.style.opacity = nextNoBg ? "0.7" : "0.55";
          labelPill.style.paddingBottom = "9px";
          labelPill.style.paddingTop = "6px";
        } else {
          labelText.textContent = nextLabel;
          labelWaveSvg.style.opacity = "0";
          labelPill.style.paddingBottom = "6px";
          labelPill.style.paddingTop = "6px";
        }

        labelIcon.style.display = nextIcon === "down" ? "inline-block" : "none";
      };

      const setLabelMode = (mode: CursorMode) => {
        const modeChanged =
          activeLabel !== mode.label ||
          activeIcon !== mode.icon ||
          activeVariant !== mode.variant ||
          activeNoBg !== mode.noBg ||
          activeTextShadow !== mode.textShadow;
        if (!modeChanged) return;

        const wasEmpty = !activeLabel;
        activeLabel = mode.label;
        activeIcon = mode.icon;
        activeVariant = mode.variant;
        activeNoBg = mode.noBg;
        activeTextShadow = mode.textShadow;

        if (mode.label) {
          renderLabelContent(
            mode.label,
            mode.icon,
            mode.variant,
            mode.noBg,
            mode.textShadow
          );
          gsap.killTweensOf(labelPill);
          if (wasEmpty) {
            gsap.to(labelPill, {
              scale: 1,
              opacity: 1,
              duration: 0.28,
              ease: "back.out(2.0)",
            });
          } else {
            // Subtle liquid pop when switching directly between SCROLL DOWN and OPEN
            gsap.fromTo(
              labelPill,
              { scale: 0.88, opacity: 1 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.26,
                ease: "back.out(2.4)",
              }
            );
          }
          gsap.to(ball, {
            opacity: 0,
            duration: 0.16,
            ease: "power2.out",
            overwrite: "auto",
          });
        } else {
          // Keep current no-bg / text-shadow styling intact while fading out so it never flashes as a rounded pill
          gsap.killTweensOf(labelPill);
          gsap.to(labelPill, {
            scale: 0.4,
            opacity: 0,
            duration: 0.18,
            ease: "power2.in",
            onComplete: () => {
              if (activeLabel) return;
              labelPill.classList.remove("cursor-label-no-bg");
              applyTextShadow(false, activeColor);
              labelPill.style.color = "var(--active-cursor-text-color)";
              labelPill.style.paddingLeft = "";
              labelPill.style.paddingRight = "";
              labelPill.style.overflow = "hidden";
              labelPill.style.fontSize = "";
              labelPill.style.fontWeight = "";
              labelPill.style.webkitTextStroke = "";
              labelPill.style.borderRadius = "9999px";
              labelIcon.style.transform = "";
            },
          });
          gsap.to(ball, {
            opacity: 1,
            duration: 0.22,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      };

      const updateSectionColor = (el: Element | null) => {
        if (el === lastHoveredEl) return;
        lastHoveredEl = el;
        const nextColor = resolveCursorColor(el, fallbackColor);
        if (nextColor !== activeColor) {
          activeColor = nextColor;
          root.style.setProperty("--active-cursor-color", nextColor);
          root.style.setProperty(
            "--active-cursor-text-color",
            resolveLabelTextColor(nextColor)
          );
          if (activeTextShadow) {
            applyTextShadow(true, nextColor);
          }
        }
        setLabelMode(resolveCursorMode(el));
      };

      const triggerRing = (x: number, y: number, strength = 1) => {
        gsap.killTweensOf(ring);
        gsap.set(ring, {
          x,
          y,
          scale: 0.55,
          opacity: Math.min(0.65 * strength, 0.7),
        });
        gsap.to(ring, {
          scale: 1.4 + strength * 1.15,
          opacity: 0,
          duration: 0.42 + strength * 0.14,
          ease: "power2.out",
        });
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

        pointerX = e.clientX;
        pointerY = e.clientY;

        if (!hasMoved) {
          hasMoved = true;
          floorPos.x = pointerX;
          floorPos.y = pointerY;
          for (let i = 0; i < trailPoints.length; i++) {
            trailPoints[i].x = pointerX;
            trailPoints[i].y = pointerY;
          }
        }

        updateVisibility(true);
        xTo(pointerX);
        yTo(pointerY);

        const target = e.target instanceof Element ? e.target : null;
        updateSectionColor(target);
      };

      const handlePointerDown = (e: PointerEvent) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (!hasMoved) return;

        if (activeLabel) {
          // Snappy press feedback when clicking inside a labeled element (e.g. "OPEN")
          gsap.fromTo(
            labelPill,
            { scale: 0.84 },
            { scale: 1, duration: 0.32, ease: "back.out(2.2)", overwrite: "auto" }
          );
          triggerRing(floorPos.x, floorPos.y, 0.9);
          return;
        }

        // Launch ball upward with real gravity physics (juggles higher if mid-air)
        bounceVy = isAirborne
          ? Math.min(bounceVy - 280, JUGGLE_VY)
          : LAUNCH_VY;
        isAirborne = true;

        // Crisp vertical launch stretch
        scaleX = 0.78;
        scaleY = 1.26;

        triggerRing(floorPos.x, floorPos.y, 1);
      };

      const handlePointerLeave = () => {
        updateVisibility(false);
        lastHoveredEl = null;
      };

      const handleScroll = () => {
        if (!hasMoved || !isVisible) return;
        if (lastHoveredEl && !lastHoveredEl.isConnected) {
          lastHoveredEl = null;
        }
        const elUnderPointer = document.elementFromPoint(pointerX, pointerY);
        updateSectionColor(elUnderPointer);
      };

      const handleRouteReset = () => {
        // Clear any detached element & in-flight label tween immediately so labels like "OPEN" never glitch across routes
        lastHoveredEl = null;
        activeLabel = "";
        activeIcon = "";
        activeVariant = "";
        activeNoBg = false;
        activeTextShadow = false;
        labelChars = [];

        gsap.killTweensOf(labelPill);
        gsap.killTweensOf(ball);
        labelPill.classList.remove(
          "cursor-label-no-bg",
          "cursor-label-text-shadow",
          "cursor-label-text-shadow-light"
        );
        labelWaveSvg.style.opacity = "0";
        labelWaveSvg.style.filter = "";
        labelIcon.style.display = "none";
        labelIcon.style.transform = "";
        labelPill.style.color = "var(--active-cursor-text-color)";
        labelPill.style.paddingLeft = "";
        labelPill.style.paddingRight = "";
        labelPill.style.paddingTop = "6px";
        labelPill.style.paddingBottom = "6px";
        labelPill.style.overflow = "hidden";
        labelPill.style.fontSize = "";
        labelPill.style.fontWeight = "";
        labelPill.style.webkitTextStroke = "";
        labelPill.style.borderRadius = "9999px";
        gsap.set(labelPill, { scale: 0, opacity: 0 });
        gsap.set(ball, { opacity: 1 });

        if (!hasMoved || !isVisible) return;
        // Re-sync cursor color & mode to whatever sits under the pointer on the newly mounted route
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!isVisible) return;
            const elUnderPointer = document.elementFromPoint(pointerX, pointerY);
            updateSectionColor(elUnderPointer);
          });
        });
      };

      // Single frame-rate independent ticker for physics, wave cursor, shadow, ball, and trail
      const tick = (_time: number, deltaTime: number) => {
        if (!hasMoved) return;

        const dt = Math.min(deltaTime / 1000, 0.05);

        if (isAirborne) {
          bounceVy += GRAVITY * dt;
          bounceY += bounceVy * dt;

          if (bounceY >= 0) {
            // Ball hit the floor at floorPos.y
            bounceY = 0;
            const impactSpeed = Math.abs(bounceVy);
            const impactRatio = Math.min(impactSpeed / Math.abs(LAUNCH_VY), 1);

            if (impactSpeed > MIN_BOUNCE_VY) {
              // Bounce back up losing energy via restitution
              bounceVy = -impactSpeed * RESTITUTION;

              // Squash proportionally to impact speed
              const squash = Math.min(impactSpeed / 1350, 0.44);
              scaleX = 1 + squash;
              scaleY = 1 - squash * 0.85;

              if (impactRatio > 0.3) {
                triggerRing(floorPos.x, floorPos.y, impactRatio * 0.65);
              }
            } else {
              // Rest cleanly on the floor
              bounceVy = 0;
              isAirborne = false;
            }
          } else {
            // Subtle velocity-based stretch while moving up or falling down
            const stretch = Math.min(Math.abs(bounceVy) / 2300, 0.28);
            const scaleLerp = 1 - Math.exp(-16 * dt);
            scaleX += (1 - stretch * 0.55 - scaleX) * scaleLerp;
            scaleY += (1 + stretch - scaleY) * scaleLerp;
          }
        } else {
          // Relax squash/stretch smoothly back to a perfect circle
          const settle = 1 - Math.exp(-18 * dt);
          scaleX += (1 - scaleX) * settle;
          scaleY += (1 - scaleY) * settle;
        }

        const ballX = floorPos.x;
        const ballY = floorPos.y + bounceY;

        ball.style.transform = `translate3d(${ballX}px, ${ballY}px, 0) translate(-50%, -50%) scale(${scaleX}, ${scaleY})`;

        // Continuous fluid water-wave animation for wave-mode label cursors ("SCROLL DOWN ↓" and "OPEN")
        let pillBobY = 0;
        let pillTilt = 0;
        if (activeLabel && activeVariant === "wave") {
          wavePhase += dt * 4.8;

          // Pill gently floats & rocks like resting on a ripple
          pillBobY = Math.sin(wavePhase * 0.85) * 2.4;
          pillTilt = Math.cos(wavePhase * 0.85) * 1.4;

          // Subtle liquid border-radius curve breathing (only needed when pill has a background)
          if (!activeNoBg) {
            const rA = 20 + Math.sin(wavePhase * 1.1) * 5;
            const rB = 20 - Math.sin(wavePhase * 1.1) * 5;
            const rC = 20 + Math.cos(wavePhase * 0.9) * 5;
            const rD = 20 - Math.cos(wavePhase * 0.9) * 5;
            labelPill.style.borderRadius = `${rA.toFixed(1)}px ${rB.toFixed(1)}px ${rC.toFixed(1)}px ${rD.toFixed(1)}px / ${rC.toFixed(1)}px ${rD.toFixed(1)}px ${rB.toFixed(1)}px ${rA.toFixed(1)}px`;
          }

          // Each character rides a continuous traveling sine wave curve
          for (let i = 0; i < labelChars.length; i++) {
            const p = wavePhase - i * 0.56;
            const cy = Math.sin(p) * 2.2;
            const crot = Math.cos(p) * 3.8;
            labelChars[i].style.transform = `translate3d(0, ${cy.toFixed(2)}px, 0) rotate(${crot.toFixed(2)}deg)`;
          }

          // Down arrow rides the wave tip with extra downward bob cue
          if (activeIcon === "down") {
            const iconPhase = wavePhase - labelChars.length * 0.56;
            const iy = Math.sin(iconPhase) * 3.2 + 0.8;
            const irot = Math.cos(iconPhase) * 5;
            labelIcon.style.transform = `translate3d(0, ${iy.toFixed(2)}px, 0) rotate(${irot.toFixed(2)}deg)`;
          }

          // Traveling liquid wave curve inside the bottom edge of the pill
          labelWavePath.setAttribute("d", createWaveRibbonPath(wavePhase * 1.25));
        }

        labelPill.style.transform = `translate3d(${floorPos.x}px, ${(floorPos.y + pillBobY).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${pillTilt.toFixed(2)}deg)`;

        // Subtle floor shadow directly beneath the bouncing ball to ground the jump height
        const heightRatio = Math.min(Math.abs(bounceY) / 72, 1);
        const shadowScale = 1 - heightRatio * 0.52;
        const shadowOpacity =
          isAirborne && !activeLabel ? 0.3 * (1 - heightRatio * 0.68) : 0;
        shadow.style.transform = `translate3d(${floorPos.x}px, ${floorPos.y + size * 0.42}px, 0) translate(-50%, -50%) scale(${shadowScale}, ${shadowScale * 0.45})`;
        shadow.style.opacity = shadowOpacity.toFixed(3);

        // Trail smoothly arcs behind the bouncing ball (hides cleanly in label mode)
        const followFactor = 1 - Math.exp(-26 * dt);
        let prevX = ballX;
        let prevY = ballY;

        for (let i = 0; i < dots.length; i++) {
          const pt = trailPoints[i];
          pt.x += (prevX - pt.x) * followFactor;
          pt.y += (prevY - pt.y) * followFactor;

          const dist = Math.hypot(prevX - pt.x, prevY - pt.y);
          const progress = (i + 1) / dots.length;
          const speedScale = Math.min(dist / 3, 1);
          const dotScale = (1 - progress * 0.72) * (0.25 + speedScale * 0.75);
          const dotOpacity = activeLabel
            ? 0
            : (1 - progress) * 0.58 * speedScale;

          const dot = dots[i];
          dot.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%) scale(${dotScale})`;
          dot.style.opacity = dotOpacity.toFixed(3);

          prevX = pt.x;
          prevY = pt.y;
        }
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      document.addEventListener("pointerleave", handlePointerLeave);
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("cursor-scroll-update", handleScroll);
      window.addEventListener(ROUTE_RESET_EVENT, handleRouteReset);
      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("cursor-scroll-update", handleScroll);
        window.removeEventListener(ROUTE_RESET_EVENT, handleRouteReset);
        gsap.ticker.remove(tick);
      };
    },
    { scope: rootRef, dependencies: [defaultColor, size, trailLength] }
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-9999 overflow-hidden opacity-0 transition-opacity duration-200"
    >
      <Suspense fallback={null}>
        <CursorRouteWatcher />
      </Suspense>
      {/* Ground shadow beneath the bouncing ball */}
      <span
        ref={shadowRef}
        style={{ width: size * 0.9, height: size * 0.9 }}
        className="absolute top-0 left-0 rounded-full bg-ink opacity-0 will-change-transform"
      />

      {/* Trail pool */}
      {Array.from({ length: trailLength }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          style={{ width: size, height: size }}
          className="cursor-ball-color absolute top-0 left-0 rounded-full opacity-0 will-change-transform"
        />
      ))}

      {/* Impact ripple ring on the floor */}
      <span
        ref={ringRef}
        style={{ width: size, height: size }}
        className="cursor-ring-color absolute top-0 left-0 rounded-full border-2 will-change-transform"
      />

      {/* Main lead ball */}
      <span
        ref={ballRef}
        style={{ width: size, height: size, transformOrigin: "50% 100%" }}
        className="cursor-ball-color absolute top-0 left-0 rounded-full will-change-transform"
      />

      {/* Contextual pill cursor ("SCROLL DOWN ↓" in projects, "OPEN" on cards) with fluid water wave */}
      <span
        ref={labelPillRef}
        style={{ color: "var(--active-cursor-text-color)" }}
        className="cursor-ball-color absolute top-0 left-0 inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-full px-4 py-1.5 font-social text-[10px] leading-none uppercase tracking-[0.16em] whitespace-nowrap opacity-0 shadow-md will-change-transform"
      >
        <span ref={labelTextRef} className="relative z-10 inline-flex items-center" />
        <svg
          ref={labelIconRef}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          style={{ display: "none" }}
          className="relative z-10 h-3.5 w-3.5 shrink-0 will-change-transform"
        >
          <path
            d="M8 2.5v10m0 0l-3.75-3.75M8 12.5l3.75-3.75"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg
          ref={labelWaveSvgRef}
          viewBox="0 0 120 18"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2.5 w-full transition-opacity duration-200"
        >
          <path
            ref={labelWavePathRef}
            d="M 0 10 Q 30 7 60 10 T 120 10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </div>
  );
}
