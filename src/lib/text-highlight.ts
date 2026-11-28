const deterministicHash = (word: string, index: number): number => {
  const seed = `${word}:${index}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
};

const MIN_WORD_LENGTH = 3;
const MAX_RUN_LENGTH = 3;
const RUN_CONTINUE_RATE = 4;

const FILLER_WORDS_NEVER_HIGHLIGHTED = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "onto", "than",
  "then", "when", "where", "while", "just", "like", "over", "under", "your",
  "you", "are", "was", "were", "been", "being", "have", "has", "had", "not",
  "but", "its", "it's", "own", "who", "all", "any", "one", "two", "out",
  "off", "can", "will", "would", "could", "should", "did", "does", "each",
  "every", "some", "more", "most", "such", "even", "also", "still", "now",
  "get", "got", "let", "lets", "let's", "way", "ways", "into"
]);

const cleanWord = (word: string): string => word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

const isContentWord = (clean: string): boolean =>
  clean.length >= MIN_WORD_LENGTH && !FILLER_WORDS_NEVER_HIGHLIGHTED.has(clean);

const highlightOneInEvery = (totalWords: number): number => {
  if (totalWords > 120) return 5;
  if (totalWords > 60) return 6;
  return 7;
};

const STARTS_QUOTE = /^["“]/;
const ENDS_QUOTE = /["”][,.;:!?]*$/;

const highlightQuotedPhrasesInFull = (words: string[], highlighted: boolean[]): void => {
  let inQuote = false;

  words.forEach((word, index) => {
    if (!inQuote && STARTS_QUOTE.test(word)) {
      highlighted[index] = true;
      inQuote = !ENDS_QUOTE.test(word);
      return;
    }
    if (inQuote) {
      highlighted[index] = true;
      if (ENDS_QUOTE.test(word)) inQuote = false;
    }
  });
};

const extendHitsIntoShortRuns = (words: string[], highlighted: boolean[]): void => {
  for (let index = 0; index < words.length; index++) {
    if (!highlighted[index]) continue;
    for (let next = index + 1; next < Math.min(words.length, index + MAX_RUN_LENGTH); next++) {
      const clean = cleanWord(words[next]);
      if (!isContentWord(clean) || deterministicHash(clean, next) % RUN_CONTINUE_RATE !== 0) break;
      highlighted[next] = true;
    }
  }
};

export const highlightWords = (words: string[]): boolean[] => {
  const oneInEvery = highlightOneInEvery(words.length);
  const highlighted = words.map((word, index) => {
    const clean = cleanWord(word);
    return isContentWord(clean) && deterministicHash(clean, index) % oneInEvery === 0;
  });

  extendHitsIntoShortRuns(words, highlighted);
  highlightQuotedPhrasesInFull(words, highlighted);

  return highlighted;
};
