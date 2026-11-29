import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

export const FIXTURE_STACK = "groups:\n  - caption: Daily.\n    color: green\n    tags: [Zed]\n";
export const FIXTURE_EARLIER = "items:\n  - name: Loop\n    description: Timer.\n    url: https://github.com/example/loop\n";

export const fixtureProject = (title: string, date: string, extra = ""): string =>
  `---\ntitle: ${title}\nsubtitle: Sub of ${title}.\ndate: ${date}\nstack: [TypeScript]\nlinks: []\n${extra}---\n\n## Context\n\nC.\n\n## Why I built it\n\nW.\n`;

export const fixtureNote = (title: string, date: string): string =>
  `---\ntitle: ${title}\ndate: ${date}\nsummary: Summary of ${title}.\n---\n\nText.\n`;

export const writeContentFixture = (root: string, files: Record<string, string>): void => {
  for (const [name, source] of Object.entries(files)) {
    const file = path.join(root, "content", name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, source);
  }
  mkdirSync(path.join(root, "content", "projects"), { recursive: true });
};
