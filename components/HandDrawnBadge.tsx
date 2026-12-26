"use client";

export interface CategoryTone {
  stroke: string;
  text: string;
  fill: string;
  shadow: string;
}

const CATEGORY_TONES: Record<string, CategoryTone> = {
  frontend: {
    stroke: "#2b52d9",
    text: "#1d3b9e",
    fill: "rgba(43, 82, 217, 0.08)",
    shadow: "rgba(43, 82, 217, 0.22)",
  },
  "core & ui": {
    stroke: "#2b52d9",
    text: "#1d3b9e",
    fill: "rgba(43, 82, 217, 0.08)",
    shadow: "rgba(43, 82, 217, 0.22)",
  },
  "core & build": {
    stroke: "#2b52d9",
    text: "#1d3b9e",
    fill: "rgba(43, 82, 217, 0.08)",
    shadow: "rgba(43, 82, 217, 0.22)",
  },
  "backend & data": {
    stroke: "#e33529",
    text: "#ab2017",
    fill: "rgba(227, 53, 41, 0.08)",
    shadow: "rgba(227, 53, 41, 0.22)",
  },
  "data & state": {
    stroke: "#d49100",
    text: "#7d5200",
    fill: "rgba(242, 169, 0, 0.13)",
    shadow: "rgba(212, 145, 0, 0.26)",
  },
  motion: {
    stroke: "#1f6f54",
    text: "#144d3a",
    fill: "rgba(31, 111, 84, 0.09)",
    shadow: "rgba(31, 111, 84, 0.22)",
  },
  "motion & scroll": {
    stroke: "#1f6f54",
    text: "#144d3a",
    fill: "rgba(31, 111, 84, 0.09)",
    shadow: "rgba(31, 111, 84, 0.22)",
  },
  "auth & motion": {
    stroke: "#5b3b8c",
    text: "#3f2666",
    fill: "rgba(91, 59, 140, 0.09)",
    shadow: "rgba(91, 59, 140, 0.22)",
  },
};

const FALLBACK_TONES: CategoryTone[] = [
  CATEGORY_TONES.frontend,
  CATEGORY_TONES["backend & data"],
  CATEGORY_TONES["data & state"],
  CATEGORY_TONES.motion,
  CATEGORY_TONES["auth & motion"],
];

// Four hand-drawn closed pill/loop paths (viewBox 0 0 180 52) so adjacent badges vary organically
const BORDER_PATHS: readonly [string, string][] = [
  [
    "M14 9 C 46 3, 134 4, 166 10 C 175 13, 176 37, 165 43 C 134 49, 44 48, 15 43 C 4 39, 4 14, 14 9 Z",
    "M18 11 C 54 6, 128 7, 161 12 C 171 16, 172 34, 161 41 C 128 46, 48 45, 19 40",
  ],
  [
    "M11 11 C 48 4, 132 5, 168 8 C 176 12, 175 39, 167 44 C 126 49, 48 47, 12 41 C 3 36, 4 16, 11 11 Z",
    "M15 9 C 56 3, 128 4, 165 11 C 173 16, 172 36, 163 42 C 124 46, 52 44, 16 42",
  ],
  [
    "M16 8 C 52 5, 128 3, 165 11 C 176 16, 175 38, 163 44 C 130 48, 46 49, 13 42 C 4 38, 5 12, 16 8 Z",
    "M19 10 C 56 7, 124 6, 161 13 C 172 19, 171 36, 159 42 C 126 45, 50 47, 17 40",
  ],
  [
    "M12 10 C 44 4, 136 6, 167 9 C 176 14, 174 37, 164 43 C 128 47, 42 49, 14 42 C 5 37, 4 15, 12 10 Z",
    "M17 12 C 48 6, 132 8, 164 11 C 171 17, 170 35, 160 41 C 124 45, 48 46, 18 40",
  ],
];

const UNDERLINE_PATHS: readonly string[] = [
  "M3 9 C 38 4, 88 12, 137 6",
  "M4 8 C 46 12, 92 4, 136 9",
  "M3 10 C 42 5, 96 11, 137 5",
];

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function pickFeaturedTechIndex(
  projectId: string,
  category: string,
  count: number
): number {
  if (count <= 0) return -1;
  return stableHash(`${projectId}:${category}`) % count;
}

export function getCategoryTone(category: string): CategoryTone {
  const key = category.trim().toLowerCase();
  if (CATEGORY_TONES[key]) return CATEGORY_TONES[key];
  return FALLBACK_TONES[stableHash(key) % FALLBACK_TONES.length];
}

export function HandDrawnCategoryLabel({ category }: { category: string }) {
  const tone = getCategoryTone(category);
  const hash = stableHash(category);
  const underline = UNDERLINE_PATHS[hash % UNDERLINE_PATHS.length];

  return (
    <div className="w-40 shrink-0">
      <h3
        style={{ color: tone.text }}
        className="relative inline-block pb-1 font-hand text-[1.45rem] font-semibold leading-none tracking-[0.01em] [overflow-wrap:anywhere]"
      >
        {category}
        <svg
          viewBox="0 0 140 14"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-2.5 w-full overflow-visible"
        >
          <path
            d={underline}
            stroke={tone.stroke}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      </h3>
    </div>
  );
}

export function HandDrawnTechBadge({
  label,
  category,
}: {
  label: string;
  category: string;
}) {
  const tone = getCategoryTone(category);
  const hash = stableHash(`${category}:${label}`);
  const [outerPath, sketchPath] = BORDER_PATHS[hash % BORDER_PATHS.length];
  // Deterministic gentle angle between -2.1deg and +2.1deg (zero hydration mismatch)
  const tilt = ((hash % 9) - 4) * 0.52;

  return (
    <li
      style={{
        transform: `rotate(${tilt}deg)`,
        color: tone.text,
      }}
      className="relative inline-flex max-w-full min-w-0 items-center justify-center px-4 py-1.5 transition-transform duration-200 ease-out hover:rotate-0 hover:-translate-y-0.5"
    >
      <svg
        viewBox="0 0 180 52"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d={outerPath}
          fill="none"
          stroke={tone.stroke}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={sketchPath}
          stroke={tone.stroke}
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.34"
        />
      </svg>
      <span className="relative z-10 font-hand text-[1.24rem] font-semibold leading-[1.05] tracking-[0.01em] [overflow-wrap:anywhere] sm:text-[1.32rem]">
        {label}
      </span>
    </li>
  );
}
