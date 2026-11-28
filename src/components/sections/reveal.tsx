"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isReturningFromCaseStudy } from "@/components/sections/scroll-to-hash";
import { prefersReducedMotion } from "@/lib/motion";

const REVEAL_START_PERCENT_FROM_TOP = 88;
const PLAY_ON_SCROLL_DOWN_REVERSE_ON_SCROLL_UP = "play none none reverse";

const releaseCssHiddenState = (section: HTMLElement): void => section.setAttribute("data-shown", "");

const isAboveRevealStart = (section: HTMLElement): boolean =>
  section.getBoundingClientRect().top < window.innerHeight * (REVEAL_START_PERCENT_FROM_TOP / 100);

export const Reveal = (): null => {
  useEffect(() => {
    const sections = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    if (sections.length === 0) return;

    const showAllSectionsWithoutAnimation = (): void => sections.forEach(releaseCssHiddenState);

    if (prefersReducedMotion()) {
      showAllSectionsWithoutAnimation();
      return;
    }

    const returningFromCaseStudy = isReturningFromCaseStudy();

    let ctx: gsap.Context | undefined;
    const timelines = new Map<HTMLElement, gsap.core.Timeline>();
    try {
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        sections.forEach((section) => {
          const skipAnimation = returningFromCaseStudy && isAboveRevealStart(section);

          releaseCssHiddenState(section);
          const rows = gsap.utils.toArray<HTMLElement>(section.querySelectorAll("[data-row]"));

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: `top ${REVEAL_START_PERCENT_FROM_TOP}%`,
              toggleActions: PLAY_ON_SCROLL_DOWN_REVERSE_ON_SCROLL_UP
            }
          });
          timelines.set(section, timeline);

          timeline.fromTo(
            section,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: skipAnimation ? 0 : 0.5, ease: "power2.out" }
          );

          if (rows.length > 0) {
            timeline.fromTo(
              rows,
              { opacity: 0, y: 8 },
              { opacity: 1, y: 0, duration: skipAnimation ? 0 : 0.4, stagger: skipAnimation ? 0 : 0.045, ease: "power2.out" },
              skipAnimation ? "<" : "-=0.3"
            );
          }
        });
      });
    } catch {
      showAllSectionsWithoutAnimation();
      return;
    }

    const showFocusedSection = (event: FocusEvent): void => {
      const section = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-reveal]") : null;
      const timeline = section ? timelines.get(section) : undefined;
      if (timeline && (timeline.reversed() || timeline.progress() < 1)) timeline.reversed(false).progress(1);
    };
    document.addEventListener("focusin", showFocusedSection);

    return () => {
      document.removeEventListener("focusin", showFocusedSection);
      ctx?.revert();
    };
  }, []);

  return null;
};
