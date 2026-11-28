"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { highlightWords } from "@/lib/text-highlight";
import { prefersReducedMotion } from "@/lib/motion";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { paragraphLayout, type ParagraphCluster, type ParagraphRun } from "@/lib/paragraph-words";
import type { Paragraph } from "@/types/project";

type HighlightedParagraphProps = { paragraph: Paragraph; className?: string };

const LINK_CLASS = "whitespace-normal underline decoration-fg-muted decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent";

const useWordEntrance = (): React.RefObject<HTMLParagraphElement | null> => {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const scope = ref.current;
    if (!scope) return;
    const wordEls = gsap.utils.toArray<HTMLElement>(scope.querySelectorAll("[data-word]"));
    if (wordEls.length === 0) return;

    if (prefersReducedMotion()) {
      gsap.set(wordEls, { opacity: 1, y: 0 });
      return;
    }

    let entrance: gsap.core.Tween | undefined;
    const ctx = gsap.context(() => {
      entrance = gsap.fromTo(
        wordEls,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.012, delay: 0.1 }
      );
    }, scope);
    const finishEntrance = (): void => {
      entrance?.progress(1);
    };
    scope.addEventListener("focusin", finishEntrance);

    return () => {
      scope.removeEventListener("focusin", finishEntrance);
      ctx.revert();
    };
  }, []);

  return ref;
};

const RunWords = ({ run, highlighted }: { run: ParagraphRun; highlighted: boolean[] }): React.JSX.Element => (
  <>
    {run.words.map(({ word, index }, position) => (
      <Fragment key={`${word.text}-${index}`}>
        {position > 0 && word.spaceBefore ? " " : null}
        <span
          data-word
          className={`inline-block will-change-transform ${highlighted[index] ? "text-accent" : ""} ${run.href ? LINK_CLASS : ""}`}
        >
          {word.text}
        </span>
      </Fragment>
    ))}
  </>
);

const Run = ({ run, highlighted }: { run: ParagraphRun; highlighted: boolean[] }): React.JSX.Element =>
  run.href ? (
    <a href={run.href} target="_blank" rel="noreferrer" className={LINK_CLASS}>
      <RunWords run={run} highlighted={highlighted} />
      <NewTabHint />
    </a>
  ) : (
    <RunWords run={run} highlighted={highlighted} />
  );

const Cluster = ({ cluster, highlighted }: { cluster: ParagraphCluster; highlighted: boolean[] }): React.JSX.Element => {
  const runs = cluster.runs.map((run) => <Run key={run.words[0].index} run={run} highlighted={highlighted} />);
  return cluster.runs.length > 1 ? <span className="whitespace-nowrap">{runs}</span> : <>{runs}</>;
};

export const HighlightedParagraph = ({ paragraph, className }: HighlightedParagraphProps): React.JSX.Element => {
  const ref = useWordEntrance();
  const { words, clusters } = paragraphLayout(paragraph);
  const highlighted = highlightWords(words.map((word) => word.text));

  return (
    <p ref={ref} className={className}>
      {clusters.map((cluster) => (
        <Fragment key={cluster.runs[0].words[0].index}>
          {cluster.spaceBefore ? " " : null}
          <Cluster cluster={cluster} highlighted={highlighted} />
        </Fragment>
      ))}
    </p>
  );
};
