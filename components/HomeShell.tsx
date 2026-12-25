"use client";

import { useCallback, useState } from "react";
import {
  FooterRevealSpacer,
  FooterRevealText,
} from "@/components/FooterReveal";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Preloader from "@/components/Preloader";
import SmoothScroll from "@/components/SmoothScroll";

interface HomeShellProps {
  children: React.ReactNode;
}

export default function HomeShell({ children }: HomeShellProps) {
  const [preloaderDone, setPreloaderDone] = useState(false);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  return (
    <>
      <Preloader onComplete={handlePreloaderComplete} />
      <Navbar />
      <FooterRevealText />
      <SmoothScroll>
        <main className="relative z-10 flex flex-col bg-spring">
          <Hero startAnimation={preloaderDone} />
          {children}
        </main>
        <FooterRevealSpacer />
      </SmoothScroll>
    </>
  );
}
