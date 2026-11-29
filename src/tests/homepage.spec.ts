import { readdirSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { readContent } from "../server/content/collect";

test("homepage loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Julius Grimm" })).toBeVisible();
});

test("homepage shows Writing only when notes exist, and every note link works", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  const notePaths = [...sitemap.matchAll(/juliusgrimm\.dev(\/notes\/[^<]+)<\/loc>/g)].map((match) => match[1]);

  await page.goto("/");
  await expect(page.locator("main h2")).toHaveText(
    notePaths.length > 0 ? ["Building", "Writing", "Projects", "Contact"] : ["Building", "Projects", "Contact"]
  );
  await expect(page.locator("#writing")).toHaveCount(notePaths.length > 0 ? 1 : 0);

  const noteLinks = await page.locator('#writing a[href^="/notes/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(noteLinks).toEqual(notePaths.slice(0, 3));
  for (const path of notePaths) expect((await page.request.get(path)).status(), path).toBe(200);
  expect((await page.request.get("/notes")).status()).toBe(notePaths.length > 0 ? 200 : 404);
});

test("draft notes and files starting with an underscore are never published", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const drafts = readContent(process.cwd()).notes.filter((note) => note.draft).map((note) => note.slug);
  const underscored = readdirSync(path.join("content", "notes"))
    .filter((name) => name.startsWith("_"))
    .map((name) => name.replace(/\.md$/, ""));
  expect(underscored).toContain("_template");

  for (const slug of [...drafts, ...underscored]) {
    expect(sitemap, slug).not.toContain(`/notes/${slug}<`);
    expect((await request.get(`/notes/${slug}`)).status(), slug).toBe(404);
  }
});

test("the 404 page links only to homepage sections that exist", async ({ page }) => {
  await page.goto("/this-page-does-not-exist");
  const hashes = await page.locator('main a[href^="/#"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")?.slice(1)));
  expect(hashes.length).toBeGreaterThan(0);

  await page.goto("/");
  for (const hash of hashes) await expect(page.locator(hash ?? ""), hash).toHaveCount(1);
});

test("the RSS feed lists every published note and every page points to it", async ({ page }) => {
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  const notePaths = [...sitemap.matchAll(/juliusgrimm\.dev(\/notes\/[^<]+)<\/loc>/g)].map((match) => match[1]);
  const response = await page.request.get("/rss.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/rss+xml");
  const links = [...(await response.text()).matchAll(/<link>https:\/\/juliusgrimm\.dev(\/notes\/[^<]+)<\/link>/g)].map((match) => match[1]);
  expect(links).toEqual(notePaths);

  for (const path of ["/", "/impressum"]) {
    await page.goto(path);
    await expect(page.locator('head link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute("href", "/rss.xml");
  }
});
