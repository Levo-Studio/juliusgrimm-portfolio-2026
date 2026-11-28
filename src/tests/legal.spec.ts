import { test, expect } from "@playwright/test";

const pages = [
  { path: "/datenschutz", heading: "Privacy.", footerLink: "Privacy policy" },
  { path: "/barrierefreiheit", heading: "Accessibility.", footerLink: "Accessibility" }
];

for (const { path, heading, footerLink } of pages) {
  test(`${path} renders its heading`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });

  test(`footer link "${footerLink}" navigates to ${path}`, async ({ page }) => {
    await page.goto("/");
    await page.locator("footer").getByRole("link", { name: footerLink, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  });
}
