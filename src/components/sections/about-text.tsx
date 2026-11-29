"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { isReturningFromCaseStudy } from "@/components/sections/scroll-to-hash";
import { prefersReducedMotion } from "@/lib/motion";

type AboutTextProps = { children: string };

type AboutWord = { display: string; highlighted: boolean };

const HAND_PICKED_HIGHLIGHT_MARKER = "*";

const splitHandPickedHighlights = (text: string): AboutWord[] => {
  let insideHighlightedPhrase = false;
  const words: AboutWord[] = [];
  for (const word of text.split(" ")) {
    let display = word;
    let highlighted = insideHighlightedPhrase;

    if (!insideHighlightedPhrase && display.startsWith(HAND_PICKED_HIGHLIGHT_MARKER)) {
      display = display.slice(1);
      highlighted = true;
      insideHighlightedPhrase = true;
    }
    if (insideHighlightedPhrase && display.endsWith(HAND_PICKED_HIGHLIGHT_MARKER)) {
      display = display.slice(0, -1);
      insideHighlightedPhrase = false;
    }

    words.push({ display, highlighted });
  }
  return words;
};

const useWordEntranceOnLoadInsteadOfScroll = (): React.RefObject<HTMLParagraphElement | null> => {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const scope = ref.current;
    if (!scope) return;
    const words = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll("[data-word]"));
    if (words.length === 0) return;

    if (prefersReducedMotion() || isReturningFromCaseStudy()) {
      gsap.set(words, { opacity: 1, y: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.018, delay: 0.1 }
      );
    }, scope);

    return () => ctx.revert();
  }, []);

  return ref;
};

export const AboutText = ({ children }: AboutTextProps): React.JSX.Element => {
  const ref = useWordEntranceOnLoadInsteadOfScroll();
  const words = splitHandPickedHighlights(children);

  return (
    <p
      ref={ref}
      className="m-0 max-w-[56ch] text-[15px] leading-[1.6] text-pretty md:text-[17px] md:leading-[1.62] lg:max-w-[63ch]"
    >
      {words.map(({ display, highlighted }, index) => (
        <span key={`${display}-${index}`}>
          <span
            data-word
            className={`inline-block will-change-transform ${highlighted ? "text-accent" : ""}`}
          >
            {display}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
};
