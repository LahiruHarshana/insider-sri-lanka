"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import type { CinematicStay } from "@/content/cinematic-stays";
import { getActiveLenisInstance } from "@/components/motion/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const INTRO = 1;
const DWELL = 1.05;
const TRANSITION = 0.95;
const EXIT = 0.8;

interface HotelFilmReelProps {
  stays: CinematicStay[];
}

function pad(index: number) {
  return String(index + 1).padStart(2, "0");
}

export function HotelFilmReel({ stays }: HotelFilmReelProps) {
  const rootRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const pin = pinRef.current;
    if (!root || !pin || stays.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const abort = new AbortController();
      pin.querySelectorAll<HTMLButtonElement>("[data-stay-nav]").forEach((button) => {
        button.addEventListener(
          "click",
          () => {
            const index = Number(button.dataset.stayNav);
            const scene = pin.querySelectorAll<HTMLElement>("[data-stay-scene]")[index];
            if (!scene) return;
            const top = scene.getBoundingClientRect().top + window.scrollY;
            const lenis = getActiveLenisInstance();
            if (lenis) lenis.scrollTo(top, { duration: 1.05, force: true });
            else scene.scrollIntoView({ behavior: "smooth", block: "start" });
          },
          { signal: abort.signal }
        );
      });
      return () => abort.abort();
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const build = (mobile: boolean) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const scenes = gsap.utils.toArray<HTMLElement>("[data-stay-scene]", pin);
        const cameras = gsap.utils.toArray<HTMLElement>("[data-stay-camera]", pin);
        const copies = gsap.utils.toArray<HTMLElement>("[data-stay-copy]", pin);
        const navButtons = gsap.utils.toArray<HTMLElement>("[data-stay-nav]", pin);
        const intro = pin.querySelector<HTMLElement>("[data-stay-intro]");
        const cue = pin.querySelector<HTMLElement>("[data-stay-cue]");
        const progressBars = gsap.utils.toArray<HTMLElement>(
          "[data-stay-progress]",
          pin
        );
        if (scenes.length === 0 || cameras.length !== scenes.length) return;

        gsap.set(scenes[0], { clipPath: "inset(16% 14% 20% 14%)" });
        scenes.slice(1).forEach((scene) => {
          gsap.set(scene, { clipPath: "inset(100% 0% 0% 0%)" });
        });
        copies.forEach((copy) => {
          gsap.set(copy, { autoAlpha: 0, y: 28 });
        });

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () =>
              `+=${Math.round(window.innerHeight * stays.length * (mobile ? 0.92 : 1.28))}`,
            pin,
            scrub: 1.2,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        let cursor = 0;
        timeline.addLabel("intro", cursor);
        if (intro) {
          timeline.to(
            intro,
            { y: -72, autoAlpha: 0, duration: INTRO * 0.72, ease: "power1.in" },
            cursor + INTRO * 0.28
          );
        }
        if (cue) {
          timeline.to(cue, { autoAlpha: 0, duration: 0.25 }, cursor + INTRO * 0.35);
        }
        timeline.fromTo(
          cameras[0],
          { scale: 1.08, yPercent: 0 },
          { scale: 1, yPercent: 0, duration: INTRO },
          cursor
        );
        timeline.to(
          scenes[0],
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: INTRO,
            ease: "power1.inOut",
          },
          cursor
        );
        timeline.to(
          copies[0],
          { autoAlpha: 1, y: 0, duration: 0.42, ease: "power1.out" },
          cursor + INTRO * 0.62
        );
        cursor += INTRO;
        timeline.addLabel("stay-0", cursor);

        stays.forEach((_, index) => {
          const camera = cameras[index];
          const copy = copies[index];
          const scene = scenes[index];
          if (!camera || !copy || !scene) return;

          timeline.to(
            camera,
            {
              scale: 1.08,
              yPercent: -4,
              duration: DWELL,
            },
            cursor
          );
          cursor += DWELL;

          if (index < stays.length - 1) {
            const nextCamera = cameras[index + 1];
            const nextScene = scenes[index + 1];
            const nextCopy = copies[index + 1];
            const transitionStart = cursor;
            timeline.addLabel(`transition-${index}`, transitionStart);
            timeline.to(
              copy,
              { y: -40, autoAlpha: 0, duration: TRANSITION * 0.42, ease: "power1.in" },
              transitionStart
            );
            timeline.to(
              camera,
              { yPercent: -9, scale: 1.12, duration: TRANSITION },
              transitionStart
            );
            if (nextScene && nextCamera) {
              timeline.fromTo(
                nextScene,
                { clipPath: "inset(100% 0% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: TRANSITION,
                  ease: "power1.inOut",
                  immediateRender: false,
                },
                transitionStart
              );
              timeline.fromTo(
                nextCamera,
                { scale: 1.12, yPercent: 4 },
                {
                  scale: 1.02,
                  yPercent: 0,
                  duration: TRANSITION,
                  immediateRender: false,
                },
                transitionStart
              );
            }
            if (nextCopy) {
              timeline.fromTo(
                nextCopy,
                { autoAlpha: 0, y: 32 },
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: TRANSITION * 0.45,
                  ease: "power1.out",
                  immediateRender: false,
                },
                transitionStart + TRANSITION * 0.5
              );
            }
            cursor = transitionStart + TRANSITION;
            timeline.addLabel(`stay-${index + 1}`, cursor);
          }
        });

        timeline.addLabel("exit", cursor);
        const lastCamera = cameras[cameras.length - 1];
        const lastCopy = copies[copies.length - 1];
        const lastScene = scenes[scenes.length - 1];
        if (lastCamera && lastScene && lastCopy) {
          timeline.to(
            lastCopy,
            { y: -28, autoAlpha: 0, duration: EXIT * 0.55, ease: "power1.in" },
            cursor
          );
          timeline.to(
            lastCamera,
            { scale: 1, yPercent: 0, duration: EXIT },
            cursor
          );
          timeline.to(
            lastScene,
            {
              clipPath: "inset(14% 16% 18% 16%)",
              duration: EXIT,
              ease: "power1.inOut",
            },
            cursor
          );
        }

        const setActive = (index: number) => {
          navButtons.forEach((button, buttonIndex) => {
            if (buttonIndex === index) button.setAttribute("data-active", "true");
            else button.removeAttribute("data-active");
          });
        };
        setActive(0);

        timeline.eventCallback("onUpdate", () => {
          const time = timeline.time();
          let index = 0;
          stays.forEach((_, stayIndex) => {
            const label = timeline.labels[`stay-${stayIndex}`];
            if (typeof label === "number" && time >= label) index = stayIndex;
          });
          setActive(index);
          if (progressBars.length > 0) {
            const start = timeline.labels["stay-0"] ?? INTRO;
            const end = timeline.labels.exit ?? timeline.duration();
            const span = Math.max(end - start, 0.001);
            const amount = gsap.utils.clamp(0, 1, (time - start) / span);
            progressBars.forEach((bar) => {
              if (bar.dataset.stayProgress === "x") {
                gsap.set(bar, { scaleX: amount, scaleY: 1 });
              } else {
                gsap.set(bar, { scaleY: amount, scaleX: 1 });
              }
            });
          }
        });

        const abort = new AbortController();
        navButtons.forEach((button) => {
          button.addEventListener(
            "click",
            () => {
              const index = Number(button.dataset.stayNav);
              const label = timeline.labels[`stay-${index}`];
              const trigger = timeline.scrollTrigger;
              if (!trigger || typeof label !== "number" || timeline.duration() === 0) {
                return;
              }
              const y =
                trigger.start +
                (trigger.end - trigger.start) * (label / timeline.duration());
              const lenis = getActiveLenisInstance();
              if (lenis) lenis.scrollTo(y, { duration: 1.15, force: true });
              else window.scrollTo({ top: y, behavior: "smooth" });
            },
            { signal: abort.signal }
          );
        });

        return () => abort.abort();
      };

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        return build(false);
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        return build(true);
      });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const timeout = window.setTimeout(refresh, 400);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(timeout);
      ctx.revert();
    };
  }, [stays]);

  if (stays.length === 0) return null;

  return (
    <section
      ref={rootRef}
      id="managed-stays"
      aria-label="A collection of exceptional stays"
      className="relative z-10 bg-[#100B1B]"
    >
      <div
        ref={pinRef}
        className="relative h-[100svh] w-full overflow-hidden bg-[#100B1B] motion-reduce:h-auto motion-reduce:overflow-visible"
      >
        <div
          data-stay-intro
          className="pointer-events-none absolute inset-0 z-30 motion-reduce:relative motion-reduce:flex motion-reduce:h-auto motion-reduce:flex-col motion-reduce:items-center motion-reduce:px-6 motion-reduce:py-20"
        >
          <p className="absolute top-[6.5%] left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.28em] text-[#C9AD80] uppercase motion-reduce:static motion-reduce:translate-none">
            Our managed properties
          </p>
          <h2 className="font-display absolute top-1/2 left-1/2 w-[min(72rem,88vw)] -translate-x-1/2 -translate-y-1/2 text-center text-[clamp(2.75rem,6.4vw,7.5rem)] leading-[0.92] font-normal tracking-[-0.02em] text-[#F7F3EB] motion-reduce:static motion-reduce:w-auto motion-reduce:max-w-4xl motion-reduce:translate-none">
            A Collection of Exceptional Stays
          </h2>
        </div>

        {stays.map((stay, index) => (
          <div
            key={stay.id}
            id={`stay-${stay.id}`}
            data-stay-scene
            className="absolute inset-0 motion-reduce:relative motion-reduce:h-[100svh]"
            style={{ zIndex: index + 1 }}
          >
            <div data-stay-camera className="absolute inset-[-4%] will-change-transform">
              <Image
                src={stay.imageUrl}
                alt={stay.imageAlt}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover [object-position:var(--stay-focus)] max-md:[object-position:var(--stay-focus-mobile)]"
                style={
                  {
                    "--stay-focus": stay.objectPosition,
                    "--stay-focus-mobile":
                      stay.mobileObjectPosition ?? stay.objectPosition,
                  } as React.CSSProperties
                }
              />
            </div>
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(200deg, rgba(16,11,27,0.08) 10%, rgba(16,11,27,0.05) 42%, rgba(16,11,27,0.72) 100%), radial-gradient(120% 80% at 50% 40%, transparent 40%, rgba(16,11,27,0.28) 100%)",
              }}
            />
            <div
              data-stay-copy
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-6 pt-24 pb-[max(10.5rem,env(safe-area-inset-bottom))] opacity-0 motion-reduce:opacity-100 md:px-[8vw] md:pb-16"
            >
              <p className="text-[12px] tracking-[0.22em] text-[#F7F3EB]/80">
                {pad(index)}
                <span className="px-2 text-white/35">/</span>
                {pad(stays.length - 1)}
              </p>
              <p className="mt-3 text-[11px] font-medium tracking-[0.26em] text-[#C9AD80] uppercase sm:text-[12px]">
                {stay.city} · Sri Lanka
              </p>
              <h3 className="font-display mt-2 max-w-[14ch] text-[clamp(2.75rem,6.2vw,7.25rem)] leading-[0.9] font-normal tracking-[-0.025em] text-[#F7F3EB] [text-shadow:0_2px_28px_rgba(16,11,27,0.45)]">
                {stay.name}
              </h3>
              {stay.description ? (
                <p className="mt-4 max-w-[26rem] text-sm leading-relaxed text-white/72 sm:text-[15px]">
                  {stay.description}
                </p>
              ) : null}
              <a
                href={stay.href}
                {...(stay.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="group pointer-events-auto mt-6 inline-flex items-center gap-2 text-[12px] tracking-[0.16em] text-[#F7F3EB] uppercase focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9AD80]"
              >
                <span className="relative">
                  Explore Property
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-[#C9AD80] transition-all duration-300 group-hover:w-full" />
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </div>
          </div>
        ))}

        <p
          data-stay-cue
          className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 text-[10px] tracking-[0.28em] text-[#F7F3EB]/70 uppercase motion-reduce:hidden"
        >
          Scroll to discover
        </p>

        <nav
          aria-label="Properties"
          className="absolute top-1/2 right-[4vw] z-20 hidden -translate-y-1/2 md:block"
        >
          <ol className="flex flex-col gap-5">
            {stays.map((stay, index) => (
              <li key={`${stay.id}-nav`}>
                <button
                  type="button"
                  data-stay-nav={index}
                  data-active={index === 0 ? "true" : undefined}
                  className="group flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9AD80]"
                >
                  <span className="w-6 text-[11px] tracking-[0.18em] text-white/70 [text-shadow:0_1px_10px_rgba(16,11,27,0.65)] group-data-[active=true]:text-[#F7F3EB]">
                    {pad(index)}
                  </span>
                  <span className="h-px w-4 bg-white/40 shadow-[0_0_8px_rgba(16,11,27,0.45)] transition-all duration-300 group-hover:w-10 group-data-[active=true]:w-10 group-data-[active=true]:bg-[#C9AD80]" />
                  <span className="text-[11px] tracking-[0.14em] text-white/65 uppercase [text-shadow:0_1px_10px_rgba(16,11,27,0.65)] transition-colors group-hover:text-[#F7F3EB] group-data-[active=true]:text-[#F7F3EB]">
                    {stay.name}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div
          className="absolute inset-x-6 top-5 z-20 h-px origin-left bg-white/15 md:hidden"
          aria-hidden="true"
        >
          <div
            data-stay-progress="x"
            className="h-full w-full origin-left scale-x-0 bg-[#C9AD80]"
          />
        </div>
        <div
          data-stay-progress="y"
          className="absolute top-1/2 right-[2.2vw] z-20 hidden h-28 w-px origin-top scale-y-0 bg-[#C9AD80] md:block"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
