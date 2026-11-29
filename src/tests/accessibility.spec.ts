import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const WCAG_21_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const STATIC_PATHS = ["/", "/impressum", "/datenschutz", "/barrierefreiheit", "/this-page-does-not-exist"];
const COLOR_SCHEMES = ["light", "dark"] as const;
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 800 },
  { name: "mobile", width: 390, height: 844 }
];

type Finding = { rule: string; impact: string | null | undefined; help: string; targets: string[] };

const open = async (page: Page, path: string): Promise<void> => {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
};

const findings = async (page: Page): Promise<Finding[]> => {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_21_AA).analyze();
  return violations.map((violation) => ({
    rule: violation.id,
    impact: violation.impact,
    help: violation.help,
    targets: violation.nodes.map((node) => node.target.join(" "))
  }));
};

const singleLineFlags = (elements: Locator): Promise<boolean[]> =>
  elements.evaluateAll((nodes) =>
    nodes.map((node) => {
      const tops = new Set<number>();
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) {
        if (text.parentElement?.closest(".sr-only")) continue;
        const range = document.createRange();
        range.selectNodeContents(text);
        for (const rect of range.getClientRects()) if (rect.width > 0) tops.add(Math.round(rect.top));
      }
      return tops.size === 1 && node.scrollWidth <= node.clientWidth;
    })
  );

const articlePaths = async (page: Page): Promise<string[]> => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  return [...sitemap.matchAll(/juliusgrimm\.dev(\/(?:projects|notes)\/[^<]+)<\/loc>/g)].map((match) => match[1]);
};

for (const colorScheme of COLOR_SCHEMES) {
  for (const { name, width, height } of VIEWPORTS) {
    test.describe(`axe in ${colorScheme} mode on ${name}`, () => {
      test.use({ colorScheme, viewport: { width, height }, reducedMotion: "reduce" });

      for (const path of STATIC_PATHS) {
        test(`${path} has no WCAG 2.1 AA violation`, async ({ page }) => {
          await open(page, path);
          expect(await findings(page)).toEqual([]);
        });
      }

      test("every case study and note has no WCAG 2.1 AA violation", async ({ page }) => {
        test.setTimeout(120_000);
        const paths = await articlePaths(page);
        expect(paths.length).toBeGreaterThan(0);
        for (const path of paths) {
          await open(page, path);
          expect(await findings(page), path).toEqual([]);
        }
      });
    });
  }
}

test.describe("axe after switching the theme with the toggle", () => {
  for (const [systemScheme, button, theme] of [
    ["light", "Dark theme", "dark"],
    ["dark", "Light theme", "light"]
  ] as const) {
    test(`${systemScheme} system, ${theme} theme chosen`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: systemScheme, reducedMotion: "reduce" });
      await open(page, "/");
      await expect
        .poll(() => page.evaluate(() => Object.keys(document.body).some((key) => key.startsWith("__reactFiber$"))))
        .toBe(true);
      await page.getByRole("button", { name: button }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      await expect(page.getByRole("button", { name: button })).toHaveAttribute("aria-pressed", "true");
      expect(await findings(page)).toEqual([]);
    });
  }
});

test.describe("narrow screens", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("no page scrolls sideways at 320 px", async ({ page }) => {
    test.setTimeout(120_000);
    for (const path of [...STATIC_PATHS, ...(await articlePaths(page))]) {
      await open(page, path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
  });

  test("the header keeps the logo and the theme toggle on one row and hides the section links", async ({ page }) => {
    await open(page, "/");
    const logo = await page.locator('header a[href="/"]').boundingBox();
    const toggle = await page.getByRole("group", { name: "Theme" }).boundingBox();
    expect(Math.abs((logo?.y ?? 0) + (logo?.height ?? 0) / 2 - ((toggle?.y ?? 0) + (toggle?.height ?? 0) / 2))).toBeLessThanOrEqual(1);
    await expect(page.getByRole("navigation", { name: "Main" })).toBeHidden();
  });

  test("entries keep the date on the title row and share the label's left edge", async ({ page }) => {
    await open(page, "/");
    const entries = await page.locator("#focus article, #projects article").evaluateAll((articles) =>
      articles.map((article) => {
        const box = (selector: string): DOMRect => article.querySelector(selector)?.getBoundingClientRect() ?? new DOMRect();
        const label = article.closest("section")?.querySelector("h2")?.getBoundingClientRect() ?? new DOMRect();
        const title = article.querySelector("h3 a")?.getBoundingClientRect() ?? new DOMRect();
        return {
          dateOnTitleRow: box("time").top < box("h3").bottom && box("time").left > title.right,
          titleEdge: Math.round(box("h3").left - label.left),
          subtitleEdge: Math.round(box("p").left - label.left)
        };
      })
    );
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(entry).toEqual({ dateOnTitleRow: true, titleEdge: 0, subtitleEdge: 0 });
  });

  test("stack chips keep their text on one line", async ({ page }) => {
    for (const path of (await articlePaths(page)).filter((entry) => entry.startsWith("/projects/"))) {
      await open(page, path);
      expect(await singleLineFlags(page.locator('ul[aria-label="Stack"] li')), path).not.toContain(false);
    }
  });

  test("the copyright and the last commit date each stay on one line", async ({ page }) => {
    await open(page, "/");
    const phrases = await singleLineFlags(page.locator("footer p > :not([aria-hidden])"));
    expect(phrases.length).toBeGreaterThan(0);
    expect(phrases).not.toContain(false);
  });

  test("every homepage project entry is one tap target at least 44 px tall", async ({ page }) => {
    await open(page, "/");
    const entries = await page.locator("#focus article, #projects article").all();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      await entry.scrollIntoViewIfNeeded();
      expect((await entry.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      const subtitleHitsTitleLink = await entry.evaluate((article) => {
        const subtitle = article.querySelector("p")?.getBoundingClientRect();
        const hit = subtitle ? document.elementFromPoint(subtitle.left + 2, subtitle.top + subtitle.height / 2) : null;
        return hit?.closest("a") === article.querySelector("h3 a");
      });
      expect(subtitleHitsTitleLink).toBe(true);
    }
    const noteTitles = await page.locator("#notes h3 a").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
    for (const height of noteTitles) expect(height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("page structure", () => {
  for (const path of [...STATIC_PATHS, "/projects/velve"]) {
    test(`${path} has top-level landmarks and a working skip link`, async ({ page }) => {
      await open(page, path);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("main header, main footer, header main, footer main")).toHaveCount(0);
      await expect(page.locator("body header")).toHaveCount(1);
      await expect(page.locator("body footer")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

      await page.keyboard.press("Tab");
      const skipLink = page.getByRole("link", { name: "Skip to content" });
      await expect(skipLink).toBeFocused();
      await expect(skipLink).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/#main-content$/);
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement?.closest("main") !== null)).toBe(true);
    });
  }
});
