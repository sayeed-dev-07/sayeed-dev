"use client";

import { useState } from "react";
import Link from "next/link";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { smoothScrollWithSound } from "@/lib/scroll-to";
import { playUiSound } from "@/lib/ui-sounds";

const ROLL_DURATION = "700ms";
const ROLL_STAGGER_MS = 22;
const ROLL_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const PALETTE = {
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
];

const DIRECTORY_RIGHT: DirectoryLink[] = [
  { label: "Work", index: "03", href: "#work" },
  { label: "Skills", index: "04", href: "#skills" },
  {
    label: "CV",
    index: "05",
    href: "https://drive.google.com/file/d/1a6qU6DBITXM9pK8DKq9ZblSfT0H7oz2f/view?usp=sharing",
    external: true,
  },
];

interface RollingLayersProps {
  text: string;
  active: boolean;
  topClassName: string;
  bottomClassName?: string;
  bottomStyle?: React.CSSProperties;
}

/**
 * Dual-layer per-character vertical roll using native CSS transitions.
 * Exact motion spec on both hover-in and hover-out:
 * - transform only (compositor-accelerated translate3d)
 * - 700ms duration, 22ms stagger (index * 22ms), cubic-bezier(0.16, 1, 0.3, 1)
 */
function useRollingHover() {
  const [active, setActive] = useState(false);

  const handlers = {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") return;
      setActive(true);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === "touch") return;
      setActive(false);
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (e.currentTarget.matches(":focus-visible")) {
        setActive(true);
      }
    },
    onBlur: () => {
      setActive(false);
    },
  };

  return { active, handlers };
}

function RollingLayers({
  text,
  active,
  topClassName,
  bottomClassName,
  bottomStyle,
}: RollingLayersProps) {
  const chars = Array.from(text);

  const charStyle = (index: number, isBottom: boolean): React.CSSProperties => ({
    transform: isBottom
      ? active
        ? "translate3d(0, 0%, 0)"
        : "translate3d(0, 115%, 0)"
      : active
        ? "translate3d(0, -115%, 0)"
        : "translate3d(0, 0%, 0)",
    transitionProperty: "transform",
    transitionDuration: ROLL_DURATION,
    transitionTimingFunction: ROLL_EASE,
    transitionDelay: `${index * ROLL_STAGGER_MS}ms`,
  });

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className="relative inline-block overflow-hidden whitespace-nowrap leading-[1.25]"
      >
        <span className={`inline-flex ${topClassName}`}>
          {chars.map((ch, i) => (
            <span
              key={`top-${i}`}
              style={charStyle(i, false)}
              className="inline-block will-change-transform motion-reduce:transition-none"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </span>
        <span
          style={bottomStyle}
          className={`absolute inset-0 inline-flex ${bottomClassName ?? ""}`}
        >
          {chars.map((ch, i) => (
            <span
              key={`bot-${i}`}
              style={charStyle(i, true)}
              className="inline-block will-change-transform motion-reduce:transition-none"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </span>
      </span>
    </>
  );
}

function SocialRollingLink({ item }: { item: SocialLink }) {
  const { active, handlers } = useRollingHover();

  return (
    <a
      href={item.href}
      target={item.id === "mail" ? undefined : "_blank"}
      rel={item.id === "mail" ? undefined : "noopener noreferrer"}
      data-cursor-color={item.cursorColor}
      {...handlers}
      className="relative inline-flex pb-0.5 font-social text-[clamp(0.8rem,1.02vw,0.98rem)] uppercase tracking-[0.06em]"
    >
      <RollingLayers
        text={item.label}
        active={active}
        topClassName="text-ink"
        bottomStyle={{ color: item.hoverColor }}
      />
      <span
        aria-hidden="true"
        style={{
          backgroundColor: item.hoverColor,
          transform: active ? "scaleX(1)" : "scaleX(0)",
          transitionProperty: "transform",
          transitionDuration: ROLL_DURATION,
          transitionTimingFunction: ROLL_EASE,
        }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left will-change-transform motion-reduce:transition-none"
      />
    </a>
  );
}

function DirectoryRollingLink({
  item,
  isSubPage = false,
}: {
  item: DirectoryLink;
  isSubPage?: boolean;
}) {
  const { active, handlers } = useRollingHover();

  if (!item.external && isSubPage) {
    return (
      <li>
        <Link
          href={`/${item.href}`}
          data-custom-sound
          onClick={() => playUiSound("navClick")}
          data-cursor-color="cinnabar"
          {...handlers}
          className="inline-flex items-baseline justify-end gap-2.5 font-social text-[clamp(0.82rem,1.12vw,1.08rem)] uppercase tracking-[0.07em]"
        >
          <RollingLayers
            text={item.label}
            active={active}
            topClassName="text-ink"
            bottomClassName="text-cinnabar"
          />
          <span aria-hidden="true" className="text-cinnabar">
            {item.index}
          </span>
        </Link>
      </li>
    );
  }

  return (
    <li>
      <a
        href={item.href}
        target={item.external ? "_blank" : undefined}
        rel={item.external ? "noopener noreferrer" : undefined}
        data-custom-sound={!item.external ? true : undefined}
        onClick={(e) => {
          if (item.external) return;
          e.preventDefault();
          smoothScrollWithSound(item.href);
        }}
        data-cursor-color="cinnabar"
        {...handlers}
        className="inline-flex items-baseline justify-end gap-2.5 font-social text-[clamp(0.82rem,1.12vw,1.08rem)] uppercase tracking-[0.07em]"
      >
        <RollingLayers
          text={item.label}
          active={active}
          topClassName="text-ink"
          bottomClassName="text-cinnabar"
        />
        <span aria-hidden="true" className="text-cinnabar">
          {item.index}
        </span>
      </a>
    </li>
  );
}

function BackToTopButton({ isSubPage = false }: { isSubPage?: boolean }) {
  const { active, handlers } = useRollingHover();

  const handleClick = () => {
    if (isSubPage) {
      playUiSound("navClick");
      const smoother = ScrollSmoother.get();
      if (smoother) {
        smoother.scrollTo(0, true);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    smoothScrollWithSound("#spring");
  };

  return (
    <button
      type="button"
      data-custom-sound
      onClick={handleClick}
      data-cursor-color="cinnabar"
      {...handlers}
      className="mb-8 inline-flex font-social text-[clamp(0.75rem,0.95vw,0.92rem)] uppercase tracking-[0.14em] sm:mb-10"
    >
      <RollingLayers
        text="[ Back to Top ]"
        active={active}
        topClassName="text-cinnabar"
        bottomClassName="text-ink"
      />
    </button>
  );
}

export default function Footer({ isSubPage = false }: { isSubPage?: boolean }) {
  return (
    <footer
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
            {SOCIAL_LINKS.map((item) => (
              <SocialRollingLink key={item.id} item={item} />
            ))}
          </nav>
        </div>

        {/* Right Column: [ BACK TO TOP ] + 2-column numbered directory */}
        <div className="flex flex-col items-start lg:items-end">
          <BackToTopButton isSubPage={isSubPage} />

          <div className="grid grid-cols-2 gap-x-8 gap-y-3.5 sm:gap-x-12 sm:gap-y-4 lg:gap-x-16">
            <ul
              aria-label="Site sections"
              className="flex flex-col gap-3.5 sm:gap-4 lg:items-end"
            >
              {DIRECTORY_LEFT.map((item) => (
                <DirectoryRollingLink
                  key={item.href}
                  item={item}
                  isSubPage={isSubPage}
                />
              ))}
            </ul>
            <ul
              aria-label="Selected live projects"
              className="flex flex-col gap-3.5 sm:gap-4 lg:items-end"
            >
              {DIRECTORY_RIGHT.map((item) => (
                <DirectoryRollingLink
                  key={item.href}
                  item={item}
                  isSubPage={isSubPage}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Legal / Credit Strip */}
      <div className="flex w-full flex-wrap items-center justify-between gap-3 pt-4 font-social text-[clamp(0.78rem,0.95vw,1rem)] uppercase text-grey">
        <span>Built with Next.js &amp; GSAP</span>
        <span>&copy; 2026 Sayeed, All rights reserved.</span>
      </div>
    </footer>
  );
}
