import type { Metadata, Viewport } from "next";
import { Caveat, Homemade_Apple, Shadows_Into_Light } from "next/font/google";
import localFont from "next/font/local";
import CursorBall from "@/components/CursorBall";
import InteractionSounds from "@/components/InteractionSounds";
import "./globals.css";

const social = localFont({
  variable: "--font-social",
  src: "../public/fonts/ABCSocialMono-Regular.woff2",
});

const helvetica = localFont({
  variable: "--font-helvetica",
  src: "../public/fonts/HelveticaNowText-Regular.woff2",
});

const impact = localFont({
  variable: "--font-impact",
  src: "../public/fonts/Impact.woff2",
});

const script = Homemade_Apple({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

const hand = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hand",
  display: "swap",
});

const note = Shadows_Into_Light({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-note",
  display: "swap",
});

const SITE_URL = "https://sayeedshorif.vercel.app";
const SITE_TITLE = "Sayeed Shorif — Full-Stack Next.js, PERN & AI Developer";
const SITE_DESCRIPTION =
  "Personal portfolio of Sayeed Shorif, a full-stack Next.js, PERN stack (PostgreSQL, Express, React, Node.js), and AI developer building fast, thoughtful web apps with smooth motion and clean interfaces.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Sayeed Shorif",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Sayeed Shorif Portfolio",
  authors: [{ name: "Sayeed Shorif", url: SITE_URL }],
  creator: "Sayeed Shorif",
  publisher: "Sayeed Shorif",
  category: "technology",
  keywords: [
    "Sayeed Shorif",
    "sayeed-dev",
    "Full-Stack Developer",
    "Next.js Developer",
    "PERN Stack Developer",
    "AI Developer",
    "React Developer",
    "TypeScript",
    "PostgreSQL",
    "Prisma",
    "Express.js",
    "Node.js",
    "Tailwind CSS",
    "GSAP",
    "Web Animation",
    "Portfolio",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Sayeed Shorif",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/images/hero.webp",
        alt: "Sayeed Shorif — Full-Stack Next.js, PERN & AI Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@ShorifSaye76262",
    images: ["/images/hero.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f3e9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${social.variable} ${helvetica.variable} ${impact.variable} ${script.variable} ${hand.variable} ${note.variable} min-h-full flex flex-col bg-spring text-ink font-helvetica antialiased`}
      >
        <CursorBall />
        <InteractionSounds />
        {children}
      </body>
    </html>
  );
}
