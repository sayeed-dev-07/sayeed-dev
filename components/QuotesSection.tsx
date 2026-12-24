"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { playQuoteReveal, playStickerSlap } from "@/lib/ui-sounds";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface StickerConfig {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Tailwind positioning & responsive sizing classes (md+ only) */
  positionClass: string;
  /** Subtle drop shadow for cutout paper depth */
  shadowClass: string;
  /** Final resting rotation in degrees */
  rotate: number;
  /** Entrance animation offset */
  from: gsap.TweenVars;
  ease: string;
  duration: number;
  delay: number;
  /** Vertical parallax travel (px) scrubbed on scroll */
  parallaxY: number;
  sound: "paper" | "soft" | "pop" | "sparkle";
  /** "section" anchors to viewport edges; "quote" hugs the centered quote block */
  anchor: "section" | "quote";
}

const STICKERS: StickerConfig[] = [
  {
    id: "cloud-left",
    src: "/stickers/cloud2.webp",
    alt: "Vintage engraved cloud cutout",
    width: 1336,
    height: 736,
    positionClass: "top-[5%] left-0 w-[clamp(140px,19vw,285px)]",
    shadowClass: "drop-shadow-[0_12px_20px_rgba(28,27,26,0.08)]",
    rotate: -1,
    from: { x: -72, rotation: -7, scale: 0.92 },
    ease: "power3.out",
    duration: 0.85,
    delay: 0.12,
    parallaxY: -26,
    sound: "soft",
    anchor: "section",
  },
  {
    id: "cloud-right",
    src: "/stickers/cloud1.webp",
    alt: "Painted blue sky cloud sticker",
    width: 1376,
    height: 732,
    positionClass: "top-[6%] right-[2%] lg:right-[4%] w-[clamp(145px,19.5vw,295px)]",
    shadowClass: "drop-shadow-[0_14px_24px_rgba(28,27,26,0.12)]",
    rotate: -3,
    from: { x: 64, y: -28, rotation: 6, scale: 0.86 },
    ease: "power3.out",
    duration: 0.88,
    delay: 0.22,
    parallaxY: -32,
    sound: "soft",
    anchor: "section",
  },
  {
    id: "flowers-left",
    src: "/stickers/flowers2.webp",
    alt: "Wildflower ridge collage",
    width: 1303,
    height: 768,
    positionClass: "bottom-0 left-0 w-[clamp(185px,26vw,410px)]",
    shadowClass: "drop-shadow-[0_6px_18px_rgba(28,27,26,0.1)]",
    rotate: 0,
    from: { y: 82, x: -34, scale: 0.94 },
    ease: "expo.out",
    duration: 0.9,
    delay: 0.34,
    parallaxY: 0,
    sound: "paper",
    anchor: "section",
  },
  {
    id: "arrows",
    src: "/stickers/arrows.webp",
    alt: "Hand-drawn tape arrows pointing toward the quote",
    width: 831,
    height: 1175,
    positionClass: "top-[28%] -left-[19%] lg:-left-[23%] w-[clamp(56px,6.8vw,106px)]",
    shadowClass: "drop-shadow-[0_8px_16px_rgba(28,27,26,0.12)]",
    rotate: -4,
    from: { x: -42, scale: 1.24, rotation: -15 },
    ease: "back.out(1.7)",
    duration: 0.56,
    delay: 0.48,
    parallaxY: 18,
    sound: "paper",
    anchor: "quote",
  },
  {
    id: "exclamation",
    src: "/stickers/!.webp",
    alt: "Halftone comic exclamation sticker",
    width: 896,
    height: 1120,
    positionClass: "-top-[1%] -right-[14%] lg:-right-[18%] w-[clamp(54px,6.4vw,98px)]",
    shadowClass: "drop-shadow-[0_10px_18px_rgba(28,27,26,0.13)]",
    rotate: 10,
    from: { y: -24, scale: 1.44, rotation: 24 },
    ease: "back.out(2.0)",
    duration: 0.52,
    delay: 0.6,
    parallaxY: -18,
    sound: "pop",
    anchor: "quote",
  },
  {
    id: "star",
    src: "/stickers/star.webp",
    alt: "Collage paper star sticker",
    width: 1024,
    height: 1024,
    positionClass: "bottom-[13%] -right-[16%] lg:-right-[21%] w-[clamp(62px,7.4vw,114px)]",
    shadowClass: "drop-shadow-[0_10px_18px_rgba(28,27,26,0.13)]",
    rotate: -10,
    from: { scale: 1.38, rotation: -42 },
    ease: "back.out(1.85)",
    duration: 0.58,
    delay: 0.72,
    parallaxY: 22,
    sound: "sparkle",
    anchor: "quote",
  },
];

export default function QuotesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);
  const authorRef = useRef<HTMLDivElement>(null);
  const parallaxRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const stickerRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useGSAP(
    () => {
      const section = sectionRef.current;
      const quote = quoteRef.current;
      const author = authorRef.current;
      if (!section || !quote || !author) return;

      const soundCancels: (() => void)[] = [];
      const mm = gsap.matchMedia();

      mm.add(
        {
          isReduced: "(prefers-reduced-motion: reduce)",
          isDesktop:
            "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
          isMobile:
            "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        },
        (context) => {
          const { isReduced, isDesktop } = context.conditions ?? {};
          const stickers = STICKERS.map((s) => stickerRefs.current[s.id]).filter(
            (el): el is HTMLDivElement => el !== null
          );

          if (isReduced) {
            gsap.set([quote, author, ...stickers], {
              opacity: 1,
              clipPath: "inset(0% 0% 0% 0%)",
              x: 0,
              y: 0,
              scale: 1,
            });
            STICKERS.forEach((cfg) => {
              const el = stickerRefs.current[cfg.id];
              if (el) gsap.set(el, { rotation: cfg.rotate });
            });
            return;
          }

          // Initial concealed states
          gsap.set(quote, {
            opacity: 0,
            y: 18,
            clipPath: "inset(0% 0% 100% 0%)",
          });
          gsap.set(author, {
            opacity: 0,
            y: 10,
            clipPath: "inset(0% 100% 0% 0%)",
          });
          if (isDesktop) {
            STICKERS.forEach((cfg) => {
              const el = stickerRefs.current[cfg.id];
              if (!el) return;
              gsap.set(el, { opacity: 0, ...cfg.from });
            });
          }

          // Scroll-triggered entrance timeline (plays once)
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 78%",
              once: true,
              invalidateOnRefresh: true,
            },
          });

          tl.call(
            () => {
              soundCancels.push(playQuoteReveal());
            },
            undefined,
            0
          )
            .to(
              quote,
              {
                opacity: 1,
                y: 0,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.95,
                ease: "power3.out",
              },
              0
            )
            .to(
              author,
              {
                opacity: 1,
                y: 0,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.72,
                ease: "power3.out",
              },
              0.38
            );

          if (isDesktop) {
            STICKERS.forEach((cfg, idx) => {
              const el = stickerRefs.current[cfg.id];
              if (!el) return;

              tl.call(
                () => {
                  playStickerSlap(cfg.sound, idx);
                },
                undefined,
                cfg.delay
              ).to(
                el,
                {
                  opacity: 1,
                  x: 0,
                  y: 0,
                  scale: 1,
                  rotation: cfg.rotate,
                  duration: cfg.duration,
                  ease: cfg.ease,
                },
                cfg.delay
              );

              // Subtle vertical parallax on floating stickers (separate wrapper prevents conflict)
              const parallaxEl = parallaxRefs.current[cfg.id];
              if (parallaxEl && cfg.parallaxY !== 0) {
                gsap.fromTo(
                  parallaxEl,
                  { y: -cfg.parallaxY * 0.5 },
                  {
                    y: cfg.parallaxY * 0.5,
                    ease: "none",
                    scrollTrigger: {
                      trigger: section,
                      start: "top bottom",
                      end: "bottom top",
                      scrub: 1.1,
                      invalidateOnRefresh: true,
                    },
                  }
                );
              }
            });
          }
        }
      );

      // Ensure trigger positions stay synced after fonts/images settle inside ScrollSmoother
      const refreshId = requestAnimationFrame(() => ScrollTrigger.refresh());
      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad, { once: true });

      return () => {
        cancelAnimationFrame(refreshId);
        window.removeEventListener("load", onLoad);
        soundCancels.forEach((cancel) => cancel());
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const renderSticker = (sticker: StickerConfig) => (
    <div
      key={sticker.id}
      ref={(el) => {
        parallaxRefs.current[sticker.id] = el;
      }}
      className={`pointer-events-none absolute z-10 hidden will-change-transform md:block ${sticker.positionClass}`}
    >
      <div
        ref={(el) => {
          stickerRefs.current[sticker.id] = el;
        }}
        style={{ opacity: 0 }}
        className="will-change-transform"
      >
        <Image
          src={sticker.src}
          alt={sticker.alt}
          width={sticker.width}
          height={sticker.height}
          sizes="(max-width: 1024px) 22vw, 360px"
          className={`h-auto w-full select-none object-contain ${sticker.shadowClass}`}
        />
      </div>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="quote"
      data-cursor-color="cinnabar"
      aria-label="Featured quote"
      className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-spring px-6 py-28 text-cinnabar md:px-12 md:py-32"
    >
      {/* Edge-anchored collage stickers (md+ only) */}
      <div aria-hidden="true" className="contents">
        {STICKERS.filter((s) => s.anchor === "section").map(renderSticker)}
      </div>

      {/* Centered cinnabar quote & author SVGs with tightly hugging accent stickers (md+ only) */}
      <figure className="relative z-20 mx-auto flex w-full max-w-[330px] flex-col items-center gap-6 sm:max-w-[390px] md:max-w-[390px] lg:max-w-[460px] xl:max-w-[500px]">
        <div aria-hidden="true" className="contents">
          {STICKERS.filter((s) => s.anchor === "quote").map(renderSticker)}
        </div>

        <div
          ref={quoteRef}
          role="img"
          aria-label="Featured handwritten quote"
          style={{
            opacity: 0,
            WebkitMaskImage: 'url("/logo/quotes.svg")',
            maskImage: 'url("/logo/quotes.svg")',
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
          className="aspect-[412.72/391.58] w-full bg-cinnabar will-change-[clip-path,transform,opacity]"
        />

        <figcaption
          ref={authorRef}
          role="img"
          aria-label="Quote author"
          style={{
            opacity: 0,
            WebkitMaskImage: 'url("/logo/author.svg")',
            maskImage: 'url("/logo/author.svg")',
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
          className="aspect-[231.35/30.74] w-[58%] bg-cinnabar will-change-[clip-path,transform,opacity] md:w-[54%]"
        />
      </figure>
    </section>
  );
}
