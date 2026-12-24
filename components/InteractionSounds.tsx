"use client";

import { useEffect } from "react";
import { playUiSound, unlockUiAudio } from "@/lib/ui-sounds";

export default function InteractionSounds() {
  useEffect(() => {
    const onPointerDown = () => unlockUiAudio();
    const onClick = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("[data-custom-sound]")) return;
      playUiSound("click");
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
