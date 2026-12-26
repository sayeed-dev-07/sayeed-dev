"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import HamburgerMenu from "@/components/HamburgerMenu";

const BURST_SVG_PATH =
  "M4530 8272 c-612 -117 -1110 -688 -1110 -1273 l0 -114 -175 10 c-472 26 -913 -278 -1054 -725 l-36 -114 -126 13 c-260 28 -354 72 -796 373 -561 383 -659 294 -657 -592 4 -1569 882 -2800 2097 -2941 l117 -14 77 -158 c445 -910 1922 -1077 2688 -304 l185 186 189 -101 c1265 -675 2806 -131 3062 1081 38 175 36 527 -2 714 l-32 151 47 33 c645 447 863 1568 460 2373 -269 540 -800 980 -1464 1213 l-190 66 -390 0 c-542 -1 -876 -98 -1288 -374 l-138 -92 -82 98 c-324 385 -888 586 -1382 491z m599 -460 c595 -215 896 -955 613 -1508 -214 -420 -792 -490 -835 -101 -23 210 -76 277 -219 277 -298 0 -296 -476 3 -759 757 -716 1917 406 1537 1486 -33 92 -28 97 220 252 1410 884 3281 -581 2678 -2097 -187 -471 -541 -692 -1106 -689 -466 2 -715 188 -800 598 -105 506 465 855 904 553 158 -109 298 -96 365 33 187 363 -643 668 -1147 421 -858 -421 -674 -1754 278 -2010 179 -48 623 -50 789 -3 141 39 126 48 151 -84 150 -794 -479 -1481 -1390 -1516 -516 -19 -1014 136 -1275 400 -211 213 -344 196 -469 -58 -397 -809 -1787 -858 -2181 -76 -261 517 -206 981 133 1126 299 128 552 31 631 -242 85 -290 431 -278 431 15 0 378 -378 710 -809 710 -603 0 -1031 -454 -984 -1045 13 -158 12 -159 -186 -94 -740 243 -1215 851 -1402 1793 -55 276 -81 881 -37 855 15 -9 94 -60 175 -115 327 -219 559 -294 901 -294 383 1 449 40 492 288 75 432 465 649 860 479 311 -133 390 -70 390 313 0 870 570 1353 1289 1092z";

// 7-9 clouds per palette color on each logo click (42-54 clouds total)
const BURST_COLORS = [
  "#e33529", // cinnabar
  "#f2a900", // marigold
  "#2b52d9", // cobalt
  "#f4ced3", // cherub
  "#afd8fb", // sail
  "#1c1b1a", // ink
];

const MAX_PARTICLES = 220;
const SPRITE_SIZE = 128;
const GRAVITY = 270; // px/s² gentle downward drift so clouds fall lower before vanishing

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  drag: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  tiltAmp: number;
  size: number;
  age: number;
  life: number;
  spriteIndex: number;
}

const NAV_LINKS = [
  { label: "Home", href: "#spring" },
  { label: "Quote", href: "#quote" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/sayeed-dev-07" },
  { label: "Facebook", href: "https://www.facebook.com/KAIxLUFFY/" },
  { label: "Twitter", href: "https://x.com/ShorifSaye76262" },
  { label: "Mail", href: "mailto:expsayeedshorif@gmail.com", external: false },
];

function createSprites(): HTMLCanvasElement[] {
  const path = new Path2D(BURST_SVG_PATH);

  return BURST_COLORS.map((color) => {
    const offscreen = document.createElement("canvas");
    offscreen.width = SPRITE_SIZE;
    offscreen.height = SPRITE_SIZE;
    const ctx = offscreen.getContext("2d");
    if (ctx) {
      ctx.scale(SPRITE_SIZE / 512, SPRITE_SIZE / 512);
      ctx.translate(0, 512);
      ctx.scale(0.05, -0.05);
      ctx.fillStyle = color;
      ctx.fill(path);
    }
    return offscreen;
  });
}

export default function Navbar() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const spritesRef = useRef<HTMLCanvasElement[] | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const startLoop = () => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const sprites = spritesRef.current;
      if (!canvas || !ctx || !sprites) {
        rafRef.current = null;
        return;
      }

      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      const viewWidth = canvas.clientWidth || window.innerWidth;
      const viewHeight = canvas.clientHeight || window.innerHeight;
      ctx.clearRect(0, 0, viewWidth, viewHeight);

      const list = particlesRef.current;
      let writeIndex = 0;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) continue;

        // Soft air resistance and gentle gravity so each cloud floats down lazily
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp;
        p.vy = p.vy * damp + GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const t = p.age / p.life;
        // Side-to-side cloud drift and gentle rocking tilt
        const swayOffset =
          Math.sin(p.age * p.swayFreq + p.swayPhase) * p.swayAmp;
        const tilt =
          Math.sin(p.age * p.swayFreq * 0.9 + p.swayPhase) * p.tiltAmp;

        // Pop in softly -> float -> puff slightly larger while fading away
        let alpha = 1;
        let scale = 1;
        if (t < 0.1) {
          const u = t / 0.1;
          const eased = 1 - Math.pow(1 - u, 3);
          alpha = eased;
          scale = 0.25 + eased * 0.87;
        } else if (t < 0.22) {
          const u = (t - 0.1) / 0.12;
          scale = 1.12 - u * 0.12;
        } else if (t < 0.78) {
          const u = (t - 0.22) / 0.56;
          scale = 1 + u * 0.06;
        } else {
          const u = (t - 0.78) / 0.22;
          alpha = 1 - Math.pow(u, 1.5);
          scale = 1.06 + u * 0.26;
        }

        const drawSize = p.size * scale;

        ctx.save();
        ctx.globalAlpha = Math.max(alpha, 0);
        ctx.translate(p.x + swayOffset, p.y);
        ctx.rotate(tilt);
        ctx.drawImage(
          sprites[p.spriteIndex],
          -drawSize / 2,
          -drawSize / 2,
          drawSize,
          drawSize
        );
        ctx.restore();

        list[writeIndex++] = p;
      }

      list.length = writeIndex;

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, viewWidth, viewHeight);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const handleLogoClick = () => {
    const logo = logoRef.current;
    if (!logo) return;

    // Snappy press-and-pop feedback on the logo mark
    gsap.fromTo(
      logo,
      { scale: 0.88 },
      { scale: 1, duration: 0.55, ease: "elastic.out(1.2, 0.35)", overwrite: true }
    );

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!spritesRef.current) {
      spritesRef.current = createSprites();
    }

    const rect = logo.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;
    const list = particlesRef.current;
    const vw = window.innerWidth;
    const margin = Math.min(32, vw * 0.05);

    // Build 7-9 clouds per color (42-54 total per click) for a denser burst
    const colorQueue: number[] = [];
    for (let spriteIndex = 0; spriteIndex < BURST_COLORS.length; spriteIndex++) {
      const count = 7 + Math.floor(Math.random() * 3);
      for (let copy = 0; copy < count; copy++) {
        colorQueue.push(spriteIndex);
      }
    }

    // Spread clouds under the logo and moderately to its right (not all the way to the far right edge)
    const minTargetX = Math.max(margin, rect.left - 20);
    const maxTargetX = Math.min(
      vw - margin,
      rect.left + Math.max(380, vw * 0.44)
    );
    const spreadWidth = Math.max(180, maxTargetX - minTargetX);
    const totalClouds = colorQueue.length;

    const slots = Array.from({ length: totalClouds }, (_, i) => i);
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    colorQueue.forEach((spriteIndex, idx) => {
      const lane = slots[idx];
      const originX = rect.left + Math.random() * rect.width;
      const originY = centerY + (Math.random() - 0.5) * rect.height * 0.4;

      const targetX =
        minTargetX +
        ((lane + 0.15 + Math.random() * 0.7) / totalClouds) * spreadWidth;
      const drag = 0.65 + Math.random() * 0.3;
      const vx = (targetX - originX) * drag * 0.92;
      const vy = -(25 + Math.random() * 50);

      // Varied smaller sizes: tiny wisps, small puffs, and medium clouds
      const sizeRoll = Math.random();
      const size =
        sizeRoll < 0.35
          ? 14 + Math.random() * 7
          : sizeRoll < 0.78
            ? 21 + Math.random() * 10
            : 31 + Math.random() * 11;

      list.push({
        x: originX,
        y: originY,
        vx,
        vy,
        drag,
        swayAmp: 16 + Math.random() * 18,
        swayFreq: 2.0 + Math.random() * 1.4,
        swayPhase: Math.random() * Math.PI * 2,
        tiltAmp: 0.14 + Math.random() * 0.12,
        size,
        age: 0, // launch all clouds simultaneously
        life: 2.9 + Math.random() * 0.9,
        spriteIndex,
      });
    });

    // Cap total active particles during rapid spam clicking
    if (list.length > MAX_PARTICLES) {
      list.splice(0, list.length - MAX_PARTICLES);
    }

    startLoop();
  };

  return (
    <HamburgerMenu
      links={NAV_LINKS}
      socialLinks={SOCIAL_LINKS}
      canvasSlot={
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 h-full w-full"
        />
      }
      logoSlot={
        <button
          ref={logoRef}
          type="button"
          onClick={handleLogoClick}
          data-cursor-color="cinnabar"
          aria-label="sayeed logo — click for firework burst"
          className="group relative block shrink-0 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cinnabar"
        >
          <span
            aria-hidden="true"
            className="block h-9 aspect-[122.13/43.45] bg-cinnabar transition-opacity duration-200 group-hover:opacity-85 md:h-10"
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
        </button>
      }
    />
  );
}
