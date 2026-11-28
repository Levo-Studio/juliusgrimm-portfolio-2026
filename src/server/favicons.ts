import { readdirSync } from "node:fs";
import path from "node:path";
import { hostnameOf } from "@/lib/favicon-parse";

export const FAVICON_DIRECTORY = path.join("public", "favicons");

let cached: Map<string, string> | null = null;

const stripExtension = (file: string): string => file.slice(0, file.lastIndexOf("."));

const readFaviconFiles = (): Map<string, string> => {
  try {
    const files = readdirSync(path.join(process.cwd(), FAVICON_DIRECTORY)).filter((file) => file.includes("."));
    return new Map(files.map((file) => [stripExtension(file), file]));
  } catch {
    return new Map();
  }
};

export const getFaviconUrl = (siteUrl: string | null): string | null => {
  const hostname = siteUrl ? hostnameOf(siteUrl) : null;
  if (!hostname) return null;
  cached ??= readFaviconFiles();
  const file = cached.get(hostname);
  return file ? `/favicons/${file}` : null;
};
