import { readdirSync } from "node:fs";
import path from "node:path";
import { hostnameOf } from "@/lib/favicon-parse";

export const FAVICON_DIRECTORY = path.join("public", "favicons");

let cached: Map<string, string> | null = null;

export const hostnameOfFaviconFile = (file: string): string => file.slice(0, file.lastIndexOf("."));

export const listFaviconFiles = (directory: string): string[] =>
  readdirSync(directory).filter((file) => file.includes("."));

const readFaviconFiles = (): Map<string, string> => {
  try {
    const files = listFaviconFiles(path.join(process.cwd(), FAVICON_DIRECTORY));
    return new Map(files.map((file) => [hostnameOfFaviconFile(file), file]));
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
