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
  /** Sample folder tree or snippet shown in the dark code card */
  codeSnippetTitle: string;
  codeSnippet: string;
  /** Numbered feature list */
  features: ProjectFeature[];
  /** Real-world engineering challenges & how they were solved */
  challenges: ProjectChallenge[];
  /** Placeholder metrics (replace with real numbers later) */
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
  projectType: string;
  details: ProjectDetails;
}

// Dummy case-study helper data — replace individual fields with real project details later
const buildDummyDetails = (
  project: Omit<ProjectItem, "details">,
  overrides: Partial<ProjectDetails> = {}
): ProjectDetails => {
  const defaultStack: StackGroup[] = [
    {
      category: "Frontend & UI",
      items: project.tech.filter((t) =>
        [
          "React",
          "Next.js",
          "TypeScript",
          "JavaScript",
          "Tailwind CSS",
          "Radix UI",
          "shadcn/ui",
          "Styled Components",
        ].includes(t)
      ),
    },
    {
      category: "Motion & Scroll",
      items: project.tech.filter((t) =>
        ["GSAP", "Framer Motion", "Lenis"].includes(t)
      ),
    },
    {
      category: "State & Data",
      items: project.tech.filter((t) =>
        [
          "TanStack Query",
          "Zustand",
          "Axios",
          "EmailJS",
          "Express.js",
          "Prisma",
          "PostgreSQL",
          "JWT",
        ].includes(t)
      ),
    },
  ].filter((g) => g.items.length > 0);

  return {
    headlineLead: "BUILDING",
    headlineAccent: project.name.toLowerCase(),
    headlineTail: "FROM SCRATCH",
    role: "Full-Stack Developer",
    timeline: "3 Weeks (Dummy)",
    year: "2025",
    status: "Shipped",
    overview: [
      `${project.name} is a ${project.type.toLowerCase()} focused on crisp typography, responsive layout architecture, and smooth client-side interactions. Replace this dummy summary with the real story behind why you built it and who uses it.`,
      "I owned the build end-to-end — from component architecture and state management to animation choreography, performance tuning, and production deployment.",
    ],
    ideaNote: `Initial engineering goal for ${project.name}: ship a fast, maintainable interface that feels tactile on both desktop and mobile without sacrificing accessibility or bundle size.`,
    ideaBullets: [
      "Component-driven architecture with reusable layout primitives",
      "GPU-composited animations that respect prefers-reduced-motion",
      "Predictable state flow and clean API / data boundaries",
      "Mobile-first responsiveness verified across key breakpoints",
    ],
    problem:
      "Most portfolio and demo builds either feel static and forgettable or overload the browser with heavy effects that tank scroll performance. This placeholder section is where you describe the exact user or technical problem this project solved.",
    stackGroups:
      defaultStack.length > 0
        ? defaultStack
        : [{ category: "Core Stack", items: project.tech }],
    architectureNote:
      "Structured around modular feature folders, typed data contracts, and isolated animation logic so UI markup stays easy to read and extend.",
    architectureDecisions: [
      {
        title: "Modular Feature Structure",
        summary:
          "Separated data, UI primitives, and scroll/motion hooks so changes in one section never leak side effects elsewhere.",
      },
      {
        title: "Compositor-First Motion",
        summary:
          "Animated only transform and opacity properties with proper GSAP cleanup contexts to hold a steady 60fps.",
      },
      {
        title: "Responsive Asset Strategy",
        summary:
          "Optimized WebP imagery with explicit aspect ratios and responsive sizes to eliminate cumulative layout shift.",
      },
    ],
    codeSnippetTitle: `${project.id}/structure.txt (dummy)`,
    codeSnippet: `${project.id}/
├── app/
│   ├── layout.tsx          # Fonts, metadata & shell
│   └── page.tsx            # Route composition
├── components/
│   ├── Hero.tsx            # Above-the-fold entry
│   ├── FeatureSection.tsx  # Core interactive UI
│   └── ui/                 # Reusable primitives
├── lib/
│   └── api.ts              # Fetch helpers & types
└── public/
    └── images/             # Optimized WebP assets`,
    features: [
      {
        title: "Responsive Editorial Layout",
        description:
          "Fluid typography and grid rhythm adapting cleanly from narrow mobile viewports up to wide desktop monitors.",
      },
      {
        title: "Interactive Motion System",
        description:
          "Purposeful hover states, scroll reveals, and transition timing tuned for responsiveness rather than distraction.",
      },
      {
        title: "Clean Component Architecture",
        description:
          "Reusable, typed components designed so adding new pages, sections, or data entries stays friction-free.",
      },
      {
        title: "Production Polish & Deployment",
        description:
          "SEO metadata, semantic HTML landmarks, keyboard focus styles, and automated deploy pipeline.",
      },
    ],
    challenges: [
      {
        challenge:
          "Keeping scroll-triggered animations smooth while images and custom fonts load asynchronously.",
        solution:
          "Reserved explicit aspect ratios for every media slot and refreshed ScrollTrigger positions after fonts and images settle.",
      },
      {
        challenge:
          "Balancing rich desktop interactions with natural scrolling on touch devices and compact screens.",
        solution:
          "Scoped heavier scroll choreography with matchMedia so touch devices use native scrolling and lightweight transitions.",
      },
    ],
    metrics: [
      {
        label: "Lighthouse Perf",
        value: "96",
        note: "Dummy placeholder",
      },
      {
        label: "First Load",
        value: "1.1s",
        note: "Dummy placeholder",
      },
      {
        label: "Responsive Views",
        value: "100%",
        note: "Mobile to 4K",
      },
      {
        label: "Stack Tools",
        value: `${project.tech.length}+`,
        note: "Core technologies",
      },
    ],
    galleryCaption:
      "PREVIEW GALLERY — DUMMY PLACEHOLDER SHOTS (SWAP WITH REAL FEATURE SCREENSHOTS LATER)",
    gallery: [
      {
        src: project.img,
        alt: `${project.name} primary preview`,
        caption: "Primary desktop view",
      },
      {
        src: "/projectImg/anisearch.webp",
        alt: "Placeholder UI shot — replace with real screenshot",
        caption: "Dummy shot 02 — swap later",
      },
      {
        src: "/projectImg/sellora.webp",
        alt: "Placeholder UI shot — replace with real screenshot",
        caption: "Dummy shot 03 — swap later",
      },
      {
        src: "/projectImg/msrimg.webp",
        alt: "Placeholder UI shot — replace with real screenshot",
        caption: "Dummy wide shot 04 — swap later",
      },
    ],
    learnings: [
      "Replace this with the real engineering lessons from building this project — what broke first, which assumption turned out wrong, and what made the biggest difference in the final build.",
      "Documenting trade-offs right after shipping makes future refactors faster and gives interviewers and clients a clear view of how you actually think through code.",
      "Shipping the rough working version early, then iterating on motion, edge cases, and polish beat trying to design everything upfront.",
    ],
    ...overrides,
  };
};

const BASE_PROJECTS: Omit<ProjectItem, "details">[] = [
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
    projectType: "personal",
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
    img: "/projectImg/anisearch.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/anime-vault-nextjs-ts.git",
  },
  {
    id: "kelly-roofing",
    name: "Kelly Roofing",
    type: "Corporate Site",
    tech: ["React", "Next.js", "Tailwind CSS", "JavaScript", "GSAP", "Lenis"],
    live: "https://kelly-roofing-umber.vercel.app/",
    img: "/projectImg/kelly.webp",
    projectType: "commercial",
    frontEndCode: "https://github.com/sayeed-dev-07/kelly-client.git",
  },
  {
    id: "sellora",
    name: "Sellora",
    type: "E-commerce Platform",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP"],
    live: "https://sellora-theta.vercel.app/",
    img: "/projectImg/sellora.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/sellora.git",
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
    projectType: "commercial",
    frontEndCode: "https://github.com/sayeed-dev-07/msr-portfolio-template.git",
  },
  {
    id: "no-good-co",
    name: "No Good Co.",
    type: "Corporate Site",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Lenis"],
    live: "https://no-good-co.vercel.app/",
    img: "/projectImg/nogood.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/no-good-co.git",
  },
  {
    id: "animated-portfolio-2",
    name: "Animated Portfolio 2.0",
    type: "Personal Portfolio",
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP", "Lenis"],
    live: "https://sayeeed-shorif.vercel.app/",
    img: "/projectImg/portfolio-2.0.webp",
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/portfolio_2.0.git",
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
    projectType: "personal",
    frontEndCode: "https://github.com/sayeed-dev-07/portfolio-sayeed.git",
  },
];

// Tailored dummy overrides on the first two projects to demonstrate richer developer copy
const DETAIL_OVERRIDES: Record<string, Partial<ProjectDetails>> = {
  "personal-blog-site": {
    headlineLead: "ENGINEERING A",
    headlineAccent: "full-stack",
    headlineTail: "PUBLISHING PLATFORM",
    role: "Full-Stack Developer",
    timeline: "4 Weeks (Dummy)",
    overview: [
      "A complete full-stack blog platform with a decoupled Express REST API, PostgreSQL database managed through Prisma ORM, and JWT-authenticated publishing workflow paired with a fast Next.js frontend.",
      "This copy is dummy placeholder text structured for a developer case study — swap in your real traffic, writing workflow, and architectural notes whenever you're ready.",
    ],
    codeSnippetTitle: "api/posts.controller.ts (dummy)",
    codeSnippet: `export async function getPublishedPosts(req: Request, res: Response) {
  const page = Number(req.query.page ?? 1);
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * 10,
    take: 10,
    select: { id: true, title: true, slug: true, createdAt: true },
  });

  res.json({ data: posts, page });
}`,
    features: [
      {
        title: "JWT Authentication & Protected Routes",
        description:
          "Stateless token auth separating public reader views from admin drafting, editing, and publish endpoints.",
      },
      {
        title: "Relational Schema with Prisma & PostgreSQL",
        description:
          "Normalized tables for users, posts, and comments with indexed slug lookups and safe migrations.",
      },
      {
        title: "Cached Queries via TanStack Query",
        description:
          "Background revalidation, optimistic UI feedback, and clean loading/error boundaries across feeds.",
      },
      {
        title: "Smooth Editorial Reading Experience",
        description:
          "GSAP transitions and Lenis smooth scroll paired with high-contrast, distraction-free article typography.",
      },
    ],
    metrics: [
      { label: "API Response", value: "~42ms", note: "Dummy p95" },
      { label: "Lighthouse", value: "97", note: "Dummy score" },
      { label: "Endpoints", value: "14+", note: "REST routes" },
      { label: "Repos", value: "2", note: "FE + BE split" },
    ],
  },
  anisearch: {
    headlineLead: "SEARCHING",
    headlineAccent: "thousands",
    headlineTail: "OF TITLES INSTANTLY",
    role: "Frontend Developer",
    timeline: "3 Weeks (Dummy)",
    overview: [
      "AniSearch is a fast, TypeScript-first anime discovery app combining debounced live search, layered filtering, persistent state with Zustand, and TanStack Query caching for instant repeat lookups.",
      "Replace this dummy overview with your real API source, favorite feature, and what inspired the interface.",
    ],
    codeSnippetTitle: "hooks/useAnimeSearch.ts (dummy)",
    codeSnippet: `export function useAnimeSearch(query: string, filters: FilterState) {
  return useQuery({
    queryKey: ["anime-search", query.trim(), filters],
    queryFn: ({ signal }) => fetchAnimeList({ query, filters, signal }),
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
  });
}`,
    features: [
      {
        title: "Instant Cached Filtering",
        description:
          "Query keys combine search terms and filter facets so switching back to prior views resolves from cache.",
      },
      {
        title: "Global Watchlist State (Zustand)",
        description:
          "Lightweight store with zero boilerplate keeping saved titles, view modes, and filters in sync.",
      },
      {
        title: "Accessible Primitives",
        description:
          "Built with Radix UI and shadcn/ui patterns for keyboard navigation, dialogs, and screen-reader support.",
      },
      {
        title: "Dual Motion Polish",
        description:
          "GSAP handles scroll choreography while Framer Motion drives snappy layout and tab state transitions.",
      },
    ],
    metrics: [
      { label: "Search Feel", value: "<120ms", note: "Dummy cached" },
      { label: "Lighthouse", value: "95", note: "Dummy score" },
      { label: "Type Safety", value: "100%", note: "Strict TS" },
      { label: "UI Primitives", value: "18+", note: "Dummy count" },
    ],
  },
};

const projectsData: ProjectItem[] = BASE_PROJECTS.map((project) => ({
  ...project,
  details: buildDummyDetails(project, DETAIL_OVERRIDES[project.id]),
}));

export function getProjectById(id: string): ProjectItem | undefined {
  return projectsData.find((p) => p.id === id);
}

export function getNextProject(id: string): ProjectItem {
  const index = projectsData.findIndex((p) => p.id === id);
  return projectsData[(index + 1) % projectsData.length];
}

export default projectsData;
