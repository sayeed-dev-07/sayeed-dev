import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "sayeed-dev",
  description: "Personal portfolio",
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
