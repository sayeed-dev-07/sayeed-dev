const SECTIONS = [
  {
    id: "spring",
    label: "Spring + Ink Cursor",
    bgClass: "bg-spring text-ink",
    cursorProp: { "data-cursor-color": "ink" },
    badge: 'data-cursor-color="ink"',
    fontClass: "font-impact",
    title: "Move around & click to bounce.",
    copy: "Built with gsap.quickTo for the lead ball, a frame-rate independent ticker trail, and CSS variable transitions for smooth section colors.",
  },
  {
    id: "cinnabar",
    label: "Cinnabar + Spring Cursor",
    bgClass: "bg-cinnabar text-spring",
    cursorProp: { "data-cursor-color": "spring" },
    badge: 'data-cursor-color="spring"',
    fontClass: "font-helvetica",
    title: "Smooth crossfading between sections.",
    copy: "The lead ball, trail ribbon, and click ripple ring all transition color smoothly on both mouse move and scroll.",
  },
  {
    id: "cherub",
    label: "Cherub + Cobalt Cursor",
    bgClass: "bg-cherub text-cobalt cursor-color-cobalt",
    cursorProp: {},
    badge: 'className="cursor-color-cobalt"',
    fontClass: "font-social",
    title: "Works with Tailwind v4 classes too.",
    copy: "Use cursor-color-* utilities or data-cursor-color attributes — both inherit naturally through the DOM tree.",
  },
  {
    id: "sail",
    label: "Sail + Cinnabar Cursor",
    bgClass: "bg-sail text-ink cursor-color-cinnabar",
    cursorProp: {},
    badge: 'className="cursor-color-cinnabar"',
    fontClass: "font-impact",
    title: "ABC Social Mono, Helvetica Now & Impact.",
    copy: "All fonts and colors live in app/globals.css inside Tailwind v4 @theme so font-social, font-helvetica, font-impact, bg-sail, and text-cobalt work out of the box.",
  },
  {
    id: "ink",
    label: "Ink + Marigold Cursor",
    bgClass: "bg-ink text-spring",
    cursorProp: { "data-cursor-color": "marigold" },
    badge: 'data-cursor-color="marigold"',
    fontClass: "font-helvetica",
    title: "Marigold on Ink.",
    copy: "Secondary tones grey (#6b6862) and grey-soft (#a09c92) are also registered in @theme.",
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-col">
      {SECTIONS.map((section) => (
        <section
          key={section.id}
          {...section.cursorProp}
          className={`flex min-h-[70vh] flex-col justify-between p-8 md:p-16 ${section.bgClass}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-social text-xs uppercase tracking-widest opacity-80">
              {section.label}
            </span>
            <code className="rounded-full border border-current/25 px-3 py-1 font-social text-xs">
              {section.badge}
            </code>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className={`${section.fontClass} text-4xl leading-tight md:text-7xl`}>
              {section.title}
            </h1>
            <p className="max-w-xl font-helvetica text-base opacity-85 md:text-lg">
              {section.copy}
            </p>

            <div>
              <p className="uppercase font-helvetica">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsam architecto tenetur voluptatem.</p>
              <p className="uppercase font-social">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsam architecto tenetur voluptatem.</p>
              <p className="uppercase font-impact text-4xl">Lorem ipsum dolor sit amet consectetur adipisicing elit. Ipsam architecto tenetur voluptatem.</p>

            </div>
          </div>
        </section>
      ))}
    </main>
  );
}
