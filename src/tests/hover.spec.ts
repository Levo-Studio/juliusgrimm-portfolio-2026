import { expect, test } from "@playwright/test";

const HOVER_BACKGROUND = "rgb(17, 17, 19)";
const RESTING_BACKGROUND = "rgba(0, 0, 0, 0)";

test.use({ viewport: { width: 1280, height: 600 }, reducedMotion: "reduce" });

test("scrolling under a resting pointer does not hover a row, moving the pointer does", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => Object.keys(document.body).some((key) => key.startsWith("__reactFiber$")))).toBe(true);

  const row = page.locator("main .row").last();
  const target = await row.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const scroll = Math.min(maxScroll, Math.max(0, window.scrollY + box.top - 200));
    return { x: box.left + 40, y: box.top + window.scrollY - scroll + box.height / 2, scroll };
  });

  await page.mouse.move(target.x, target.y);
  await page.mouse.wheel(0, target.scroll);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(Math.round(target.scroll));
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest(".row") === [...document.querySelectorAll("main .row")].at(-1), target)).toBe(true);

  await expect(page.locator("html")).toHaveAttribute("data-scrolling", "");
  await page.waitForTimeout(300);
  await expect(row).toHaveCSS("background-color", RESTING_BACKGROUND);

  await page.mouse.move(target.x + 8, target.y);
  await expect(page.locator("html")).not.toHaveAttribute("data-scrolling");
  await expect(row).toHaveCSS("background-color", HOVER_BACKGROUND);
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("a row held under a finger shows neither hover nor a pressed state", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => page.evaluate(() => Object.keys(document.body).some((key) => key.startsWith("__reactFiber$")))).toBe(true);

    const row = page.locator("main .row").last();
    await row.scrollIntoViewIfNeeded();
    await row.locator(".row-link").evaluate((element) => element.addEventListener("click", (event) => event.preventDefault()));
    await row.tap();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    for (const selector of ["main .row", "main .row-link"]) {
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector });
      await cdp.send("CSS.forcePseudoState", { nodeId: nodeIds.at(-1) ?? 0, forcedPseudoClasses: ["active", "hover"] });
    }

    await expect(page.locator("html")).not.toHaveAttribute("data-pointer");
    await expect(row).toHaveCSS("background-color", RESTING_BACKGROUND);
  });
});
