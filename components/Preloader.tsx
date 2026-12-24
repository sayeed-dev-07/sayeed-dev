"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { unlockUiAudio } from "@/lib/ui-sounds";

type PreloaderSlide =
  | { type: "text"; text: string; fontSize: string }
  | { type: "image"; src: string; alt: string };

// Per-word min(vw, dvh) keeps Impact display text massive while auto-fitting both width and height
const SLIDES: PreloaderSlide[] = [
  { type: "text", text: "WANDERER", fontSize: "min(22vw, 80dvh)" },
  { type: "image", src: "/images/img4.webp", alt: "Wanderer frame" },
  { type: "text", text: "THINKER", fontSize: "min(27vw, 80dvh)" },
  { type: "image", src: "/images/img2.webp", alt: "Thinker frame" },
  { type: "text", text: "DEVELOPER", fontSize: "min(22vw, 80dvh)" },
  { type: "image", src: "/images/img1.webp", alt: "Alone frame" },
];

// Two full cycles (12 cuts) accelerating while the top & bottom curtains close
const FAST_INTERVALS = [
  0.2, 0.175, 0.155, 0.135, 0.12, 0.105,
  0.095, 0.085, 0.076, 0.07, 0.064, 0.058,
];

function createNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const sampleCount = Math.floor(ctx.sampleRate * 0.09);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    // Exponentially decaying white noise for a crisp mechanical transient
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.18));
  }
  return buffer;
}

// Tileable monochrome 35mm film grain texture encoded as an inline SVG data URI
const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

interface PreloaderProps {
  onComplete?: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [isMounted, setIsMounted] = useState(true);
  const [needsGesture, setNeedsGesture] = useState(false);
  const [started, setStarted] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const noiseRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufRef = useRef<AudioBuffer | null>(null);
  const loadedCountRef = useRef(0);
  const imagesReadyResolveRef = useRef<(() => void) | null>(null);
  const hasStartedRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const prevOverflowRef = useRef<string>("");
  const scrollRestoredRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const ensureAudio = useCallback(() => {
    try {
      let ctx = audioCtxRef.current;
      // Guard against closed state during React Strict Mode remounts
      if (!ctx || ctx.state === "closed") {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtor) return null;
        ctx = new AudioCtor();
        audioCtxRef.current = ctx;
        noiseBufRef.current = createNoiseBuffer(ctx);
      }
      return ctx;
    } catch {
      return null;
    }
  }, []);

  const closeAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state !== "closed") {
      ctx.close().catch(() => { });
    }
    audioCtxRef.current = null;
    noiseBufRef.current = null;
  }, []);

  const restoreScroll = useCallback(() => {
    if (scrollRestoredRef.current) return;
    scrollRestoredRef.current = true;
    document.documentElement.style.overflow = prevOverflowRef.current;
    ScrollSmoother.get()?.paused(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const playClack = (pitchScale = 1, gainScale = 0.78) => {
    const ctx = audioCtxRef.current;
    const noiseBuf = noiseBufRef.current;
    if (!ctx || !noiseBuf || ctx.state !== "running") return;

    try {
      const now = ctx.currentTime;

      // Crisp mechanical transient via bandpass-filtered noise
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1650 * pitchScale, now);
      filter.Q.setValueAtTime(2.6, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.28 * gainScale, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.05);

      // Woody body click giving the clack warmth and weight
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(92 * pitchScale, now + 0.032);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.22 * gainScale, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.042);
    } catch {
      // Ignore audio errors cleanly
    }
  };

  const playShutterSeal = () => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== "running") return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // Ignore audio errors cleanly
    }
  };

  const playCurtainOpen = () => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== "running") return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.28);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch {
      // Ignore audio errors cleanly
    }
  };

  const handleImageReady = () => {
    loadedCountRef.current += 1;
    if (loadedCountRef.current >= 3) {
      imagesReadyResolveRef.current?.();
      imagesReadyResolveRef.current = null;
    }
  };

  // Real user gesture unlocks AudioContext synchronously (required by Safari/iOS) and launches the sequence
  const handleStart = useCallback(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    unlockUiAudio();
    const ctx = ensureAudio();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => { });
    }

    setNeedsGesture(false);
    setStarted(true);
  }, [ensureAudio]);

  // 1. Lock scroll immediately on mount (covers both the Enter gate and the preloader) & clean up audio on unmount
  useEffect(() => {
    scrollRestoredRef.current = false;
    prevOverflowRef.current = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    ScrollSmoother.get()?.paused(true);

    return () => {
      restoreScroll();
      closeAudio();
    };
  }, [restoreScroll, closeAudio]);

  // 2. Probe autoplay permission on mount; auto-start if allowed, otherwise show the minimal Enter gate
  useEffect(() => {
    if (hasStartedRef.current) return;

    // Skip the Enter gate when reduced motion is preferred
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hasStartedRef.current = true;
      queueMicrotask(() => setStarted(true));
      return;
    }

    const ctx = ensureAudio();
    if (!ctx || ctx.state === "running") {
      unlockUiAudio();
      hasStartedRef.current = true;
      queueMicrotask(() => setStarted(true));
      return;
    }

    let settled = false;

    // Browsers often leave ctx.resume() pending indefinitely when autoplay is blocked,
    // so race it against a short timeout to display the Enter gate promptly.
    const probeTimer = window.setTimeout(() => {
      if (!settled && ctx.state !== "running") {
        settled = true;
        setNeedsGesture(true);
      }
    }, 120);

    ctx
      .resume()
      .then(() => {
        if (settled) return;
        settled = true;
        window.clearTimeout(probeTimer);
        if (ctx.state === "running") {
          unlockUiAudio();
          hasStartedRef.current = true;
          setStarted(true);
        } else {
          setNeedsGesture(true);
        }
      })
      .catch(() => {
        if (settled) return;
        settled = true;
        window.clearTimeout(probeTimer);
        setNeedsGesture(true);
      });

    return () => {
      settled = true;
      window.clearTimeout(probeTimer);
    };
  }, [ensureAudio]);

  // 3. Allow Enter / Space to dismiss the Enter gate with sound unlocked
  useEffect(() => {
    if (!needsGesture || started) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleStart();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [needsGesture, started, handleStart]);

  // 4. Run the GSAP preloader timeline once started
  useEffect(() => {
    if (!started) return;

    let cancelled = false;
    let mainTl: gsap.core.Timeline | null = null;
    let grainTimer: number | null = null;
    const mm = gsap.matchMedia();

    const notifyComplete = () => {
      if (hasCompletedRef.current) return;
      hasCompletedRef.current = true;
      onCompleteRef.current?.();
    };

    const finish = () => {
      if (cancelled) return;
      restoreScroll();
      closeAudio();
      window.dispatchEvent(new Event("cursor-scroll-update"));
      setIsMounted(false);
      notifyComplete();
    };

    const showSlide = (idx: number) => {
      slideRefs.current.forEach((el, i) => {
        if (!el) return;
        if (i === idx) {
          el.style.opacity = "1";
          el.style.visibility = "visible";
        } else {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
        }
      });
    };

    mm.add(
      {
        isReduced: "(prefers-reduced-motion: reduce)",
        isNormal: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        const { isReduced } = context.conditions ?? {};
        if (isReduced) {
          const root = rootRef.current;
          if (!root) {
            finish();
            return;
          }
          gsap.to(root, {
            autoAlpha: 0,
            duration: 0.35,
            ease: "power2.out",
            onComplete: finish,
          });
          return;
        }

        // Wait for images to decode (safety timeout so slow connections never stall)
        const waitForImages = new Promise<void>((resolve) => {
          if (loadedCountRef.current >= 3) {
            resolve();
            return;
          }
          const timeoutId = window.setTimeout(resolve, 1400);
          imagesReadyResolveRef.current = () => {
            window.clearTimeout(timeoutId);
            resolve();
          };
        });

        waitForImages.then(() => {
          if (cancelled) return;

          const topCurtain = topCurtainRef.current;
          const bottomCurtain = bottomCurtainRef.current;
          const backdrop = backdropRef.current;
          const stage = stageRef.current;
          if (!topCurtain || !bottomCurtain || !backdrop || !stage) {
            finish();
            return;
          }

          gsap.set([topCurtain, bottomCurtain], { scaleY: 0 });

          const tl = gsap.timeline({ onComplete: finish });
          mainTl = tl;

          const noise = noiseRef.current;
          const jitterNoise = () => {
            if (!noise) return;
            const tx = Math.round((Math.random() - 0.5) * 14);
            const ty = Math.round((Math.random() - 0.5) * 14);
            noise.style.transform = `translate3d(${tx}%, ${ty}%, 0)`;
          };

          // Subtle stepped 35mm grain flicker while slides are visible
          grainTimer = window.setInterval(jitterNoise, 95);

          // Phase 1: Deliberate showcase — give breathing time to the first 3 texts & 3 images
          let cursorTime = 0.1;
          const slowStep = 0.68;

          SLIDES.forEach((_, idx) => {
            tl.call(
              () => {
                showSlide(idx);
                playClack(0.95 + idx * 0.03, 0.8);
              },
              undefined,
              cursorTime
            );
            cursorTime += slowStep;
          });

          // Phase 2: Fast-forward 2 full cycles while black curtains close in from top & bottom
          const fastStart = cursorTime;
          const fastTotal = FAST_INTERVALS.reduce((sum, v) => sum + v, 0);

          tl.to(
            [topCurtain, bottomCurtain],
            {
              scaleY: 1,
              duration: fastTotal + 0.18,
              ease: "power2.inOut",
            },
            fastStart
          );

          let reelTime = fastStart;
          FAST_INTERVALS.forEach((interval, stepIdx) => {
            const slideIdx = stepIdx % SLIDES.length;
            const speedFactor = stepIdx / (FAST_INTERVALS.length - 1);
            tl.call(
              () => {
                showSlide(slideIdx);
                playClack(1.02 + speedFactor * 0.48, 0.72 + speedFactor * 0.34);
              },
              undefined,
              reelTime
            );
            reelTime += interval;
          });

          // Seal moment: curtains meet at center, hide stage, grain & backdrop so hero waits underneath
          const sealTime = fastStart + fastTotal + 0.18;
          tl.call(
            () => {
              if (grainTimer !== null) {
                window.clearInterval(grainTimer);
                grainTimer = null;
              }
              playShutterSeal();
              stage.style.opacity = "0";
              if (noise) noise.style.opacity = "0";
              backdrop.style.opacity = "0";
            },
            undefined,
            sealTime
          );

          // Phase 3: Dramatic beat pause, then open the black curtains to reveal the hero
          const openTime = sealTime + 0.22;
          tl.call(
            () => {
              playCurtainOpen();
            },
            undefined,
            openTime
          ).to(
            [topCurtain, bottomCurtain],
            {
              scaleY: 0,
              duration: 0.82,
              ease: "expo.inOut",
            },
            openTime
          );

          tl.eventCallback("onInterrupt", () => {
            if (grainTimer !== null) {
              window.clearInterval(grainTimer);
              grainTimer = null;
            }
          });
        });
      }
    );

    return () => {
      cancelled = true;
      imagesReadyResolveRef.current = null;
      if (grainTimer !== null) {
        window.clearInterval(grainTimer);
        grainTimer = null;
      }
      mainTl?.kill();
      mm.revert();
    };
  }, [started, restoreScroll, closeAudio]);

  if (!isMounted) return null;

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading site"
      data-cursor-color="cinnabar"
      className="fixed inset-0 z-9000 select-none overflow-hidden"
    >
      {/* Pitch-black backdrop shown behind text slides; hidden before curtains part to reveal hero */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        className="absolute inset-0 bg-black"
      />

      {/* Enter gate matching the site's warm spring/cinnabar editorial aesthetic */}
      {needsGesture && !started && (
        <button
          type="button"
          onClick={handleStart}
          aria-label="Enter site"
          data-cursor-color="cinnabar"
          className="group absolute inset-0 z-28 flex cursor-pointer flex-col items-center justify-between bg-spring px-6 py-8 text-cinnabar focus-visible:outline-2 focus-visible:-outline-offset-8 focus-visible:outline-cinnabar md:px-12 md:py-10"
        >
          <span
            aria-hidden="true"
            className="block h-9 aspect-[122.13/43.45] bg-cinnabar md:h-10"
            style={{
              WebkitMaskImage: 'url("/logo/logo.svg")',
              maskImage: 'url("/logo/logo.svg")',
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskPosition: "center",
              maskPosition: "center",
            }}
          />

          <div className="flex flex-col items-center gap-4 text-center md:gap-5">
            <span className="block font-impact text-[clamp(4.25rem,16vw,10.5rem)] leading-[0.86] uppercase tracking-tight text-cinnabar transition-transform duration-300 ease-out group-hover:scale-[1.03]">
              Enter
            </span>
            <span className="font-social text-[10px] uppercase tracking-[0.22em] text-ink/55 transition-colors duration-200 group-hover:text-cinnabar md:text-[11px]">
              Click anywhere or press Enter
            </span>
          </div>

          <span
            aria-hidden="true"
            className="font-social text-[10px] uppercase tracking-[0.22em] text-ink/35"
          >
            sayeed
          </span>
        </button>
      )}

      {/* Full-page stage cycling full-bleed images and viewport-fitted cinnabar Impact text */}
      <div ref={stageRef} className="relative h-full w-full overflow-hidden">
        {SLIDES.map((slide, idx) => (
          <div
            key={slide.type === "text" ? slide.text : slide.src}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            style={{ opacity: 0, visibility: "hidden" }}
            className="absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            {slide.type === "text" ? (
              <span
                style={{ fontSize: slide.fontSize }}
                className="block whitespace-nowrap px-3 text-center font-impact leading-[0.84] uppercase tracking-[-0.02em] text-cinnabar"
              >
                {slide.text}
              </span>
            ) : (
              <div className="relative h-full w-full overflow-hidden bg-black">
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  preload
                  loading="eager"
                  decoding="sync"
                  sizes="100vw"
                  onLoad={handleImageReady}
                  onError={handleImageReady}
                  className="object-cover"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Animated 35mm film grain layered over the Enter gate, cinnabar text, and full-bleed photos */}
      <div
        ref={noiseRef}
        aria-hidden="true"
        style={{
          backgroundImage: GRAIN_DATA_URI,
          backgroundRepeat: "repeat",
          backgroundSize: "180px 180px",
          filter: "contrast(135%) brightness(108%)",
        }}
        className="pointer-events-none absolute -inset-[15%] z-25 opacity-[0.15] will-change-transform"
      />

      {/* Top & bottom pitch-black curtains closing during fast-forward, then opening to reveal hero */}
      <div
        ref={topCurtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-1/2 origin-top scale-y-0 bg-black will-change-transform"
      />
      <div
        ref={bottomCurtainRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1/2 origin-bottom scale-y-0 bg-black will-change-transform"
      />
    </div>
  );
}