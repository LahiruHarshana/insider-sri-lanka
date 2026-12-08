"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_OFFSET = 72;

interface SmoothScrollProviderProps {
  children: ReactNode;
}

function scrollToHashElement(
  lenis: Lenis | null,
  hash: string,
  options?: { immediate?: boolean }
) {
  if (!hash || hash === "#") return false;

  const destination = document.querySelector(hash);
  if (!(destination instanceof HTMLElement)) return false;

  const top =
    destination.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;

  if (lenis) {
    lenis.scrollTo(top, {
      duration: options?.immediate ? 0 : 1.05,
      force: true,
    });
  } else {
    window.scrollTo({
      top,
      behavior: options?.immediate ? "auto" : "smooth",
    });
  }

  return true;
}

export function refreshLenisMeasurements(lenis: Lenis | null) {
  lenis?.reset();
  lenis?.resize();
  ScrollTrigger.refresh();
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
      stopInertiaOnNavigate: true,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest(
        "a[href*='#']"
      ) as HTMLAnchorElement | null;
      if (!target) return;

      const rawHref = target.getAttribute("href");
      if (!rawHref || rawHref === "#") return;

      let url: URL;
      try {
        url = new URL(rawHref, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname) return;
      if (!url.hash) return;

      const currentUrl = new URL(window.location.href);
      if (url.search !== currentUrl.search) return;

      event.preventDefault();
      scrollToHashElement(lenis, url.hash);
      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, "", nextUrl);
    };

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            lenis.resize();
            ScrollTrigger.refresh();
          })
        : null;

    resizeObserver?.observe(document.documentElement);
    resizeObserver?.observe(document.body);

    const handleRefresh = () => {
      refreshLenisMeasurements(lenis);
    };

    document.addEventListener("click", handleAnchorClick);
    window.addEventListener("load", handleRefresh);

    const refreshTimeout = window.setTimeout(() => {
      refreshLenisMeasurements(lenis);
    }, 300);

    return () => {
      window.clearTimeout(refreshTimeout);
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("load", handleRefresh);
      resizeObserver?.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function getActiveLenisInstance(): Lenis | null {
  return Lenis.get(document.documentElement) ?? null;
}

export function scrollDocumentToHash(
  hash: string,
  options?: { immediate?: boolean }
) {
  const lenis = getActiveLenisInstance();
  return scrollToHashElement(lenis, hash, options);
}