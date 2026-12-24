"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { smoothScrollWithSound } from "@/lib/scroll-to";

gsap.registerPlugin(useGSAP);

const PALETTE = {
  spring: "#f3f3e9",
  ink: "#1c1b1a",
  cinnabar: "#e33529",
  cobalt: "#2b52d9",
  marigold: "#f2a900",
} as const;

interface SocialLink {
  id: string;
  label: string;
  href: string;
  hoverColor: string;
  cursorColor: string;
}

interface DirectoryLink {
  label: string;
  index: string;
  href: string;
  external?: boolean;
}

// Replace these dummy URLs with your real profile links
const SOCIAL_LINKS: SocialLink[] = [
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/your-username",
    hoverColor: PALETTE.cinnabar,
    cursorColor: "cinnabar",
  },
  {
    id: "facebook",
    label: "Facebook",
    href: "https://facebook.com/your-username",
    hoverColor: PALETTE.cobalt,
    cursorColor: "cobalt",
  },
  {
    id: "twitter",
    label: "Twitter",
    href: "https://x.com/your-username",
    hoverColor: PALETTE.marigold,
    cursorColor: "marigold",
  },
  {
    id: "mail",
    label: "Mail",
    href: "mailto:hello@example.com",
    hoverColor: PALETTE.cinnabar,
    cursorColor: "cinnabar",
  },
];

const DIRECTORY_LEFT: DirectoryLink[] = [
  { label: "Home", index: "01", href: "#spring" },
  { label: "Quote", index: "02", href: "#quote" },
  { label: "Work", index: "03", href: "#work" },
  { label: "Skills", index: "04", href: "#skills" },
];

const DIRECTORY_RIGHT: DirectoryLink[] = [
  {
    label: "Personal Blog",
    index: "05",
    href: "https://sayeed-blogs.vercel.app/",
    external: true,
  },
  {
    label: "AniSearch",
    index: "06",
    href: "https://anime-vault-nextjs-ts.vercel.app/",
    external: true,
  },
  {
    label: "Kelly Roofing",
    index: "07",
    href: "https://kelly-roofing-umber.vercel.app/",
    external: true,
  },
  {
    label: "Sellora",
    index: "08",
    href: "https://sellora-theta.vercel.app/",
    external: true,
  },
];

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const socialLinkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const socialLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const dirTopCharRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const dirBotCharRefs = useRef<(HTMLSpanElement | null)[][]>([]);
  const dirHoverTlsRef = useRef<(gsap.core.Timeline | null)[]>([]);
  const topBtnRef = useRef<HTMLButtonElement>(null);

  useGSAP(
    () => {
      // Initialize dual-layer directory characters (bottom copy parked below at +115%)
      dirTopCharRefs.current.forEach((chars) => {
        if (chars?.length) gsap.set(chars, { yPercent: 0 });
      });
      dirBotCharRefs.current.forEach((chars) => {
        if (chars?.length) gsap.set(chars, { yPercent: 115 });
      });

      // Initialize social link underlines collapsed
      socialLineRefs.current.forEach((line) => {
        if (line) gsap.set(line, { scaleX: 0, transformOrigin: "left center" });
      });

      const hoverTls = dirHoverTlsRef.current;

      return () => {
        hoverTls.forEach((tl) => tl?.kill());
      };
    },
    { scope: footerRef }
  );

  const handleSocialEnter = (
    idx: number,
    e: React.PointerEvent<HTMLAnchorElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const item = SOCIAL_LINKS[idx];
    const link = socialLinkRefs.current[idx];
    const line = socialLineRefs.current[idx];
    if (!item || !link) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(link, { color: item.hoverColor });
      if (line) gsap.set(line, { scaleX: 1, backgroundColor: item.hoverColor });
      return;
    }

    gsap.to(link, {
      color: item.hoverColor,
      y: -1,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
    if (line) {
      gsap.to(line, {
        scaleX: 1,
        backgroundColor: item.hoverColor,
        duration: 0.28,
        ease: "power3.out",
        overwrite: "auto",
      });
    }
  };

  const handleSocialLeave = (
    idx: number,
    e: React.PointerEvent<HTMLAnchorElement>
  ) => {
    if (e.pointerType !== "mouse") return;
    const link = socialLinkRefs.current[idx];
    const line = socialLineRefs.current[idx];
    if (!link) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(link, { color: PALETTE.ink });
      if (line) gsap.set(line, { scaleX: 0 });
      return;
    }

    gsap.to(link, {
      color: PALETTE.ink,
      y: 0,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
    if (line) {
      gsap.to(line, {
        scaleX: 0,
        duration: 0.24,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    }
  };

  /**
   * Dual-layer per-character hover roll (pure GSAP):
   * - Hover IN: original text exits UP; cinnabar copy rises IN from below, staggered left-to-right (0 → N-1)
   * - Hover OUT: exact reverse — cinnabar exits DOWN; original drops back IN from above, staggered right-to-left (N-1 → 0)
   */
  const animateDirHover = (idx: number, entering: boolean) => {
    const topChars = (dirTopCharRefs.current[idx] ?? []).filter(
      (el): el is HTMLSpanElement => el !== null
    );
    const botChars = (dirBotCharRefs.current[idx] ?? []).filter(
      (el): el is HTMLSpanElement => el !== null
    );
    if (!topChars.length || !botChars.length) return;

    dirHoverTlsRef.current[idx]?.kill();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(topChars, { yPercent: entering ? -115 : 0 });
      gsap.set(botChars, { yPercent: entering ? 0 : 115 });
      return;
    }

    const duration = entering ? 0.34 : 0.3;
    const step = 0.024;
    const ease = "power3.inOut";
    const targetTop = entering ? -115 : 0;
    const targetBot = entering ? 0 : 115;
    const lastIdx = topChars.length - 1;

    const tl = gsap.timeline();
    dirHoverTlsRef.current[idx] = tl;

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

      const orderIdx = entering ? i : lastIdx - i;
      const delay = orderIdx * step * remaining;
      const charDur = Math.max(0.08, duration * remaining);

      tl.to(
        topEl,
        { yPercent: targetTop, duration: charDur, ease, force3D: true },
        delay
      );
      tl.to(
        botEl,
        { yPercent: targetBot, duration: charDur, ease, force3D: true },
        delay
      );
    });
  };

  const handleTopBtnEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !topBtnRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(topBtnRef.current, {
      y: -2,
      color: PALETTE.ink,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const handleTopBtnLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !topBtnRef.current) return;
    gsap.to(topBtnRef.current, {
      y: 0,
      color: PALETTE.cinnabar,
      duration: 0.22,
      ease: "power2.out",
      overwrite: "auto",
      force3D: true,
    });
  };

  const renderDirectoryLink = (item: DirectoryLink, globalIdx: number) => {
    const chars = Array.from(item.label);

    return (
      <li key={item.href}>
        <a
          href={item.href}
          aria-label={item.label}
          target={item.external ? "_blank" : undefined}
          rel={item.external ? "noopener noreferrer" : undefined}
          data-custom-sound={!item.external ? true : undefined}
          onClick={(e) => {
            if (item.external) return;
            e.preventDefault();
            smoothScrollWithSound(item.href);
          }}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            animateDirHover(globalIdx, true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            animateDirHover(globalIdx, false);
          }}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) {
              animateDirHover(globalIdx, true);
            }
          }}
          onBlur={(e) => {
            if (e.currentTarget.matches(":focus-visible")) {
              animateDirHover(globalIdx, false);
            }
          }}
          data-cursor-color="cinnabar"
          className="inline-flex items-baseline justify-end gap-2.5 font-social text-[clamp(0.82rem,1.12vw,1.08rem)] uppercase tracking-[0.07em]"
        >
          {/* Dual-layer masked label for left-to-right A→Z roll hover (reverse on leave) */}
          <span
            aria-hidden="true"
            className="relative inline-block overflow-hidden leading-[1.2]"
          >
            <span className="inline-flex text-ink">
              {chars.map((ch, charIdx) => (
                <span
                  key={`top-${charIdx}`}
                  ref={(el) => {
                    if (!dirTopCharRefs.current[globalIdx]) {
                      dirTopCharRefs.current[globalIdx] = [];
                    }
                    dirTopCharRefs.current[globalIdx][charIdx] = el;
                  }}
                  className="inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
            <span className="absolute inset-0 inline-flex text-cinnabar">
              {chars.map((ch, charIdx) => (
                <span
                  key={`bot-${charIdx}`}
                  ref={(el) => {
                    if (!dirBotCharRefs.current[globalIdx]) {
                      dirBotCharRefs.current[globalIdx] = [];
                    }
                    dirBotCharRefs.current[globalIdx][charIdx] = el;
                  }}
                  className="inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </span>
              ))}
            </span>
          </span>
          <span className="text-cinnabar">{item.index}</span>
        </a>
      </li>
    );
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      data-cursor-color="cinnabar"
      aria-label="Footer and contact"
      className="relative flex w-full flex-col justify-between bg-spring px-5 pt-20 pb-8 text-ink sm:px-8 sm:pt-24 sm:pb-10 lg:px-12 lg:pt-32 lg:pb-12 xl:px-16"
    >
      {/* Main Footer Content */}
      <div className="mb-14 flex w-full flex-col gap-12 sm:mb-16 sm:gap-14 lg:mb-20 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        {/* Left Column: Logo, greeting copy & social links */}
        <div className="flex flex-col items-start">
          <div
            role="img"
            aria-label="Sayeed"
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
            className="aspect-[122.13/43.45] w-[clamp(142px,14vw,210px)] bg-cinnabar"
          />

          <p className="mt-4 font-helvetica text-[clamp(0.95rem,1.25vw,1.25rem)] leading-[1.48] text-ink sm:mt-5">
            I&apos;m even better in conversation.
            <br />
            say hi at
          </p>

          <nav
            aria-label="Social links"
            className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-6 sm:gap-x-7"
          >
            {SOCIAL_LINKS.map((item, idx) => (
              <a
                key={item.id}
                ref={(el) => {
                  socialLinkRefs.current[idx] = el;
                }}
                href={item.href}
                target={item.id === "mail" ? undefined : "_blank"}
                rel={item.id === "mail" ? undefined : "noopener noreferrer"}
                onPointerEnter={(e) => handleSocialEnter(idx, e)}
                onPointerLeave={(e) => handleSocialLeave(idx, e)}
                data-cursor-color={item.cursorColor}
                style={{ color: PALETTE.ink }}
                className="relative inline-block pb-0.5 font-social text-[clamp(0.8rem,1.02vw,0.98rem)] uppercase tracking-[0.06em] will-change-transform"
              >
                {item.label}
                <span
                  ref={(el) => {
                    socialLineRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  style={{ backgroundColor: PALETTE.cinnabar }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] will-change-transform"
                />
              </a>
            ))}
          </nav>
        </div>

        {/* Right Column: [ BACK TO TOP ] + 2-column numbered directory with A→Z roll hover */}
        <div className="flex flex-col items-start lg:items-end">
          <button
            ref={topBtnRef}
            type="button"
            data-custom-sound
            onClick={() => smoothScrollWithSound("#spring")}
            onPointerEnter={handleTopBtnEnter}
            onPointerLeave={handleTopBtnLeave}
            data-cursor-color="cinnabar"
            style={{ color: PALETTE.cinnabar }}
            className="mb-8 font-social text-[clamp(0.75rem,0.95vw,0.92rem)] uppercase tracking-[0.14em] will-change-transform sm:mb-10"
          >
            [ Back to Top ]
          </button>

          <div className="grid grid-cols-2 gap-x-8 gap-y-3.5 sm:gap-x-12 sm:gap-y-4 lg:gap-x-16">
            <ul
              aria-label="Site sections"
              className="flex flex-col gap-3.5 sm:gap-4 lg:items-end"
            >
              {DIRECTORY_LEFT.map((item, idx) => renderDirectoryLink(item, idx))}
            </ul>
            <ul
              aria-label="Selected live projects"
              className="flex flex-col gap-3.5 sm:gap-4 lg:items-end"
            >
              {DIRECTORY_RIGHT.map((item, idx) =>
                renderDirectoryLink(item, DIRECTORY_LEFT.length + idx)
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal / Credit Strip */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 pt-4 font-social text-[clamp(0.68rem,0.85vw,0.8rem)] uppercase tracking-[0.12em] text-grey">
        <span>Built with Next.js &amp; GSAP</span>
        <span>&copy; 2026 Sayeed, All rights reserved.</span>
      </div>
    </footer>
  );
}
