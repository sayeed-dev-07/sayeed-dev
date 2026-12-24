"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, useGSAP);

gsap.config({
  force3D: true
})

interface SmoothScrollProps {
  children: React.ReactNode;
  /** Scroll smoothing duration in seconds (default 1.2) */
  smooth?: number;
  /** Enable data-speed and data-lag parallax attributes (default true) */
  effects?: boolean;
}

const SCROLL_SYNC_EVENT = "cursor-scroll-update";

/**
 * Isolated route watcher kept inside <Suspense fallback={null}> so it works
 * cleanly with cacheComponents on dynamic routes without blocking children.
 */
function RouteScrollSync() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const smoother = ScrollSmoother.get();
    if (smoother) {
      smoother.scrollTo(0, false);
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}

export default function SmoothScroll({
  children,
  smooth = 1.2,
  effects = true,
}: SmoothScrollProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const wrapper = wrapperRef.current;
      const content = contentRef.current;
      if (!wrapper || !content) return;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();
      let refreshId: number | null = null;

      mm.add(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const smoother = ScrollSmoother.create({
            wrapper,
            content,
            smooth,
            effects,
            smoothTouch: 0,
            onUpdate: () => {
              window.dispatchEvent(new Event(SCROLL_SYNC_EVENT));
            },
          });

          // Child ScrollTriggers mount before parent SmoothScroll, so refresh once smoother attaches
          refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());

          return () => {
            if (refreshId !== null) {
              cancelAnimationFrame(refreshId);
              refreshId = null;
            }
            smoother.kill();
            refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
          };
        }
      );

      return () => {
        if (refreshId !== null) cancelAnimationFrame(refreshId);
        mm.revert();
      };
    },
    { scope: wrapperRef, dependencies: [smooth, effects] }
  );

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef}>
        <Suspense fallback={null}>
          <RouteScrollSync />
        </Suspense>
        {children}
      </div>
    </div>
  );
}
