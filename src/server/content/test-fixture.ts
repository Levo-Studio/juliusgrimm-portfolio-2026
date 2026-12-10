import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

export const fixtureProject = (title: string, date: string, extra = ""): string =>
  `---\ntitle: ${title}\nsubtitle: Sub of ${title}.\ndate: ${date}\nstack: [TypeScript]\nlinks: []\n${extra}---\n\n## Context\n\nC.\n\n## Problem\n\nP.\n\n## Decisions\n\n- **D.** R.\n`;

export const fixtureNote = (title: string, date: string, extra = ""): string =>
  `---\ntitle: ${title}\ndate: ${date}\nsummary: Summary of ${title}.\n${extra}---\n\nText.\n`;

export const writeContentFixture = (root: string, files: Record<string, string>): void => {
  for (const [name, source] of Object.entries(files)) {
    const file = path.join(root, "content", name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
  mkdirSync(path.join(root, "content", "projects"), { recursive: true });
};
