"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  getActiveLenisInstance,
  refreshLenisMeasurements,
  scrollDocumentToHash,
} from "@/components/motion/SmoothScrollProvider";

export function LenisRouteSync() {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = getActiveLenisInstance();
    refreshLenisMeasurements(lenis);

    const hash = window.location.hash;
    if (!hash) return;

    const timeouts: number[] = [];
    const attemptScroll = (immediate: boolean) => {
      scrollDocumentToHash(hash, { immediate });
    };

    attemptScroll(true);
    for (const delay of [120, 320, 720, 1200]) {
      timeouts.push(
        window.setTimeout(() => {
          refreshLenisMeasurements(getActiveLenisInstance());
          attemptScroll(delay >= 720);
        }, delay)
      );
    }

    return () => {
      for (const id of timeouts) {
        window.clearTimeout(id);
      }
    };
  }, [pathname]);

  return null;
}