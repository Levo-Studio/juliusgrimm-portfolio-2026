import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let root = "";

const loadWithFavicons = async (files: string[]) => {
  const directory = path.join(root, "public", "favicons");
  mkdirSync(directory, { recursive: true });
  for (const file of files) writeFileSync(path.join(directory, file), "");
  vi.spyOn(process, "cwd").mockReturnValue(root);
  return import("@/server/favicons");
};

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "favicons-test-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("getFaviconUrl", () => {
  it("returns the static path of the synced file for the site's hostname", async () => {
    const { getFaviconUrl } = await loadWithFavicons(["velve.dev.svg", "reps.levo-studio.com.png"]);
    expect(getFaviconUrl("https://velve.dev/waitlist")).toBe("/favicons/velve.dev.svg");
    expect(getFaviconUrl("https://REPS.levo-studio.com")).toBe("/favicons/reps.levo-studio.com.png");
  });

  it("returns null when no file exists or there is no site", async () => {
    const { getFaviconUrl } = await loadWithFavicons(["velve.dev.svg"]);
    expect(getFaviconUrl("https://score.levo-studio.com")).toBeNull();
    expect(getFaviconUrl(null)).toBeNull();
  });

  it("returns null when the favicon directory is missing", async () => {
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getFaviconUrl } = await import("@/server/favicons");
    expect(getFaviconUrl("https://velve.dev")).toBeNull();
  });
});
