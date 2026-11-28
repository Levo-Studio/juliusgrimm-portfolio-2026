import type { Paragraph } from "@/types/project";

export type ParagraphWord = {
  text: string;
  spaceBefore: boolean;
};

export type ParagraphRun = {
  href: string | null;
  spaceBefore: boolean;
  words: { word: ParagraphWord; index: number }[];
};

export type ParagraphCluster = {
  spaceBefore: boolean;
  runs: ParagraphRun[];
};

type LocatedWord = ParagraphWord & { segment: number; href: string | null };

const locateWords = (paragraph: Paragraph): LocatedWord[] => {
  const words: LocatedWord[] = [];
  let pendingSpace = false;
  paragraph.forEach(({ text, href }, segment) => {
    text.split(" ").forEach((piece, position) => {
      if (position > 0) pendingSpace = true;
      if (piece === "") return;
      words.push({ text: piece, spaceBefore: pendingSpace && words.length > 0, segment, href });
      pendingSpace = false;
    });
  });
  return words;
};

const continuesLink = (run: ParagraphRun | undefined, word: LocatedWord, previous: LocatedWord | undefined): boolean =>
  run !== undefined && word.href !== null && previous?.segment === word.segment;

const groupIntoClusters = (runs: ParagraphRun[]): ParagraphCluster[] => {
  const clusters: ParagraphCluster[] = [];
  for (const run of runs) {
    const cluster = clusters.at(-1);
    if (cluster && !run.spaceBefore) cluster.runs.push(run);
    else clusters.push({ spaceBefore: run.spaceBefore, runs: [run] });
  }
  return clusters;
};

export const paragraphLayout = (paragraph: Paragraph): { words: ParagraphWord[]; clusters: ParagraphCluster[] } => {
  const located = locateWords(paragraph);
  const runs: ParagraphRun[] = [];

  located.forEach((word, index) => {
    const entry = { word: { text: word.text, spaceBefore: word.spaceBefore }, index };
    const run = runs.at(-1);
    if (continuesLink(run, word, located[index - 1])) {
      run?.words.push(entry);
      return;
    }
    runs.push({ href: word.href, spaceBefore: word.spaceBefore, words: [entry] });
  });

  return { words: located.map(({ text, spaceBefore }) => ({ text, spaceBefore })), clusters: groupIntoClusters(runs) };
};

export const paragraphPlainText = (paragraph: Paragraph): string => paragraph.map((segment) => segment.text).join("");
