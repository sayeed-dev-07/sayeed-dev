interface OverlayWord {
  id: string;
  src: string;
  alt: string;
  /** Exact SVG viewBox aspect ratio (width / height) */
  aspectClass: string;
  /** Responsive placement & size preserving balanced marker letter height across viewports */
  positionClass: string;
  /** Resting organic tilt in degrees */
  rotate: number;
}

const BG_ROW_COUNT_DESKTOP = 6;
const BG_ROW_COUNT_TABLET_EXTRA = 2;
const BG_ROW_COUNT_MOBILE_EXTRA = 4;

const OVERLAY_WORDS: OverlayWord[] = [
  {
    id: "failure",
    src: "/logo/failure.svg",
    alt: "Failure",
    aspectClass: "aspect-[178.88/43.61]",
    positionClass:
      "top-[7%] left-[4%] w-[clamp(145px,44vw,220px)] sm:top-[13%] sm:left-[5%] sm:w-[clamp(200px,30vw,500px)] lg:top-[14%] lg:left-[5%]",
    rotate: -8,
  },
  {
    id: "gallery",
    src: "/logo/gallery.svg",
    alt: "Gallery",
    aspectClass: "aspect-[187.35/54.20]",
    positionClass:
      "top-[27%] right-[4%] w-[clamp(155px,46vw,230px)] sm:top-[20%] sm:right-[6%] sm:w-[clamp(215px,33vw,540px)] lg:top-[21%] lg:right-[6%]",
    rotate: -2,
  },
  {
    id: "museum",
    src: "/logo/museum.svg",
    alt: "Museum",
    aspectClass: "aspect-[223.05/34.89]",
    positionClass:
      "top-[53%] left-[4%] w-[clamp(180px,54vw,265px)] sm:top-auto sm:bottom-[19%] sm:left-[5%] sm:w-[clamp(245px,39.5vw,660px)] lg:bottom-[19%] lg:left-[6%]",
    rotate: -6,
  },
  {
    id: "trying",
    src: "/logo/trying.svg",
    alt: "Trying?",
    aspectClass: "aspect-[191.67/52.52]",
    positionClass:
      "top-[72%] right-[4%] w-[clamp(155px,46vw,230px)] sm:top-auto sm:bottom-[12%] sm:right-[6%] sm:w-[clamp(210px,32vw,535px)] lg:bottom-[13%] lg:right-[6%]",
    rotate: 4,
  },
];

const getMaskStyle = (src: string): React.CSSProperties => ({
  WebkitMaskImage: `url("${src}")`,
  maskImage: `url("${src}")`,
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
  WebkitMaskSize: "contain",
  maskSize: "contain",
  WebkitMaskPosition: "center",
  maskPosition: "center",
});

export default function QuotesLastSection() {
  const totalRows =
    BG_ROW_COUNT_DESKTOP +
    BG_ROW_COUNT_TABLET_EXTRA +
    BG_ROW_COUNT_MOBILE_EXTRA;

  return (
    <section
      id="quotes-last"
      data-cursor-color="cinnabar"
      aria-label="Closing statement"
      className="relative flex w-full items-center justify-center overflow-hidden bg-spring py-6 sm:py-8 lg:py-10"
    >
      {/* Repeated handwritten ink background rows (quotes_last.svg) — fits full width on all screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none flex w-full select-none flex-col items-center justify-center px-2 sm:px-4 lg:px-6"
      >
        {Array.from({ length: totalRows }, (_, idx) => {
          const visibilityClass =
            idx >= BG_ROW_COUNT_DESKTOP + BG_ROW_COUNT_TABLET_EXTRA
              ? "block sm:hidden"
              : idx >= BG_ROW_COUNT_DESKTOP
                ? "block lg:hidden"
                : "block";

          return (
            <div
              key={idx}
              style={getMaskStyle("/logo/quotes_last.svg")}
              className={`aspect-[810.35/75.60] w-full shrink-0 bg-ink ${visibilityClass} -my-[0.5vw] sm:-my-[0.65vw]`}
            />
          );
        })}
      </div>

      {/* Oversized tilted cinnabar SVG words layered statically over the background wall */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {OVERLAY_WORDS.map((word) => (
          <div
            key={word.id}
            style={{ transform: `rotate(${word.rotate}deg)` }}
            className={`absolute ${word.positionClass}`}
          >
            <div
              role="img"
              aria-label={word.alt}
              data-cursor-color="cobalt"
              style={getMaskStyle(word.src)}
              className={`pointer-events-auto w-full bg-cinnabar ${word.aspectClass}`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
