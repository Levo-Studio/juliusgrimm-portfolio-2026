import { test, expect } from "@playwright/test";

const pages = [
  { path: "/impressum", heading: "Legal notice", footerLink: "Legal notice" },
  { path: "/datenschutz", heading: "Privacy policy", footerLink: "Privacy" },
  { path: "/barrierefreiheit", heading: "Accessibility", footerLink: "Accessibility" }
];

for (const { path, heading, footerLink } of pages) {
  test(`${path} renders its heading in English`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("[lang]:not(html)")).toHaveCount(0);
  });

  test(`footer link "${footerLink}" navigates to ${path}`, async ({ page }) => {
    await page.goto("/");
    await page.locator("footer").getByRole("link", { name: footerLink, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
  });
}

test("the legal notice states the VAT identification number", async ({ page }) => {
  await page.goto("/impressum");
  await expect(page.locator("main")).toContainText("VAT identification number pursuant to § 27a UStG: DE464452271");
});

test("the privacy policy names no browser storage entry that no longer exists", async ({ page }) => {
  await page.goto("/datenschutz");
  const text = (await page.locator("main").textContent()) ?? "";
  for (const removed of ["theme", "scrollToHash", "GitHub API"]) expect(text).not.toContain(removed);
  expect(text).toContain("Umami");
});
