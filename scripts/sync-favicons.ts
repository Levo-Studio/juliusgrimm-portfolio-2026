import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { formatContentErrors, readContent } from "@/server/content/collect";
import { FAVICON_DIRECTORY } from "@/server/favicons";
import { declaredIconHref, hostnameOf } from "@/lib/favicon-parse";
import { getProjectSiteUrl } from "@/lib/project-icon";

const REQUEST_TIMEOUT_MS = 10_000;
const MAX_PAGE_BYTES = 2 * 1024 * 1024;
const MAX_ICON_BYTES = 512 * 1024;
const USER_AGENT = "Mozilla/5.0 (compatible; favicon-sync)";

type Site = { hostname: string; url: string };
type Download = { bytes: Uint8Array; finalUrl: string };
type Icon = { bytes: Uint8Array; extension: string };

const startsWithBytes = (bytes: Uint8Array, prefix: number[], offset = 0): boolean =>
  prefix.every((value, index) => bytes[offset + index] === value);

const asText = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

const UNSAFE_SVG_PATTERN = /<script|javascript:|<foreignObject|\son[a-z]+\s*=/i;

const svgExtension = (bytes: Uint8Array): string | null => {
  const text = asText(bytes.subarray(0, MAX_ICON_BYTES));
  if (!/<svg[\s>]/i.test(text)) return null;
  if (UNSAFE_SVG_PATTERN.test(text)) throw new Error("SVG contains scripts or event handlers");
  return "svg";
};

const imageExtension = (bytes: Uint8Array): string | null => {
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (startsWithBytes(bytes, [0x00, 0x00, 0x01, 0x00])) return "ico";
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWithBytes(bytes, [0x47, 0x49, 0x46, 0x38])) return "gif";
  if (startsWithBytes(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  return svgExtension(bytes);
};

const readCapped = async (response: Response, limit: number): Promise<Uint8Array> => {
  if (Number(response.headers.get("content-length") ?? 0) > limit) throw new Error(`larger than ${limit} bytes`);
  const reader = response.body?.getReader();
  if (!reader) return new Uint8Array();

  const chunks: Uint8Array[] = [];
  let total = 0;
  for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
    total += chunk.value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Error(`larger than ${limit} bytes`);
    }
    chunks.push(chunk.value);
  }
  return Buffer.concat(chunks);
};

const download = async (url: string, limit: number, accept: string): Promise<Download> => {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { "user-agent": USER_AGENT, accept }
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status}`);
  }
  return { bytes: await readCapped(response, limit), finalUrl: response.url || url };
};

const isHttpsUrl = (value: string): boolean => new URL(value).protocol === "https:";

const iconCandidates = async (site: Site): Promise<string[]> => {
  const fallback = new URL("/favicon.ico", site.url).toString();
  try {
    const page = await download(site.url, MAX_PAGE_BYTES, "text/html");
    const declared = declaredIconHref(asText(page.bytes));
    const resolved = declared ? new URL(declared, page.finalUrl).toString() : null;
    return [...new Set([resolved, fallback])].filter((url): url is string => url !== null && isHttpsUrl(url));
  } catch (error) {
    console.warn(`  ${site.hostname}: could not read the page (${(error as Error).message}), trying /favicon.ico`);
    return [fallback];
  }
};

const downloadIcon = async (url: string): Promise<Icon> => {
  const { bytes } = await download(url, MAX_ICON_BYTES, "image/*");
  const extension = imageExtension(bytes);
  if (!extension) throw new Error("not a supported image");
  return { bytes, extension };
};

const fetchIcon = async (site: Site): Promise<Icon | null> => {
  for (const url of await iconCandidates(site)) {
    try {
      return await downloadIcon(url);
    } catch (error) {
      console.warn(`  ${site.hostname}: ${url} skipped (${(error as Error).message})`);
    }
  }
  return null;
};

const hostnameOfFile = (file: string): string => file.slice(0, file.lastIndexOf("."));

const existingFiles = (directory: string): string[] => readdirSync(directory).filter((file) => file.includes("."));

const writeIcon = (directory: string, hostname: string, icon: Icon): string => {
  const file = `${hostname}.${icon.extension}`;
  for (const existing of existingFiles(directory)) {
    if (hostnameOfFile(existing) === hostname && existing !== file) rmSync(path.join(directory, existing));
  }
  writeFileSync(path.join(directory, file), icon.bytes);
  return file;
};

const removeUnusedIcons = (directory: string, hostnames: Set<string>): void => {
  for (const file of existingFiles(directory)) {
    if (hostnames.has(hostnameOfFile(file))) continue;
    rmSync(path.join(directory, file));
    console.log(`removed ${file}, no visible project links to it`);
  }
};

const projectSites = (): Site[] => {
  const snapshot = readContent(process.cwd());
  if (snapshot.errors.length > 0) {
    console.error(`Content is invalid, fix it first:\n${formatContentErrors(snapshot.errors)}`);
    process.exit(1);
  }

  const sites = new Map<string, Site>();
  for (const project of snapshot.projects.filter((entry) => entry.visible)) {
    const url = getProjectSiteUrl(project.links);
    const hostname = url ? hostnameOf(url) : null;
    if (url && hostname && !sites.has(hostname)) sites.set(hostname, { hostname, url });
  }
  return [...sites.values()];
};

const main = async (): Promise<void> => {
  const directory = path.join(process.cwd(), FAVICON_DIRECTORY);
  mkdirSync(directory, { recursive: true });
  const sites = projectSites();
  const failed: string[] = [];

  for (const site of sites) {
    const icon = await fetchIcon(site);
    if (icon) console.log(`saved ${writeIcon(directory, site.hostname, icon)}`);
    else failed.push(site.hostname);
  }

  removeUnusedIcons(directory, new Set(sites.map((site) => site.hostname)));

  if (failed.length > 0) {
    console.error(`No icon found for ${failed.join(", ")}; existing files were kept.`);
    process.exitCode = 1;
  }
};

await main();
