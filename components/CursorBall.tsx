"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

interface CursorBallProps {
  /** Diameter of the main cursor ball in px */
  size?: number;
  /** Number of trailing dots following the ball */
  trailLength?: number;
  /** Fallback color when no section sets a cursor color (theme name or CSS color) */
  defaultColor?: string;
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

function normalizeColor(value: string): string {
  const trimmed = value.trim();
  if (THEME_COLOR_NAMES.has(trimmed)) {
    return `var(--${trimmed})`;
  }
  return trimmed;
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

export default function CursorBall({
  size = 18,
  trailLength = 10,
  defaultColor = "ink",
}: CursorBallProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const ball = ballRef.current;
      const shadow = shadowRef.current;
      const ring = ringRef.current;
      if (!root || !ball || !shadow || !ring) return;

      const isFinePointer = window.matchMedia("(pointer: fine)").matches;
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (!isFinePointer || prefersReducedMotion) return;

      const fallbackColor = normalizeColor(defaultColor);
      let activeColor = fallbackColor;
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

      const updateSectionColor = (el: Element | null) => {
        if (el === lastHoveredEl) return;
        lastHoveredEl = el;
        const nextColor = resolveCursorColor(el, fallbackColor);
        if (nextColor !== activeColor) {
          activeColor = nextColor;
          root.style.setProperty("--active-cursor-color", nextColor);
        }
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
        const elUnderPointer = document.elementFromPoint(pointerX, pointerY);
        updateSectionColor(elUnderPointer);
      };

      // Single frame-rate independent ticker for physics, shadow, ball, and trail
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

        // Subtle floor shadow directly beneath the ball to ground the jump height
        const heightRatio = Math.min(Math.abs(bounceY) / 72, 1);
        const shadowScale = 1 - heightRatio * 0.52;
        const shadowOpacity = isAirborne ? 0.3 * (1 - heightRatio * 0.68) : 0;
        shadow.style.transform = `translate3d(${floorPos.x}px, ${floorPos.y + size * 0.42}px, 0) translate(-50%, -50%) scale(${shadowScale}, ${shadowScale * 0.45})`;
        shadow.style.opacity = shadowOpacity.toFixed(3);

        // Trail smoothly arcs behind the bouncing ball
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
          const dotOpacity = (1 - progress) * 0.58 * speedScale;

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
      gsap.ticker.add(tick);

      return () => {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerdown", handlePointerDown);
        document.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("cursor-scroll-update", handleScroll);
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
    </div>
  );
}
