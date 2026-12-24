import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { playCloudTravel, unlockUiAudio } from "@/lib/ui-sounds";

gsap.registerPlugin(ScrollSmoother, ScrollToPlugin);

let activeScrollTween: gsap.core.Tween | null = null;
let cancelActiveSound: (() => void) | null = null;

function resolveTargetY(href: string): number {
  if (href === "#spring" || href === "#top") return 0;
  const el = document.querySelector<HTMLElement>(href);
  if (!el) return window.scrollY;
  const rect = el.getBoundingClientRect();
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  return Math.max(0, Math.min(maxScroll, rect.top + window.scrollY));
}

/**
 * Smoothly scrolls to a hash section with an eased, paced duration (never snappy on phones)
 * and plays a matching directional scroll sound.
 */
export function smoothScrollWithSound(href: string) {
  if (typeof window === "undefined") return;

  unlockUiAudio();

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const smoother = ScrollSmoother.get();
  const currentY = smoother ? smoother.scrollTop() : window.scrollY;
  const targetY = resolveTargetY(href);
  const distance = Math.abs(targetY - currentY);

  // Stop any previous programmatic scroll & sound
  activeScrollTween?.kill();
  activeScrollTween = null;
  cancelActiveSound?.();
  cancelActiveSound = null;

  const direction =
    distance < 24 ? "hop" : targetY < currentY ? "up" : "down";
  cancelActiveSound = playCloudTravel(direction);

  if (prefersReduced || distance < 4) {
    if (smoother) {
      smoother.scrollTo(targetY, false);
    } else {
      window.scrollTo(0, targetY);
    }
    return;
  }

  // Paced duration scaled by scroll distance so phone scrolls feel silky, never abrupt
  const isDesktopSmoother = Boolean(smoother);
  const duration = isDesktopSmoother
    ? Math.max(0.85, Math.min(1.65, 0.7 + distance / 3600))
    : Math.max(1.15, Math.min(2.1, 0.9 + distance / 2600));

  if (smoother) {
    const proxy = { y: currentY };
    activeScrollTween = gsap.to(proxy, {
      y: targetY,
      duration,
      ease: "power3.inOut",
      onUpdate: () => {
        smoother.scrollTo(proxy.y, false);
      },
      onComplete: () => {
        activeScrollTween = null;
      },
    });
    return;
  }

  // Native mobile/tablet scroll via GSAP ScrollToPlugin with autoKill if user touches screen
  activeScrollTween = gsap.to(window, {
    duration,
    ease: "power3.inOut",
    scrollTo: {
      y: targetY,
      autoKill: true,
    },
    onComplete: () => {
      activeScrollTween = null;
    },
  });
}
