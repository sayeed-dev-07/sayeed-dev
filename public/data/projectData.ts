export interface ProjectMetric {
  label: string;
  value: string;
  note: string;
}

export interface ProjectFeature {
  title: string;
  description: string;
}

export interface ProjectChallenge {
  challenge: string;
  solution: string;
}

export interface StackGroup {
  category: string;
  items: string[];
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface ArchitectureDecision {
  title: string;
  summary: string;
}

export interface ProjectDetails {
  /** Short editorial headline split across ink & cinnabar accent */
  headlineLead: string;
  headlineAccent: string;
  headlineTail?: string;
  role: string;
  timeline: string;
  year: string;
  status: string;
  /** 2 short overview paragraphs */
  overview: string[];
  /** Left-side "idea / plan" card copy */
  ideaNote: string;
  ideaBullets: string[];
  /** Problem narrative */
  problem: string;
  /** Grouped stack breakdown */
  stackGroups: StackGroup[];
  /** Core engineering / architecture choices */
  architectureNote: string;
  architectureDecisions: ArchitectureDecision[];
  /** Representative file snippet shown in the dark code card */
  codeSnippetTitle: string;
  codeSnippet: string;
  /** Numbered feature list */
  features: ProjectFeature[];
  /** Real-world engineering challenges & how they were solved */
  challenges: ProjectChallenge[];
  /** Verified Lighthouse & codebase metrics */
  metrics: ProjectMetric[];
  /** Bento gallery previews */
  galleryCaption: string;
  gallery: GalleryItem[];
  /** Honest developer retrospective */
  learnings: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  type: string;
  tech: string[];
  live: string;
  frontEndCode?: string;
  backEndCode?: string;
  img: string;
  /** Optional custom banner shown only in the fixed top 30svh hero on the detail page */
  heroImg?: string;
  projectType: string;
  details: ProjectDetails;
}

const projectsData: ProjectItem[] = [
  {
    id: "aniwear",
    name: "ANIWÉAR",
    type: "Full-Stack E-Commerce Platform",
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "GSAP",
      "Lenis",
      "TanStack Query",
      "Zustand",
      "Express.js",
      "Prisma",
      "PostgreSQL",
      "Zod",
      "JWT",
      "Passport.js",
      "Cloudinary",
      "EmailJS",
    ],
    live: "https://aniwear-one.vercel.app/",
    frontEndCode: "https://github.com/sayeed-dev-07/ani-ware-front-end.git",
    backEndCode: "https://github.com/sayeed-dev-07/AniWearBackEnd.git",
    img: "/projectImg/aniwear.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    details: {
      headlineLead: "BUILDING",
      headlineAccent: "aniwéar",
      headlineTail: "END-TO-END COMMERCE",
      role: "Full-Stack Developer",
      timeline: "Nov 8 – Dec 11, 2026 (~5 Weeks)",
      year: "2026",
      status: "Shipped",
      overview: [
        "ANIWÉAR is my most complete full-stack build to date — a minimalist streetwear storefront and multi-variant commerce engine built across 53 commits (31 FE, 22 BE). The frontend spans 26 Next.js 16 App Router pages and 2 ephemeral media route handlers; the Express 5 API exposes 32 route handlers backed by 9 Prisma 7 PostgreSQL models, 7 migrations, Cloudinary media storage, and Zod 4 validation.",
        "It pairs first-party cookie auth proxying (Next.js rewrites keep HTTP-only refresh cookies same-origin) with single-flight client token refresh, atomic refresh-token rotation with reuse detection, Google OAuth 2.0 via Passport.js, transactional stock decrement inside Prisma $transaction, guest checkout + wishlist sync, and a public /demo-admin sandbox with 10-minute TTL Cloudinary uploads.",
      ],
      ideaNote:
        "Ship a production-minded e-commerce platform covering real commerce edge cases — concurrent inventory, dual-token session security, guest-to-account migration, and a public admin demo visitors can safely test.",
      ideaBullets: [
        "Same-origin Next.js rewrites() proxy /auth/*, /getme, and /api/* so HTTP-only refresh cookies stay first-party",
        "Single-flight /auth/refresh promise lock in lib/api.ts plus atomic RefreshSession rotation and reuse detection",
        "Concurrency-safe POST /api/orders decrementing stock with updateMany inside prisma.$transaction",
        "Zero-risk /demo-admin/products sandbox backed by Zustand and /demo-api/media with 10-minute Cloudinary TTL",
      ],
      problem:
        "Most portfolio e-commerce builds stop at static product grids and fake carts. Real storefronts have to handle expired tokens firing across parallel API calls, cross-origin refresh cookies failing in browsers, overselling stock under concurrent checkouts, and letting recruiters test admin CRUD without risking live database rows.",
      stackGroups: [
        {
          category: "Frontend",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "TanStack Query 5",
            "Zustand 5",
            "EmailJS",
            "Lucide React",
          ],
        },
        {
          category: "Backend & Data",
          items: [
            "Express 5",
            "PostgreSQL",
            "Prisma 7",
            "@prisma/adapter-pg",
            "Zod 4",
            "Multer",
            "Cloudinary",
            "node-cron",
          ],
        },
        {
          category: "Auth & Motion",
          items: [
            "JWT",
            "Passport.js",
            "Google OAuth 2.0",
            "bcryptjs",
            "GSAP",
            "SplitText",
            "Lenis",
          ],
        },
      ],
      architectureNote:
        "Browser requests hit relative paths (/auth/*, /getme, /api/*) which next.config.ts rewrites transparently to the Express 5 API on Vercel. Access tokens stay strictly in memory (useAuthStore), HTTP-only refresh tokens stay scoped to /auth, and server state flows through TanStack Query 5 hooks backed by 6 Zustand stores for cart, wishlist, URL-synced filters, guest orders, and the demo admin sandbox.",
      architectureDecisions: [
        {
          title: "First-Party Cookie Auth Proxy",
          summary:
            "Next.js rewrites keep HTTP-only refreshToken cookies same-origin in production while letting the Express API remain independently deployed on Vercel.",
        },
        {
          title: "Single-Flight Token Refresh",
          summary:
            "lib/api.ts stores a shared refreshPromise so parallel 401 responses trigger exactly one POST /auth/refresh request before retrying queued requests with the new token.",
        },
        {
          title: "Atomic Stock & Rating Transactions",
          summary:
            "Orders decrement stock conditionally (stock: { gte: requestedQty }) and restore stock on cancel inside prisma.$transaction; review writes recalculate Product.averageRating in the same transaction.",
        },
      ],
      codeSnippetTitle: "ani-ware-front-end/lib/api.ts",
      codeSnippet: `// Shared promise so parallel 401s only trigger ONE /auth/refresh call
let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(\`\${getBaseUrl()}/auth/refresh\`, {
          method: 'POST',
          credentials: 'include',
        });
        if (!res.ok) {
          useAuthStore.getState().clearAuth();
          return null;
        }
        const data = await res.json();
        useAuthStore.getState().setAccessToken(data.accessToken);
        return data.accessToken;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}`,
      features: [
        {
          title: "Public Demo Admin Sandbox (/demo-admin/products)",
          description:
            "Session-isolated product CRUD, variant editing, multipart preview uploads, and order status updates powered by useDemoAdminStore plus /demo-api/media with automatic 10-minute Cloudinary TTL cleanup and local fallback.",
        },
        {
          title: "Dual-Token JWT & Google OAuth 2.0",
          description:
            "Short-lived in-memory access tokens paired with 7-day SHA-256 hashed RefreshSession rows, JTI tracking, reuse detection that revokes all user sessions, Passport Google OAuth, and nightly node-cron session cleanup.",
        },
        {
          title: "Multi-Variant Catalog & URL-Synced Filters",
          description:
            "Browse 7 categories (JACKET, TSHIRT, SHIRT, PANTS, DRESS, JERSEY, SHOES) with garment-specific size groups, debounced search, round-robin interleaving (useMixedProducts), and bidirectional URL + sessionStorage filter sync.",
        },
        {
          title: "Guest-First Checkout, Wishlist Sync & Tracking",
          description:
            "Unified optionalAuth checkout handles guests and signed-in users on POST /api/orders, guest orders track live via /track-order, and local wishlist items migrate to PostgreSQL on login via POST /api/wishlist/sync.",
        },
        {
          title: "Strict Zod 4 Validation & Media Hygiene",
          description:
            "Every JSON write uses strict Zod schemas rejecting unknown fields with field-level error mapping. Uploads are memory-buffered, MIME- and binary-signature verified (max 5 MB), and cleaned up from Cloudinary on update/delete.",
        },
      ],
      challenges: [
        {
          challenge:
            "Parallel authenticated requests returning 401 simultaneously triggered duplicate /auth/refresh calls, racing single-use refresh token rotation and triggering false reuse revocation.",
          solution:
            "Implemented a shared refreshPromise lock inside lib/api.ts so concurrent 401s await a single refresh request, and moved auth routes behind next.config.ts rewrites so HTTP-only cookies stayed first-party.",
        },
        {
          challenge:
            "Letting visitors test admin product CRUD and image uploads without polluting production PostgreSQL rows or leaving orphaned images in Cloudinary.",
          solution:
            "Built a separate /demo-admin portal mirroring the real admin shell against useDemoAdminStore, backed by /demo-api/media and /demo-api/media/cleanup routes applying a 10-minute TTL with local preview fallback.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "88",
          note: "Desktop · LCP 1.3s",
        },
        {
          label: "API Handlers",
          value: "32",
          note: "Express 5 + Zod 4",
        },
        {
          label: "Prisma Models",
          value: "9",
          note: "7 SQL migrations",
        },
        {
          label: "App Pages",
          value: "26",
          note: "49 UI components",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — STOREFRONT HERO, /shop CATALOG, /demo-admin/products & WIDE LOOKBOOK",
      gallery: [
        {
          src: "/projectImg/aniwear.webp",
          alt: "ANIWÉAR Quiet Form, Built to Last homepage hero",
          caption: "Storefront hero",
        },
        {
          src: "/projectImg/aniwear/shot-02.webp",
          alt: "ANIWÉAR /shop catalog page displaying 35 pieces with category filters, search, and sort controls",
          caption: "Catalog & filters — /shop",
        },
        {
          src: "/projectImg/aniwear/shot-03.webp",
          alt: "ANIWÉAR /demo-admin/products sandbox dashboard showing jackets and t-shirts management cards with edit and delete controls",
          caption: "Demo Admin — /demo-admin/products",
        },
        {
          src: "/projectImg/aniwear/shot-04.webp",
          alt: "Wide ANIWÉAR /lookbook page with frames in the studio filters alongside outerwear and monochrome layering cards",
          caption: "Editorial lookbook — /lookbook",
        },
      ],
      learnings: [
        "Proxying /auth/*, /getme, and /api/* through next.config.ts rewrites solved cross-origin cookie headaches in production while keeping the backend decoupled on Vercel.",
        "Designing optionalAuth and transactional updateMany stock checks up front kept guest and signed-in checkout on a single endpoint instead of maintaining two parallel order flows.",
        "Next priorities from the backend roadmap and Lighthouse run: raise desktop Performance (currently 88, LCP 1.3s) and Accessibility (89), wire Stripe/SSLCommerz payments, gate reviews behind verified purchases, and add Vitest/Supertest coverage.",
      ],
    },
  },
  {
    id: "no-good-co",
    name: "No Good Co.",
    type: "Corporate Site",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Lenis"],
    live: "https://no-good-co.vercel.app/",
    img: "/projectImg/nogood.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/no-good-co.git",
    details: {
      headlineLead: "ENGINEERING",
      headlineAccent: "editorial",
      headlineTail: "MULTI-PAGE MOTION",
      role: "Frontend Developer",
      timeline: "Jan 27 – Apr 19, 2026 (~12 Weeks)",
      year: "2026",
      status: "Shipped",
      overview: [
        "A 7-route strict-TypeScript Next.js 16 brand and storytelling site built over 50 commits. Beyond the main editorial landing page (/), it includes /shop, /stories, /impact, /anime, /cat, and /contact — each sharing a persistent Lenis + IntroContext client shell.",
        "Motion choreography leans on GSAP SplitText, Flip, and ScrollTrigger through a reusable lib/createSplitTextReveal.ts utility that checks immediate viewport visibility and cleanly reverts splits on unmount.",
      ],
      ideaNote:
        "Combine bold poster typography with interactive storytelling routes (shop, stories, impact, anime) while keeping SplitText reveals clean across resizes and route switches.",
      ideaBullets: [
        "7 App Router routes backed by 6 typed data modules in public/data/",
        "Reusable createSplitTextReveal helper preventing hidden text above the fold",
        "QuotesSlider combining SplitText exit/entry with GSAP Flip height locking",
        "50 modular components grouped by domain (anime, impact, stories, mainPage, normal)",
      ],
      problem:
        "Multi-route sites with SplitText line masks often leave above-the-fold paragraphs invisible, stutter on mobile scrub triggers, or leak ScrollTrigger instances when Lenis tries to restore scroll history.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "React Icons",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "SplitText", "Flip", "ScrollTrigger", "Lenis"],
        },
      ],
      architectureNote:
        "components/providers/ClientLayout.tsx coordinates the intro overlay context and LenisProvider across all 7 routes. Shared primitives (LineAnimation, LineButton, GiftImage, QuotesSlider) live in normalComponents/ and mainPageComponents/, while feature pages pull from 6 files in public/data/.",
      architectureDecisions: [
        {
          title: "Viewport-Aware SplitText Utility",
          summary:
            "lib/createSplitTextReveal.ts compares element bounding rects against window.innerHeight * threshold — playing immediately if visible or binding a once: true ScrollTrigger otherwise.",
        },
        {
          title: "Height-Locked Quote Transitions",
          summary:
            "QuotesSlider.tsx locks the section height before swapping SplitText lines and captures Flip state so surrounding layout blocks never jump mid-transition.",
        },
        {
          title: "Domain-Grouped Components",
          summary:
            "Split 50 components into animeComponents/, impactComponents/, storiesComponents/, mainPageComponents/, and normalComponents/ so each route stays maintainable.",
        },
      ],
      codeSnippetTitle: "lib/createSplitTextReveal.ts",
      codeSnippet: `const split = new SplitText(element, {
  type: splitType,
  mask: 'lines',
  ...splitOptions,
});

const targets = target === 'lines' ? split.lines : split.words;

gsap.set(element, { visibility: 'visible' });
gsap.set(targets, fromVars);

const tween = gsap.to(targets, { ...toVars, paused: true, overwrite: true });
const triggerElement = trigger ?? element;

let scrollTrigger: ScrollTrigger | null = null;
if (isInImmediateRange(triggerElement, immediateThreshold)) {
  tween.play(0);
} else {
  scrollTrigger = ScrollTrigger.create({
    trigger: triggerElement,
    start,
    once: true,
    onEnter: () => tween.play(0),
  });
}`,
      features: [
        {
          title: "Editorial Landing Sequence",
          description:
            "Oversized Futura display headline, HeroImg, GiftSection, ProductSection, MessageSection, and ImpactSection tied together with custom SVG rules and LineAnimation dividers.",
        },
        {
          title: "Shop & Impact Pages",
          description:
            "/shop mixes product cards with centered editorial quote callouts, while /impact pairs Approach, Program, Theory, and Testimonial accordions.",
        },
        {
          title: "Stories & Anime Showcases",
          description:
            "Dedicated /stories and /anime routes blend oversized background names, video heroes, sliders, and character cards driven by StoriesData.ts and animeData.ts.",
        },
        {
          title: "Infinite Tripled Quotes Slider",
          description:
            "Triples the lifeQuotes array for continuous looping with SplitText line exits/entries and synchronized button Flip transitions.",
        },
      ],
      challenges: [
        {
          challenge:
            "Mobile scroll animations stuttered and Lenis scroll restoration conflicted with ScrollSmoother/ScrollTrigger positions during navigation.",
          solution:
            "Git history (Feb 10 & Feb 24, 2026) documents disabling scrub on mobile, removing conflicting scroll restoration from LenisProvider, switching LineAnimation triggers to once: true, and refreshing ScrollTrigger on load.",
        },
        {
          challenge:
            "SVGs flashed slightly before animation setup and FooterBottom refs misfired on initial mount.",
          solution:
            "Initialized hidden states cleanly prior to GSAP timelines, fixed the FooterBottom ref wiring, and refactored animation durations and image structures in the April 2026 pass.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "99",
          note: "Desktop · LCP 0.8s",
        },
        {
          label: "Accessibility",
          value: "96",
          note: "Best Practices 100",
        },
        {
          label: "App Routes",
          value: "7",
          note: "6 typed data modules",
        },
        {
          label: "Components",
          value: "50",
          note: "Strict TypeScript",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — /shop PRODUCT GRID, /stories SHOWCASE & WIDE HOMEPAGE COLLAB",
      gallery: [
        {
          src: "/projectImg/nogood.webp",
          alt: "No Good Co. homepage desktop preview",
          caption: "Homepage editorial hero",
        },
        {
          src: "/projectImg/no-good-co/shot-02.webp",
          alt: "Shop page displaying Togetherness Napkin Set, Comfort Cookbook, and centered editorial quote",
          caption: "Shop grid — /shop",
        },
        {
          src: "/projectImg/no-good-co/shot-03.webp",
          alt: "Stories page featuring Gojo Satoru character card over giant faded display typography",
          caption: "Stories showcase — /stories",
        },
        {
          src: "/projectImg/no-good-co/shot-04.webp",
          alt: "Wide homepage section showing product bundles and Dinosaur Designs collaboration mark",
          caption: "Homepage product showcase",
        },
      ],
      learnings: [
        "Extracting createSplitTextReveal.ts eliminated copy-pasted SplitText setup across routes and guaranteed every animation cleans up its ScrollTrigger and split DOM nodes.",
        "Adding once: true to LineAnimation and disabling mobile scrub stopped jittery back-and-forth repaints on phones without sacrificing desktop choreography.",
        "With 50 components and 7 routes, strict TypeScript caught mismatched props early during the April 2026 animation and image refactor.",
      ],
    },
  },
  {
    id: "anisearch",
    name: "AniSearch",
    type: "Web Application",
    tech: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "GSAP",
      "Framer Motion",
      "TanStack Query",
      "Zustand",
      "Lenis",
      "Radix UI",
      "shadcn/ui",
      "Styled Components",
    ],
    live: "https://anime-vault-nextjs-ts.vercel.app/",
    frontEndCode: "https://github.com/sayeed-dev-07/anime-vault-nextjs-ts.git",
    img: "/projectImg/anisearch.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    details: {
      headlineLead: "EXPLORING",
      headlineAccent: "anime & manga",
      headlineTail: "WITH CACHED FEEDS",
      role: "Frontend Developer",
      timeline: "Dec 2025 – Nov 2026 (Iterated)",
      year: "2026",
      status: "Shipped",
      overview: [
        "AniSearch is a strict-TypeScript Next.js 16 discovery app for anime and manga built over 53 commits — starting on the Jikan API in December 2025 and later migrated to the Tenrai API (api.tenrai.org/v1) in July 2026. It covers 13 App Router pages spanning catalogs, top rankings, genre archives, search, detail routes, and local favorites.",
        "Server state flows through TanStack Query 5 with useInfiniteQuery feeding responsive react-masonry-css grids, while favorites persist in localStorage via Zustand. UI primitives come from Radix UI and shadcn/ui, styled with Tailwind CSS 4 and paired with next-themes, GSAP, Motion, and Lenis.",
      ],
      ideaNote:
        "Handle a rate-limited third-party catalog API gracefully while keeping masonry browsing, genre filtering, and saved favorites fast across repeat visits.",
      ideaBullets: [
        "Rate-limit aware fetchWithRetry helper with AbortController timeouts and exponential backoff",
        "useInfiniteQuery pagination with IntersectionObserver sentinels on browse routes",
        "Manual 'Expand Gallery' trigger on /search to avoid runaway search requests",
        "Zustand persist store keyed as 'favorites-storage' distinguishing anime vs manga IDs",
      ],
      problem:
        "Public anime APIs enforce strict request caps (429 responses) and occasionally return slow nested endpoints for characters, staff, and recommendations. Naive per-card fetches break quickly and leave grids flashing empty.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "Radix UI",
            "shadcn/ui",
            "Styled Components",
            "next-themes",
          ],
        },
        {
          category: "Data & State",
          items: [
            "TanStack Query 5",
            "Zustand",
            "react-masonry-css",
            "react-intersection-observer",
            "Tenrai API",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "Motion", "Lenis"],
        },
      ],
      architectureNote:
        "Pages live under (anime) and (manga) route groups alongside /search and /favourite. A shared QueryClient in app/providers.tsx configures baseline caching, while components/Fetch.tsx centralizes retry/backoff and batch fetching (with 350ms staggered delays) for anime detail pages.",
      architectureDecisions: [
        {
          title: "Retry & Batch Fetching",
          summary:
            "fetchWithRetry parses Retry-After headers on 429s, aborts after 10s, and batchFetchAnimeData staggers characters, staff, and recommendation calls by 350ms.",
        },
        {
          title: "Compound Favorite Keys",
          summary:
            "Zustand checks both mal_id and kind ('anime' | 'manga') so an anime and manga sharing the same numeric ID never overwrite each other in localStorage.",
        },
        {
          title: "Server Action Pagination",
          summary:
            "components/InfinityFetch.tsx runs as a 'use server' helper feeding paginated 12-item slices into useInfiniteQuery for catalog, top-ranked, and genre routes.",
        },
      ],
      codeSnippetTitle: "components/store/zustand.tsx",
      codeSnippet: `export const useStore = create<Store>()(
  persist(
    (set) => ({
      favs: [],
      toggleFav: (item) =>
        set((state) => ({
          favs: state.favs.some(
            (f) => f.mal_id === item.mal_id && f.kind === item.kind
          )
            ? state.favs.filter(
                (f) => !(f.mal_id === item.mal_id && f.kind === item.kind)
              )
            : [...state.favs, item],
        })),
    }),
    { name: 'favorites-storage' }
  )
)`,
      features: [
        {
          title: "13 App Router Views",
          description:
            "Dedicated anime and manga browse lists, top-ranked pages, genre filters, dynamic detail pages with loading skeletons, dual-catalog search, and saved favorites.",
        },
        {
          title: "Infinite Masonry Grids",
          description:
            "react-masonry-css adapts from 4 columns on wide screens down to 1 on mobile, appending pages via react-intersection-observer or the search page's Expand Gallery button.",
        },
        {
          title: "Persistent Watchlist Without Auth",
          description:
            "Replaced an early React Context setup with Zustand persist middleware so saved titles survive reloads immediately with zero backend dependency.",
        },
        {
          title: "Per-Route Metadata & Theme Toggle",
          description:
            "lib/seo.ts and generateMetadata set dynamic titles and robots rules (search uses noindex, follow), paired with light/dark mode via next-themes.",
        },
      ],
      challenges: [
        {
          challenge:
            "Switching from the Jikan API to api.tenrai.org mid-project, hitting API rate limits, and fixing a '-' split parsing bug on dynamic routes.",
          solution:
            "Centralized requests into fetchWithRetry with 429 backoff and staggered batchFetchAnimeData calls, revalidated staff data for 24 hours, and updated Next.js image remotePatterns.",
        },
        {
          challenge:
            "Card entrance animations slowed down dense masonry browsing and detail routes lacked smooth transition states.",
          solution:
            "Removed heavy card entrance animations in the October 2026 redesign pass and added dedicated loading.tsx skeleton files for /animes/[id] and /mangas/[id].",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "99",
          note: "Desktop · LCP 0.7s",
        },
        {
          label: "Accessibility",
          value: "96",
          note: "CLS 0 · TBT 0ms",
        },
        {
          label: "App Routes",
          value: "13",
          note: "Anime, manga & search",
        },
        {
          label: "Components",
          value: "40",
          note: "Strict TypeScript",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — TOP ANIME, SEARCH RESULTS (?name=naruto) & WIDE TOP MANGA GRID",
      gallery: [
        {
          src: "/projectImg/anisearch.webp",
          alt: "AniSearch homepage desktop hero",
          caption: "Homepage hero",
        },
        {
          src: "/projectImg/anisearch/shot-02.webp",
          alt: "Top Animes catalog grid showing Frieren, Fullmetal Alchemist Brotherhood, and Steins;Gate",
          caption: "Top anime — /top-animes",
        },
        {
          src: "/projectImg/anisearch/shot-03.webp",
          alt: "Search results for naruto showing 31 matching anime entries",
          caption: "Search — ?name=naruto",
        },
        {
          src: "/projectImg/anisearch/shot-04.webp",
          alt: "Wide top manga masonry grid featuring Berserk, Steel Ball Run, Vagabond, and One Piece",
          caption: "Top manga — /top-mangas",
        },
      ],
      learnings: [
        "Swapping React Context for Zustand persist early simplified favorites dramatically — and checking both mal_id and kind prevented subtle cross-catalog collisions.",
        "Removing card entrance animations in a later redesign made long masonry grids feel faster and cleaner than animating every tile on scroll.",
        "Centralizing retry logic and backoff before switching API providers meant changing from Jikan to Tenrai didn't require rewriting every UI component.",
      ],
    },
  },
  {
    id: "kelly-roofing",
    name: "Kelly Roofing",
    type: "Corporate Site",
    tech: ["React", "Next.js", "Tailwind CSS", "JavaScript", "GSAP", "Lenis"],
    live: "https://kelly-roofing-umber.vercel.app/",
    img: "/projectImg/kelly.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "commercial",
    details: {
      headlineLead: "CHOREOGRAPHING",
      headlineAccent: "commercial",
      headlineTail: "ROOFING AT SCALE",
      role: "Frontend Developer",
      timeline: "Jul 22 – Nov 15, 2026 (3 Commits)",
      year: "2026",
      status: "Shipped",
      overview: [
        "A single-page marketing site for Kelley R&R built with Next.js 16, React 19 (with reactCompiler: true enabled in next.config.mjs via babel-plugin-react-compiler), Tailwind CSS 4, GSAP, and Lenis. Sections progress from a pinned slideshow hero into About, an asymmetric 12-column field gallery, video grid, service tiers, testimonials, FAQ, and footer.",
        "First visits run a session-gated IntroAnimation counter (0% to 100%, paused at 99% until document.readyState === 'complete') that hands its final photo card directly into the Hero background via GSAP Flip.",
      ],
      ideaNote:
        "Give a commercial roofing company an editorial, industrial look while keeping scroll choreography reliable on both desktop and mobile viewports.",
      ideaBullets: [
        "GSAP Flip continuity between the IntroAnimation photo card and Hero slide",
        "LenisProvider locked during the intro sequence via a dedicated ScrollLock child",
        "Three service program cards (Residential Shield, Commercial Pro, Industrial Enterprise)",
        "12-column asymmetric gallery with clipPath curtain reveals and 10 field photos",
      ],
      problem:
        "Pairing a full-screen intro sequence, a pinned hero slideshow, and Lenis smooth scrolling can easily leave users trapped with locked scroll or misaligned ScrollTrigger triggers after fonts and images finish loading.",
      stackGroups: [
        {
          category: "Core & Build",
          items: [
            "Next.js 16",
            "React 19",
            "React Compiler",
            "JavaScript",
            "Tailwind CSS 4",
            "Lucide React",
            "React Icons",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "Flip", "SplitText", "ScrollTrigger", "Lenis"],
        },
      ],
      architectureNote:
        "components/intro/ClientLayout.jsx orchestrates sessionStorage intro state, LenisProvider locking, ResizeObserver-driven ScrollTrigger refreshes, and IntroContext. Helper components in components/helper/ wrap repeated SplitText, BlockReveal, and LineAnimation behaviors.",
      architectureDecisions: [
        {
          title: "ScrollLock Inside LenisProvider",
          summary:
            "Moved scroll locking into a child component inside LenisProvider so useLenis() actually resolves and calls lenis.stop() instead of fighting raw wheel/touch listeners.",
        },
        {
          title: "Session-Gated Flip Handoff",
          summary:
            "Uses data-flip-id='hero-flip' and sessionStorage ('introPlayed') so repeat visits jump straight to the Hero without replaying the preloader.",
        },
        {
          title: "React Compiler Enabled",
          summary:
            "Configured reactCompiler: true in next.config.mjs alongside babel-plugin-react-compiler for automatic memoization across animated components.",
        },
      ],
      codeSnippetTitle: "components/intro/ClientLayout.jsx",
      codeSnippet: `const handleIntroComplete = () => {
    const state = Flip.getState('[data-flip-id="hero-flip"]');

    setIntroActive(false);
    gsap.set(mainAppRef.current, { opacity: 1 });

    requestAnimationFrame(() => {
        if (!state) return;

        Flip.from(state, {
            targets: '[data-flip-id="hero-flip"]',
            duration: 0.4,
            ease: 'power2.out',
            absolute: true,
            scale: true,
            onComplete: () => {
                sessionStorage.setItem('introPlayed', 'true');
                setFlipFinished(true);
            }
        });
    });
};`,
      features: [
        {
          title: "Preloader-to-Hero Flip Sequence",
          description:
            "IntroAnimation fans five roofing photos into a stack, waits for window assets at 99%, expands the final photo to full viewport, and hands off directly to the Hero slideshow via Flip.",
        },
        {
          title: "Asymmetric 12-Column Gallery",
          description:
            "components/futuristic/Projects.jsx lays out 10 field photos across mixed 16:10, 4:5, 21:9, and 3:4 spans with clipPath curtain unmasking and hover zoom.",
        },
        {
          title: "Double-Split Typography Reveals",
          description:
            "Hero.jsx double-splits headlines and side paragraphs with SplitText and gates the animation on desktop or fresh mobile loads via gsap.matchMedia().",
        },
        {
          title: "Interactive Service Tier Cards",
          description:
            "Three roofing programs with scoped GSAP contextSafe hover states lifting cards, drawing crimson borders, and shifting icons and CTA buttons.",
        },
      ],
      challenges: [
        {
          challenge:
            "Early scroll-locking relied on manual wheel/touchmove/keydown listeners while ScrollTrigger offsets drifted as lazy images and accordions resized the document.",
          solution:
            "Replaced manual listeners with ScrollLock calling lenis.stop()/start() inside LenisProvider, added ResizeObserver + window load refreshes, and double-rAF reset scroll on route mount.",
        },
        {
          challenge:
            "Git history only holds 3 commits (initial push in July 2026 plus two November 2026 fixes), so earlier pre-commit iterations aren't visible in the repo.",
          solution:
            "Both visible follow-up commits specifically addressed the Lenis scroll fix and About/ClientLayout font and styling adjustments.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "98",
          note: "Desktop · LCP 0.4s",
        },
        {
          label: "Accessibility",
          value: "95",
          note: "Best Practices 96",
        },
        {
          label: "Components",
          value: "19",
          note: "Next.js 16 + React Compiler",
        },
        {
          label: "Gallery Assets",
          value: "10",
          note: "12-column editorial grid",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — EDITORIAL GALLERY, SERVICE TIERS & WIDE REVIEWS SECTION",
      gallery: [
        {
          src: "/projectImg/kelly.webp",
          alt: "Kelly Roofing desktop hero preview",
          caption: "Hero slideshow",
        },
        {
          src: "/projectImg/kelly-roofing/shot-02.webp",
          alt: "Asymmetric Gallery section displaying residential and aerial roofing photos",
          caption: "Editorial gallery — #projects",
        },
        {
          src: "/projectImg/kelly-roofing/shot-03.webp",
          alt: "Select Work Program section with Residential Shield, Commercial Pro, and Industrial Enterprise cards",
          caption: "Service tiers — #services",
        },
        {
          src: "/projectImg/kelly-roofing/shot-04.webp",
          alt: "Dark-mode client reviews section showing verified roofing testimonials over oversized Reviews typography",
          caption: "Client testimonials",
        },
      ],
      learnings: [
        "Putting ScrollLock inside LenisProvider is a clean rule for any Lenis + preloader site — calling useLenis() outside the provider silently no-ops.",
        "Gating SplitText hero animations on desktop or fresh mobile loads avoids sluggish re-renders when mobile visitors refresh mid-session.",
        "Enabling reactCompiler: true worked cleanly alongside GSAP refs, as long as animation setup stays inside useGSAP scopes.",
      ],
    },
  },
  {
    id: "personal-blog-site",
    name: "Personal Blog Site",
    type: "Full-Stack Web Application",
    tech: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "GSAP",
      "Lenis",
      "TanStack Query",
      "Express.js",
      "Prisma",
      "PostgreSQL",
      "JWT",
    ],
    live: "https://sayeed-blogs.vercel.app/",
    frontEndCode: "https://github.com/sayeed-dev-07/top-blog-frontend.git",
    backEndCode: "https://github.com/sayeed-dev-07/TOP-BlogAPI-Backend.git",
    img: "/projectImg/topblogs.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    details: {
      headlineLead: "BUILDING A",
      headlineAccent: "full-stack",
      headlineTail: "BLOG & REST API",
      role: "Full-Stack Developer",
      timeline: "~2 Weeks (Oct 14–26)",
      year: "2026",
      status: "Shipped",
      overview: [
        "Built for The Odin Project Blog API track, this splits a Next.js 16 + React 19 frontend (JavaScript/JSX) from an Express 5 REST API backed by PostgreSQL and Prisma 7 via @prisma/adapter-pg. Public readers browse posts and comments, registered users comment and edit their own replies, and admins manage post drafting and publish states at /admin.",
        "The backend runs 16 Express route handlers across app.js, routes/post.js, and routes/comment.js, with bcryptjs password hashing (12 salt rounds), two-day JWTs verified in middlewares/jwtAuth.js, and cascading deletes on post comments. On the frontend, TanStack Query 5 handles caching and invalidation while Lenis stays locked to GSAP's ticker.",
      ],
      ideaNote:
        "Keep the publishing API decoupled from the reader UI so authentication, comment ownership, and database migrations live in their own deployable Express repository.",
      ideaBullets: [
        "Three Prisma models (User, Post, Comment) with 5 versioned PostgreSQL migrations",
        "Stateless Bearer JWT auth with admin middleware guarding post mutations",
        "Shared QueryClient (60s staleTime, 1 retry) clearing cache on logout",
        "Separate App Router route groups: (app), (auth), and (admin)",
      ],
      problem:
        "Static markdown blogs skip the harder backend pieces — user registration, role-gated writes, relational comments, and keeping client caches honest after mutations. This build wires all of those pieces end-to-end across two deployed Vercel apps.",
      stackGroups: [
        {
          category: "Frontend",
          items: [
            "Next.js 16",
            "React 19",
            "Tailwind CSS 4",
            "TanStack Query 5",
            "jwt-decode",
            "Lucide React",
          ],
        },
        {
          category: "Backend & Data",
          items: [
            "Express 5",
            "PostgreSQL",
            "Prisma 7",
            "@prisma/adapter-pg",
            "jsonwebtoken",
            "bcryptjs",
            "CORS",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "Lenis"],
        },
      ],
      architectureNote:
        "Frontend route groups isolate public pages, login/register screens, and the admin dashboard. All HTTP calls go through lib/api.js, which attaches localStorage Bearer tokens and clears expired sessions on 401 responses. On the server, requests flow from Express routers through verifyAuth and isAdmin into controllers and db/query.js.",
      architectureDecisions: [
        {
          title: "Two-Repo Vercel Split",
          summary:
            "Express exports app without calling listen() when NODE_ENV === 'production', and commits the generated Prisma client so Vercel serverless builds succeed cleanly.",
        },
        {
          title: "Route-Level Auth Gates",
          summary:
            "verifyAuth verifies the JWT signature and checks the User row still exists in PostgreSQL before attaching req.user; isAdmin rejects non-admin writes with 403.",
        },
        {
          title: "Targeted Query Invalidation",
          summary:
            "useUpdatePost writes the returned post directly into ['posts', postId] and invalidates ['posts'], while useLogout calls queryClient.clear() and dispatches auth-change.",
        },
      ],
      codeSnippetTitle: "TOP-BlogAPI-Backend/routes/post.js",
      codeSnippet: `const postRoutes = Router()

postRoutes.get('/', getAllPostControl)
postRoutes.get('/:postId', getAPostControl)

postRoutes.post('/', verifyAuth, isAdmin, createPostControl)

postRoutes.patch('/:postId', verifyAuth, isAdmin, editPostControl)
postRoutes.delete('/:postId', verifyAuth, isAdmin, deletePostControl)
postRoutes.patch('/:postId/unpublish', verifyAuth, isAdmin, unPublishPostControl)
postRoutes.patch('/:postId/publish', verifyAuth, isAdmin, publishPostControl)
postRoutes.use('/:postId/comments', commentRoute);

export { postRoutes }`,
      features: [
        {
          title: "Nested Post & Comment REST API",
          description:
            "Express Router with mergeParams: true mounts comment CRUD under /posts/:postId/comments, returning author usernames and enforcing authorId === req.user.id or admin checks on edits and deletes.",
        },
        {
          title: "JWT Session & Auth-Change Sync",
          description:
            "useLogin saves the token and fires a window 'auth-change' event so the Navbar and hooks/useCurrentUser.js stay in sync across components without a global state store.",
        },
        {
          title: "Admin Post Lifecycle Controls",
          description:
            "Protected /admin view powered by useCreatePost, useUpdatePost, useDeletePost, usePublishPost, and useUnpublishPost hooks against PostgreSQL.",
        },
        {
          title: "GSAP-Synced Lenis Scrolling",
          description:
            "providers/LenisProvider.jsx drives Lenis with gsap.ticker, observes document height via ResizeObserver, and double-rAF resets scroll position on route transitions.",
        },
      ],
      challenges: [
        {
          challenge:
            "Deploying Prisma 7 + Express 5 on Vercel hit rewrite conflicts and missing generated client files.",
          solution:
            "Committed generated/prisma into the repo, added postinstall prisma generate, removed the conflicting vercel.json rewrites, and exported app conditionally for production.",
        },
        {
          challenge:
            "Route params in publish/unpublish controllers arrived as strings while Prisma expects integer IDs, and dark mode plus mobile hover states behaved inconsistently.",
          solution:
            "Parsed postId with parseInt before querying Prisma, locked down comment ownership checks, fixed the dark-mode styling conflict, and scoped hover effects off touch screens.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "93",
          note: "Desktop · LCP 1.5s",
        },
        {
          label: "Accessibility",
          value: "96",
          note: "Best Practices 100",
        },
        {
          label: "API Handlers",
          value: "16",
          note: "Posts, comments & auth",
        },
        {
          label: "Prisma Models",
          value: "3",
          note: "5 SQL migrations",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — PUBLIC POST DETAIL, AUTH VIEW & FEED (ADMIN DASHBOARD SKIPPED: LOGIN-GATED)",
      gallery: [
        {
          src: "/projectImg/topblogs.webp",
          alt: "Personal Blog Site homepage desktop hero",
          caption: "Homepage hero",
        },
        {
          src: "/projectImg/personal-blog-site/shot-02.webp",
          alt: "Article detail page for The Messages I Never Sent with taped cover image",
          caption: "Post detail — /posts/8",
        },
        {
          src: "/projectImg/personal-blog-site/shot-03.webp",
          alt: "Login form card with username and password inputs",
          caption: "Auth screen — /login",
        },
        {
          src: "/projectImg/personal-blog-site/shot-04.webp",
          alt: "Wide three-column grid of published blog post cards",
          caption: "Published posts feed",
        },
      ],
      learnings: [
        "Right now GET /posts returns both published and unpublished rows and CORS uses the default open cors() config — tightening visibility filtering and allowed origins is the obvious next hardening step.",
        "Splitting FE and BE into separate repositories forced clear API contracts early: lib/api.js and the controller JSON shapes had to stay aligned as imgLink and publish/unpublish endpoints were added.",
        "Combining manual Lenis route resets with ScrollTrigger.clearScrollMemory('manual') avoided the scroll-jump bugs that appear when navigating between long post feeds and article pages.",
      ],
    },
  },
  {
    id: "sellora",
    name: "Sellora",
    type: "E-commerce Platform",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    live: "https://sellora-theta.vercel.app/",
    img: "/projectImg/sellora.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    details: {
      headlineLead: "BUILDING A",
      headlineAccent: "draggable",
      headlineTail: "CUSTOM APPAREL STORE",
      role: "Frontend Developer",
      timeline: "~4 Weeks (Mar 5–31)",
      year: "2026",
      status: "Shipped",
      overview: [
        "Sellora is a strict-TypeScript Next.js 16 storefront for custom-printed gloves, shirts, shoes, and jackets. Across 5 App Router routes (/, /case_study/[slug], /order, /order/[slug], and /contact) it pairs a tactile hero carousel with a tabbed product catalog, 7 real-style case studies, a 4-step order flow, and an interactive quote form.",
        "Every animation uses GSAP 3.14 — including Draggable + InertiaPlugin in components/HomePage/Slider.tsx synchronizing a main showcase track with a secondary floating hand track via gsap.quickSetter.",
      ],
      ideaNote:
        "Make browsing custom apparel and requesting a quote feel tactile and fast using static typed data modules and custom GSAP drag physics.",
      ideaBullets: [
        "Dual synchronized tracks (main-card + hand-card) driven by GSAP Draggable & InertiaPlugin",
        "Dynamic /case_study/[slug] pages with product specs, printing method, and image slider",
        "Interactive /order/[slug] quote configurator with color swatches, sizes, quantity, and modal confirmation",
        "Centralized SEO helpers in lib/seo.ts plus app/robots.ts and app/sitemap.ts",
      ],
      problem:
        "Standard apparel storefronts rely on generic horizontal sliders and dense checkout forms that make custom print specs (color, size, print method, quantity) hard to scan on smaller screens.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "react-fast-marquee",
            "React Icons",
          ],
        },
        {
          category: "Motion",
          items: ["GSAP", "@gsap/react", "Draggable", "InertiaPlugin"],
        },
      ],
      architectureNote:
        "Product, slider, feature, and case-study records live in typed modules under public/data/ (productData.ts holds 7 case studies; productsDetails.ts holds 20 catalog items). Routes generate Open Graph and canonical tags through createPageMetadata in lib/seo.ts.",
      architectureDecisions: [
        {
          title: "quickSetter Dual-Track Sync",
          summary:
            "components/HomePage/Slider.tsx pre-allocates gsap.quickSetter callbacks for card Y-offsets, overlap opacity, and scale so dragging stays fluid across both desktop and mobile tracks.",
        },
        {
          title: "Typed Static Catalog",
          summary:
            "Separating SliderData, featureData, productData (7 slugs), and productsDetails (20 items) powers dynamic /case_study/[slug] and /order/[slug] routes with zero backend overhead.",
        },
        {
          title: "Shared SEO Metadata Builder",
          summary:
            "lib/seo.ts generates consistent canonical URLs, Open Graph, Twitter cards, and robots rules (including noIndex on missing slugs) across every route.",
        },
      ],
      codeSnippetTitle: "app/case_study/[slug]/page.tsx",
      codeSnippet: `export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const data = getCaseStudy(slug);

    if (!data) {
        return createPageMetadata({
            title: "Case Study Not Found",
            description: "The case study you requested could not be found on Sellora.",
            path: \`/case_study/\${slug}\`,
            noIndex: true,
        });
    }

    return createPageMetadata({
        title: \`\${data.name} Case Study\`,
        description: getCaseStudyDescription(data),
        path: \`/case_study/\${data.slug}\`,
        image: data.productImg[0] ?? data.bgUrl ?? siteConfig.defaultImage,
        keywords: [data.name, ...data.tag, ...data.type, ...data.color, ...data.size],
        type: "article",
    });
}`,
      features: [
        {
          title: "Draggable Dual-Track Hero Slider",
          description:
            "Supports drag inertia, autoplay intervals, dot controls, and responsive slide durations between desktop and viewports under 768px.",
        },
        {
          title: "Case Study Detail Routes",
          description:
            "Each /case_study/[slug] renders a hero photo, story copy, ProductImageSlider, spec rows (Product, Color, Size, Printing Method), and a direct link into /order/[slug].",
        },
        {
          title: "Custom Quote Configurator",
          description:
            "OrderPage.tsx provides 11 color swatches, product type and size selectors, customer contact fields, and a GSAP-animated confirmation modal.",
        },
        {
          title: "Tabbed Product Lineup & Order Flow",
          description:
            "Browse Shirt, Shoes, and Jacket tabs alongside a 4-step visual order timeline from quote inquiry to approximately 2-week production.",
        },
      ],
      challenges: [
        {
          challenge:
            "Autoplay timing, slider z-index stacking, and the first-load navbar flash misbehaved across repeated mobile tests (reflected in 6 dedicated fix commits).",
          solution:
            "Split motion timing into getMotionConfig(viewportWidth), tracked active tweens with trackTweenRef, adjusted transcript z-index, and fixed the initial navbar flash.",
        },
        {
          challenge:
            "Long anchor links and the order configurator overflowed narrow screens after the initial /order launch.",
          solution:
            "Added break-all wrapping on case study links, wrapped section layouts with flex-wrap, and tightened responsive grid breakpoints across OrderPage.tsx.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "98",
          note: "Desktop · LCP 0.6s",
        },
        {
          label: "Best Practices",
          value: "100",
          note: "A11y 88 · CLS 0",
        },
        {
          label: "Catalog Items",
          value: "20",
          note: "Plus 7 case studies",
        },
        {
          label: "App Routes",
          value: "5",
          note: "Strict TypeScript",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — CASE STUDY DETAIL, CUSTOM ORDER ROUTE & WIDE PRODUCTS LINEUP",
      gallery: [
        {
          src: "/projectImg/sellora.webp",
          alt: "Sellora storefront desktop hero slider",
          caption: "Hero draggable slider",
        },
        {
          src: "/projectImg/sellora/shot-02.webp",
          alt: "Sellora case study page for Book Day Toyama with yellow banner and red color gloves slider",
          caption: "Case study — /case_study/book-day-toyama",
        },
        {
          src: "/projectImg/sellora/shot-03.webp",
          alt: "Sellora Start your order request page with Browse Products and Contact buttons",
          caption: "Order hub — /order",
        },
        {
          src: "/projectImg/sellora/shot-04.webp",
          alt: "Wide Products Lineup section showing Shirt, Shoes, and Jacket tabs above product cards",
          caption: "Products lineup section",
        },
      ],
      learnings: [
        "Using gsap.quickSetter inside Slider.tsx instead of creating fresh tweens on every drag frame kept the synchronized tracks noticeably smoother.",
        "Commit history shows how much real polish happens after the first working build: autoplay delays, navbar flashes, and flex-wrap overflow bugs took several tight passes to settle.",
        "Note on accessibility: Lighthouse scored 88 on desktop, leaving a concrete checklist item (contrast/labels) for the next refinement pass.",
      ],
    },
  },
  {
    id: "msr-portfolio",
    name: "MSR Portfolio",
    type: "Interactive Experience",
    tech: [
      "React",
      "Next.js",
      "Tailwind CSS",
      "JavaScript",
      "GSAP",
      "Lenis",
      "Axios",
      "EmailJS",
    ],
    live: "https://msr-portfolio-seven.vercel.app/",
    img: "/projectImg/msrimg.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "commercial",
    frontEndCode: "https://github.com/sayeed-dev-07/msr-portfolio-template.git",
    details: {
      headlineLead: "CRAFTING AN",
      headlineAccent: "agency",
      headlineTail: "TEMPLATE SHOWCASE",
      role: "Frontend Developer",
      timeline: "Single-day snapshot push (May 8)",
      year: "2026",
      status: "Shipped",
      overview: [
        "A creative agency portfolio template built for MSR Creation with Next.js 16, React 19, Tailwind CSS 4, GSAP 3.15, and Lenis. The home route stacks Hero, About, WorkProcess, Service, Category, and Feedback sections over a fixed-reveal hero canvas, while /works/[name] serves category-specific project galleries.",
        "All copy and media are cleanly externalized into 11 modules inside public/data/ (covering hero slides, services, work process, client feedback, marquee items, and 4 category slugs: video-editing, development, design, and branding).",
      ],
      ideaNote:
        "Structure the agency site as a data-driven template so swapping services, client quotes, and category portfolios never requires touching JSX layout files.",
      ideaBullets: [
        "8 modular sections composed cleanly in app/page.jsx",
        "11 JS data modules under public/data/ powering 4 dynamic /works/[name] routes",
        "Lenis context provider ticking through gsap.ticker with ScrollTrigger.update",
        "Animated SplitText hero slider paired with blurred preview thumbnail transitions",
      ],
      problem:
        "Agency showcase sites break down quickly when copy and project cards are hardcoded inside animated sections. Decoupling content into public/data/ lets teams update case studies and services without risking GSAP timeline regressions.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "JavaScript",
            "Tailwind CSS 4",
            "Lucide React",
            "React Icons",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "SplitText", "ScrollTrigger", "Lenis"],
        },
      ],
      architectureNote:
        "app/page.jsx arranges 8 sections from sections/ while reusable pieces (animated section headings, drawers, marquee, cards, and contact form) live under components/. Note: although the portfolio card metadata lists Axios and EmailJS, neither package appears in this repo's package.json — ContactForm.jsx currently handles submissions in local React state.",
      architectureDecisions: [
        {
          title: "11-Module Content Layer",
          summary:
            "Every section reads from public/data/ (AboutData, CategoryData, ClientFeedback, ServiceData, heroData, workProcess, etc.) for straightforward white-label reuse.",
        },
        {
          title: "Shared Lenis React Context",
          summary:
            "components/lenis/LenisScroll.jsx exposes the active Lenis instance via useLenis() so ScrollToTop and navigation components stay synchronized with ScrollTrigger.",
        },
        {
          title: "Dynamic Category Routes",
          summary:
            "app/works/[name]/page.jsx looks up slugs from categoryData.cards to render HeroSection and CardsSection for video-editing, development, design, and branding.",
        },
      ],
      codeSnippetTitle: "components/lenis/LenisScroll.jsx",
      codeSnippet: `useEffect(() => {
    const instance = new Lenis({
        duration: 1.5,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.5,
        touchMultiplier: 1.5,
        smoothTouch: true
    });

    setLenis(instance);
    instance.on('scroll', ScrollTrigger.update);

    const update = (time) => instance.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
        instance.destroy();
        gsap.ticker.remove(update);
    };
}, [setLenis]);`,
      features: [
        {
          title: "Full-Bleed Hero Slider",
          description:
            "components/hero/HeroSlider.jsx pairs cross-fading backgrounds, 5-second progress bars, blurred preview thumbnails, and SplitText line reveals waiting on document.fonts.ready.",
        },
        {
          title: "Expandable Services & Work Process",
          description:
            "High-contrast typographic rows for Video Editing & Graphics, UI/UX Design, Development, and Product Design paired with client feedback and company marquee.",
        },
        {
          title: "Category Portfolio Pages",
          description:
            "Clicking any of the 4 category cards navigates to /works/[name] with its own HeroSection and responsive card grid.",
        },
        {
          title: "Contact Form Scaffold",
          description:
            "Floating-label inputs with ScrollTrigger staggered entrance in components/footer/ContactForm.jsx, ready to wire to an email backend.",
        },
      ],
      challenges: [
        {
          challenge:
            "The repository only contains 2 commits on May 8, 2026 ('Initial commit' and 'msr code'), so no incremental bug-fix history is recorded in git.",
          solution:
            "Two real engineering items visible in code: ContactForm.jsx still logs formData to console instead of calling EmailJS/Axios, and app/works/[name]/page.jsx accesses pageData without a notFound() guard for unknown slugs.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "89",
          note: "Desktop · LCP 1.8s",
        },
        {
          label: "Accessibility",
          value: "96",
          note: "Best Practices 100",
        },
        {
          label: "Data Modules",
          value: "11",
          note: "4 category routes",
        },
        {
          label: "Components",
          value: "23",
          note: "Across 8 sections",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — SERVICES LIST, /works/development ROUTE & WIDE CATEGORY SHOWCASE",
      gallery: [
        {
          src: "/projectImg/msrimg.webp",
          alt: "MSR Portfolio hero slider desktop preview",
          caption: "Hero slider",
        },
        {
          src: "/projectImg/msr-portfolio/shot-02.webp",
          alt: "Service section displaying Video Editing & Graphis, UI/UX Design, Development, and Product Design rows",
          caption: "Services accordion — #service",
        },
        {
          src: "/projectImg/msr-portfolio/shot-03.webp",
          alt: "Development Projects dynamic category route showing multi-device mockups",
          caption: "Category route — /works/development",
        },
        {
          src: "/projectImg/msr-portfolio/shot-04.webp",
          alt: "Wide Category section featuring Video Editing card with Explore overlay",
          caption: "Category showcase — #category",
        },
      ],
      learnings: [
        "Separating 11 data files in public/data/ made building /works/[name] fast and clean, and left the template easy to hand off.",
        "Auditing the repo caught a minor typo in the Services heading ('GRAPHIS') and confirmed ContactForm.jsx is ready to connect to a real email provider.",
        "Lighthouse desktop performance came in at 89 (LCP 1.8s) — likely tied to the full-bleed hero slider images and fonts — making image compression and priority tuning the best next win.",
      ],
    },
  },
  {
    id: "animated-portfolio-2",
    name: "Animated Portfolio 2.0",
    type: "Personal Portfolio",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Lenis"],
    live: "https://sayeeed-shorif.vercel.app/",
    img: "/projectImg/portfolio-2.0.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/portfolio_2.0.git",
    details: {
      headlineLead: "STACKING",
      headlineAccent: "playful",
      headlineTail: "BRUTALIST SECTIONS",
      role: "Frontend Developer",
      timeline: "~10 Days (May 3–13)",
      year: "2026",
      status: "Shipped",
      overview: [
        "My second personal portfolio iteration built in strict TypeScript with Next.js 16, React 19, Tailwind CSS 4, @phosphor-icons/react, GSAP 3.15, and Lenis. Organized across 7 sections (home, projects, parallax break, aboutMe, Journey, Skills, and ContactMain), it leans into thick black borders, pastel card stacks, tilted tech tags, and custom illustrated stickers.",
        "A hydration-safe IntroOverlay animates expanding bracket typography ('appreciate your stopping by.' -> 'Sayeed Shorif') using SplitText character widths once per browser session.",
      ],
      ideaNote:
        "Replace a darker editorial layout with a neo-brutalist sketchbook feel — pinned file-folder project cards, popping cat stickers, and a cloud-and-ship contact footer.",
      ideaBullets: [
        "Client-only mount guard reading sessionStorage after hydration to prevent mismatch warnings",
        "Pinned desktop folder-tab project deck switching to natural vertical stacking below 768px",
        "SplitText bracket-expanding intro overlay synchronized with document.fonts.ready",
        "Illustrated Journey timeline cards documenting internships, Odin Project, and CST diploma",
      ],
      problem:
        "Session-gated intro overlays in Next.js App Router trigger React hydration mismatches if sessionStorage is checked during SSR, and pinned horizontal/stacked card decks easily trap mobile users.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "@phosphor-icons/react",
          ],
        },
        {
          category: "Motion & Scroll",
          items: ["GSAP", "@gsap/react", "SplitText", "ScrollTrigger", "Lenis"],
        },
      ],
      architectureNote:
        "app/components/PortfolioPageClient.tsx gates the page behind a mounted flag before checking sessionStorage ('portfolio-intro-played') and rendering the 7 section modules from sections/. Project entries (MSR Portfolio, AniSearch, Sellora, No Good Co.) live in public/data/projectData.ts.",
      architectureDecisions: [
        {
          title: "Hydration-Safe Intro Gate",
          summary:
            "Renders a clean bg-background div on SSR and initial client paint, reading sessionStorage inside useEffect so returning tabs skip the overlay with zero mismatch warnings.",
        },
        {
          title: "Responsive Pinned Folder Stack",
          summary:
            "Uses gsap.matchMedia() ('(min-width: 768px)') in sections/projects.tsx so desktop scrolls through pinned overlapping folder tabs while mobile renders normal stacked cards.",
        },
        {
          title: "CSS Variable Tab Offsets",
          summary:
            "ProjectCard computes each vertical tab's width offset dynamically via calc(index * var(--tab-size)) so cards fan evenly across the viewport.",
        },
      ],
      codeSnippetTitle: "app/components/PortfolioPageClient.tsx",
      codeSnippet: `useEffect(() => {
    const hasPlayedIntro = sessionStorage.getItem(INTRO_SESSION_KEY) === 'true';

    if (hasPlayedIntro) {
        setIsIntroComplete(true);
    } else {
        setShouldPlayIntro(true);
    }

    setMounted(true);
}, []);

useEffect(() => {
    if (!mounted) return;
    document.body.style.overflow = isIntroComplete ? '' : 'hidden';
    return () => { document.body.style.overflow = ''; };
}, [isIntroComplete, mounted]);`,
      features: [
        {
          title: "Expanding Bracket IntroOverlay",
          description:
            "Splits both phrases into chars, collapses widths to 0, waits for document.fonts.ready, types out and erases backwards inside crimson brackets, then slides the curtain up with expo.inOut.",
        },
        {
          title: "Pinned Folder-Tab Project Deck",
          description:
            "Each ProjectCard pairs clipPath image reveals, tilted tech pills, illustrated stickers, and a vertical writing-mode side tab linking to the live demo.",
        },
        {
          title: "Sticker-Interactive Journey Cards",
          description:
            "Hovering any of the 4 experience/education cards pops a hidden cat sticker upward behind taped card edges using GSAP overwrite: true.",
        },
        {
          title: "Illustrated Contact Footer",
          description:
            "Closes the page with oversized CONTACT typography, drifting clouds, waves, and the Going Merry illustration anchored at the bottom.",
        },
      ],
      challenges: [
        {
          challenge:
            "Pinned card stacking and scroll-trigger positions drifted when sections finished mounting, and scroll icons sat out of alignment (May 9 commits).",
          solution:
            "Added a scroll refresher, switched image reveals inside ProjectCard to reference pinnedContainer: '.projectContainer', and scoped pinning strictly to '(min-width: 768px)'.",
        },
        {
          challenge:
            "Rendering IntroOverlay before fonts resolved caused visible unstyled character jumps during width animations.",
          solution:
            "Deferred SplitText setup until document.fonts.ready and kept text refs invisible until initial widths were collapsed to 0.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "98",
          note: "Desktop · LCP 1.0s",
        },
        {
          label: "Accessibility",
          value: "91",
          note: "Best Practices 100",
        },
        {
          label: "Sections",
          value: "7",
          note: "13 UI components",
        },
        {
          label: "Projects Shown",
          value: "4",
          note: "Strict TypeScript",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — STACKED PROJECT CARD, ABOUT NOTE & WIDE CONTACT FOOTER",
      gallery: [
        {
          src: "/projectImg/portfolio-2.0.webp",
          alt: "Animated Portfolio 2.0 desktop hero preview",
          caption: "Homepage hero",
        },
        {
          src: "/projectImg/animated-portfolio-2/shot-02.webp",
          alt: "Stacked MSR Portfolio folder-tab card with tilted React, Next.js, GSAP, and Lenis tags",
          caption: "Folder-tab project deck",
        },
        {
          src: "/projectImg/animated-portfolio-2/shot-03.webp",
          alt: "Coral About Me section with taped sketchbook card and illustrated stars and birds",
          caption: "About Me — #about",
        },
        {
          src: "/projectImg/animated-portfolio-2/shot-04.webp",
          alt: "Wide Contact section with clouds, ocean waves, island, and illustrated pirate ship",
          caption: "Contact footer — #contact",
        },
      ],
      learnings: [
        "Setting pinnedContainer: '.projectContainer' on nested ScrollTriggers inside a pinned deck was essential — without it, clipPath reveals fired way too early.",
        "Building the entire second portfolio in 10 days proved how reusable a solid GSAP + Lenis mental model becomes after shipping earlier sites.",
        "Blank-screen mount guards fix hydration warnings cleanly, though switching to a CSS-hidden overlay or instant static shell improves perceived initial paint (and Lighthouse perf/SEO).",
      ],
    },
  },
  {
    id: "animated-portfolio",
    name: "Animated Portfolio",
    type: "Personal Portfolio",
    tech: [
      "React",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "GSAP",
      "Framer Motion",
      "Lenis",
    ],
    live: "https://sayeed-portfolio.vercel.app/",
    img: "/projectImg/portfolio.webp",
    heroImg: "/projectTop/img9.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/portfolio-sayeed.git",
    details: {
      headlineLead: "BUILDING MY",
      headlineAccent: "first",
      headlineTail: "MOTION PORTFOLIO",
      role: "Frontend Developer",
      timeline: "Feb 14 – Apr 19, 2026 (~9 Weeks)",
      year: "2026",
      status: "Shipped",
      overview: [
        "My first full GSAP-choreographed portfolio, built over 36 commits with Next.js 16, React 19, strict TypeScript, Tailwind CSS 4, Framer Motion 12, GSAP 3.14, and Lenis. It transitions across organic SVG wave dividers between the Hero, pinned Projects list (6 builds), sticky PhotoGallery parallax, About & Education, Skills playground, and Contact sections.",
        "Almost every section experiments with a distinct motion technique: SplitText hero character flips, pinned pill navigation, scrubbed word-by-word color reveals, scattered SVG letter assembly, and playful anime-inspired sticker swaps.",
      ],
      ideaNote:
        "Learn GSAP ScrollTrigger, SplitText, and Lenis synchronization hands-on by turning every portfolio band into a distinct visual experiment.",
      ideaBullets: [
        "Pinned left project index expanding active pill titles via ScrollTrigger callbacks",
        "Desktop-only scrubbed SplitText word-color reveal in TextColorReveal.tsx",
        "Scattered About SVG letter paths snapping back with back.out(2) easing",
        "Sticky parallax PhotoGallery unsticking cleanly when the divider enters view",
      ],
      problem:
        "Stacking pinned sections, sticky parallax galleries, wave SVG transitions, and locked hero intros on a single page introduces pin-anticipation jumps, animation jitter, and scroll conflicts if triggers aren't scoped and reverted carefully.",
      stackGroups: [
        {
          category: "Core & UI",
          items: [
            "Next.js 16",
            "React 19",
            "TypeScript (strict)",
            "Tailwind CSS 4",
            "React Icons",
          ],
        },
        {
          category: "Motion & Scroll",
          items: [
            "GSAP",
            "@gsap/react",
            "SplitText",
            "ScrollTrigger",
            "Framer Motion",
            "Lenis",
          ],
        },
      ],
      architectureNote:
        "app/page.tsx composes the full vertical canvas directly while domain folders under components/ (Hero, Project, AboutMe, Skills, contactSection, normalComponents) hold the interactive pieces. Six projects and gallery/skill datasets live in public/data/.",
      architectureDecisions: [
        {
          title: "Media-Matched Scrub Reveals",
          summary:
            "TextColorReveal.tsx wraps SplitText scrubbing in gsap.matchMedia('(min-width: 1024px)') so smaller screens read full-contrast black text without scroll-scrubbing overhead.",
        },
        {
          title: "Callback-Driven Project Pills",
          summary:
            "ProjectCard fires onEnter/onEnterBack at viewport center to update activeIndex, while ProjectsWrapper pins the left sidebar and expands the active pill label.",
        },
        {
          title: "Lenis-Locked Hero Intro",
          summary:
            "The hero timeline calls lenis?.stop() onStart and lenis?.start() onComplete after SplitText rotates and lifts the title lines into place.",
        },
      ],
      codeSnippetTitle: "components/AboutMeComponents/TextColorReveal.tsx",
      codeSnippet: `mm.add('(min-width: 1024px)', () => {
    const splitText = new SplitText(textContainer.current, { type: 'words' });
    gsap.set(splitText.words, { willChange: 'color' });

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: textContainer.current,
            start: 'top 80%',
            end: 'top 20%',
            scrub: 0.5,
        }
    });

    tl.to(splitText.words, {
        color: '#000',
        stagger: 0.1,
        ease: 'none',
    });

    return () => { tl.kill(); splitText.revert(); };
});`,
      features: [
        {
          title: "Pinned Project Index & 6 Cards",
          description:
            "Showcases AniSearch, Sellora, Spylt, No Good Co., Sheltr, and ZenManga with rotating scale-in ScrollTrigger entrances and expanding numbered pills (01–06).",
        },
        {
          title: "Scrubbed Word-Color Biography",
          description:
            "Transitions biography text from muted ink to solid black word-by-word as you scroll past the portrait frame on desktop.",
        },
        {
          title: "Skills Playground Board",
          description:
            "Interactive bento cards grouping Frontend, Motion, Creative, and Engineering skills with comfort bars and playful sticker accents.",
        },
        {
          title: "Layered SVG Wave & Parallax Transitions",
          description:
            "Custom Bezier SVG dividers bridge sage green (#84a98c), warm parchment (#e2d7a8), and cream sections over a sticky PhotoGallery.",
        },
      ],
      challenges: [
        {
          challenge:
            "Early builds hit anticipatePin jumps, scroll unlocking bugs during the hero intro, and jittery parallax frames.",
          solution:
            "Git commits on Feb 17, Feb 21, Feb 24, and Apr 19 show setting anticipatePin: 0, locking Lenis until hero completion, adding scrub smoothing, and refactoring GSAP animations for lower repaint cost.",
        },
        {
          challenge:
            "Scattering SVG letters and running SplitText before font metrics settled produced misaligned words and jumps.",
          solution:
            "Wrapped hero SplitText initialization inside document.fonts.ready and kept headings invisible until splitting finished.",
        },
      ],
      metrics: [
        {
          label: "Lighthouse Perf",
          value: "99",
          note: "Desktop · LCP 0.8s",
        },
        {
          label: "Best Practices",
          value: "100",
          note: "A11y 89 · TBT 0ms",
        },
        {
          label: "Components",
          value: "24",
          note: "Strict TypeScript",
        },
        {
          label: "Projects Listed",
          value: "6",
          note: "36 git commits",
        },
      ],
      galleryCaption:
        "LIVE CAPTURES — PINNED PROJECTS, SCRUBBED ABOUT BIO & WIDE SKILLS PLAYGROUND",
      gallery: [
        {
          src: "/projectImg/portfolio.webp",
          alt: "Animated Portfolio v1 desktop hero preview",
          caption: "Hero intro",
        },
        {
          src: "/projectImg/animated-portfolio/shot-02.webp",
          alt: "Sage green Projects section with pinned numbered pills 01-06 and AniSearch card",
          caption: "Pinned projects deck",
        },
        {
          src: "/projectImg/animated-portfolio/shot-03.webp",
          alt: "Parchment About Me section with portrait and scrubbed word-by-word biography text",
          caption: "About Me — #AboutSection",
        },
        {
          src: "/projectImg/animated-portfolio/shot-04.webp",
          alt: "Wide Skills And Tech I Know playground showing Frontend bento card and tool tiles",
          caption: "Skills playground — #SkillsSection",
        },
      ],
      learnings: [
        "Building v1 taught me how quickly un-scoped GSAP timelines pile up — the scattered-letter About animation still calls setInterval without cleanup, which I fixed cleanly in later portfolios.",
        "Always check contrast on scroll-scrubbed text and decorative labels: Lighthouse Accessibility landed at 89 on desktop, partly from muted mid-reveal text.",
        "Wrapping SplitText inside document.fonts.ready and pairing it with matchMedia made the jump straight to v2.0 and this current portfolio much cleaner.",
      ],
    },
  },
];

export function getProjectById(id: string): ProjectItem | undefined {
  return projectsData.find((p) => p.id === id);
}

export function getNextProject(id: string): ProjectItem {
  const index = projectsData.findIndex((p) => p.id === id);
  return projectsData[(index + 1) % projectsData.length];
}

export default projectsData;
