import { test, expect } from "@playwright/test";

test("homepage loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Julius Grimm" })).toBeVisible();
});

test("homepage shows notes only when notes exist, and every note link works", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  const notePaths = [...sitemap.matchAll(/juliusgrimm\.dev(\/notes\/[^<]+)<\/loc>/g)].map((match) => match[1]);

  await page.goto("/");
  await expect(page.locator("main h2")).toHaveText(notePaths.length > 0 ? ["Focus", "Notes", "Projects"] : ["Focus", "Projects"]);
  await expect(page.locator("#notes")).toHaveCount(notePaths.length > 0 ? 1 : 0);

  const noteLinks = await page.locator('main h3 a[href^="/notes/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(noteLinks).toEqual(notePaths);
  for (const path of notePaths) expect((await page.request.get(path)).status(), path).toBe(200);
});
