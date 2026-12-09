import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const WCAG_21_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const STATIC_PATHS = ["/", "/impressum", "/datenschutz", "/barrierefreiheit", "/this-page-does-not-exist"];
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
  return [...sitemap.matchAll(/juliusgrimm\.dev(\/(?:projects|notes)(?:\/[^<]+)?)<\/loc>/g)].map((match) => match[1]);
};

for (const { name, width, height } of VIEWPORTS) {
  test.describe(`axe on ${name}`, () => {
    test.use({ viewport: { width, height }, reducedMotion: "reduce" });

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

test.describe("narrow screens", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("no page scrolls sideways at 320 px", async ({ page }) => {
    test.setTimeout(120_000);
    for (const path of [...STATIC_PATHS, ...(await articlePaths(page))]) {
      await open(page, path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
  });

  test("row dates stay on the title row at the right edge", async ({ page }) => {
    await open(page, "/");
    const rows = await page.locator("main .row:has(time)").evaluateAll((items) =>
      items.map((item) => {
        const title = item.querySelector(".row-link")?.getBoundingClientRect() ?? new DOMRect();
        const date = item.querySelector("time")?.getBoundingClientRect() ?? new DOMRect();
        const row = item.getBoundingClientRect();
        return { onTitleRow: date.top < title.bottom, atRightEdge: Math.round(row.right - date.right) };
      })
    );
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) expect(row).toEqual({ onTitleRow: true, atRightEdge: 0 });
  });

  test("stack chips keep their text on one line", async ({ page }) => {
    for (const path of (await articlePaths(page)).filter((entry) => entry.startsWith("/projects/"))) {
      await open(page, path);
      expect(await singleLineFlags(page.locator("section").filter({ has: page.locator(".section-label", { hasText: /^Stack$/ }) }).locator("li")), path).not.toContain(false);
    }
  });

  test("the copyright stays on one line", async ({ page }) => {
    await open(page, "/");
    expect(await singleLineFlags(page.locator("footer > p"))).toEqual([true]);
  });

  test("every homepage row is at least 44 px tall and has one link named after its title", async ({ page }) => {
    await open(page, "/");
    const rows = await page.locator("main .row").all();
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      await row.scrollIntoViewIfNeeded();
      expect((await row.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
      const [title, subtitle] = (await row.innerText()).split("\n").filter(Boolean);
      expect(title.length).toBeGreaterThan(0);
      expect(subtitle.length).toBeGreaterThan(0);
      await expect(row.locator("a")).toHaveCount(1);
      await expect(row.getByRole("link")).toHaveAccessibleName(title);
    }
  });

  test("small links reach a 44 px tap area", async ({ page }) => {
    await open(page, "/");
    const reaches = await page.locator("a.hit").evaluateAll((links) =>
      links.map((link) => {
        const area = getComputedStyle(link, "::after");
        return parseFloat(area.height) >= 44 && parseFloat(area.width) >= 44;
      })
    );
    expect(reaches.length).toBeGreaterThan(0);
    expect(reaches).not.toContain(false);
  });
});

test.describe("page structure", () => {
  for (const path of [...STATIC_PATHS, "/projects/velve"]) {
    test(`${path} has top-level landmarks and a working skip link`, async ({ page }) => {
      await open(page, path);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("main header, main footer, header main, footer main")).toHaveCount(0);
      await expect(page.locator("body header")).toHaveCount(1);
      await expect(page.locator("header h1, header a[href='/']")).toHaveCount(1);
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
