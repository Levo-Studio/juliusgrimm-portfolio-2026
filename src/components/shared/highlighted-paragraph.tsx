import { Fragment } from "react";
import { highlightWords } from "@/lib/text-highlight";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { paragraphLayout, type ParagraphCluster, type ParagraphRun } from "@/lib/paragraph-words";
import type { Paragraph } from "@/types/project";

type HighlightedParagraphProps = { paragraph: Paragraph; className?: string };

const LINK_CLASS = "whitespace-normal underline decoration-fg-muted decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent";

const RunWords = ({ run, highlighted }: { run: ParagraphRun; highlighted: boolean[] }): React.JSX.Element => (
  <>
    {run.words.map(({ word, index }, position) => (
      <Fragment key={`${word.text}-${index}`}>
        {position > 0 && word.spaceBefore ? " " : null}
        <span data-word className={highlighted[index] ? "text-accent" : undefined}>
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
  const { words, clusters } = paragraphLayout(paragraph);
  const highlighted = highlightWords(words.map((word) => word.text));

  return (
    <p className={className}>
      {clusters.map((cluster) => (
        <Fragment key={cluster.runs[0].words[0].index}>
          {cluster.spaceBefore ? " " : null}
          <Cluster cluster={cluster} highlighted={highlighted} />
        </Fragment>
      ))}
    </p>
  );
};
