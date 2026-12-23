import type { Metadata } from "next";
import localFont from "next/font/local";
import CursorBall from "@/components/CursorBall";
import Navbar from "@/components/Navbar";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";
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
        className={`${social.variable} ${helvetica.variable} ${impact.variable} min-h-full flex flex-col bg-spring text-ink font-helvetica antialiased`}
      >
        <CursorBall />
        <Preloader />
        <Navbar />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
