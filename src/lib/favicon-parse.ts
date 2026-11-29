export const normalizeHostname = (hostname: string): string =>
  hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.+$/, "");

export const hostnameOf = (raw: string): string | null => {
  try {
    return normalizeHostname(new URL(raw).hostname);
  } catch {
    return null;
  }
};

type IconCandidate = { href: string; score: number; area: number };

const ICON_SCORE = 2;
const APPLE_TOUCH_SCORE = 1;

const attribute = (tag: string, pattern: RegExp): string | undefined => pattern.exec(tag)?.[1];

const declaredArea = (tag: string): number => {
  const sizes = attribute(tag, /\bsizes\s*=\s*["']?([^"'>\s]+)/i)?.toLowerCase() ?? "";
  if (sizes === "any") return Number.MAX_SAFE_INTEGER;
  const dimension = /(\d+)\s*x\s*(\d+)/.exec(sizes);
  return dimension ? Number(dimension[1]) * Number(dimension[2]) : 0;
};

const relScore = (tag: string): number => {
  const tokens = (attribute(tag, /\brel\s*=\s*["']?([^"'>]+)/i)?.toLowerCase() ?? "").split(/\s+/);
  if (tokens.includes("icon")) return ICON_SCORE;
  if (tokens.includes("apple-touch-icon") || tokens.includes("apple-touch-icon-precomposed")) return APPLE_TOUCH_SCORE;
  return 0;
};

const toCandidate = (tag: string): IconCandidate | null => {
  const href = attribute(tag, /\bhref\s*=\s*["']([^"']+)["']/i);
  const score = relScore(tag);
  if (!href || score === 0) return null;
  return { href, score, area: declaredArea(tag) };
};

const isBetter = (candidate: IconCandidate, best: IconCandidate | null): boolean =>
  !best || candidate.score > best.score || (candidate.score === best.score && candidate.area > best.area);

export const declaredIconHref = (html: string): string | null => {
  let best: IconCandidate | null = null;
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const candidate = toCandidate(tag);
    if (candidate && isBetter(candidate, best)) best = candidate;
  }
  return best?.href ?? null;
};
