import { expect, test, type Locator, type Page } from "@playwright/test";

type Point = { x: number; y: number };

const open = async (page: Page): Promise<void> => {
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => Object.keys(document.body).some((key) => key.startsWith("__reactFiber$")))).toBe(true);
};

const besideTheTitle = async (row: Locator): Promise<Point> => {
  await row.scrollIntoViewIfNeeded();
  const box = await row.boundingBox();
  const title = await row.locator("a").boundingBox();
  if (!box || !title) throw new Error("row is not rendered");
  const point = { x: box.x + box.width - 8, y: box.y + box.height - 8 };
  const onTitle = point.x >= title.x && point.x <= title.x + title.width && point.y >= title.y && point.y <= title.y + title.height;
  expect(onTitle).toBe(false);
  return point;
};

const rowNamed = (page: Page, section: string, title: string): Locator =>
  page.locator(`#${section} .row`).filter({ has: page.getByRole("link", { name: title, exact: true }) });

test.describe("with a mouse", () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });

  test("clicking beside the title opens the case study of the lead block, the founding block and a project row", async ({ page }) => {
    await open(page);
    const projectRow = page.locator("#projects .row").first();
    const projectHref = (await projectRow.locator("a").getAttribute("href")) ?? "";
    expect(projectHref).toMatch(/^\/projects\//);

    for (const [row, href] of [
      [rowNamed(page, "building", "Gentle Forms"), "/projects/gentle-forms"],
      [rowNamed(page, "founding", "Levo Studio"), "/projects/levo-studio"],
      [projectRow, projectHref]
    ] as const) {
      const point = await besideTheTitle(row);
      await page.mouse.click(point.x, point.y);
      await expect(page).toHaveURL(href);
      await open(page);
    }
  });

  test("hovering a block lights up its title only under the pointer, like before", async ({ page }) => {
    await open(page);
    const block = rowNamed(page, "building", "Gentle Forms");
    const title = block.locator(".block-title");
    const beside = await besideTheTitle(block);
    await page.mouse.move(beside.x - 8, beside.y);
    await page.mouse.move(beside.x, beside.y);
    await expect(page.locator("html")).toHaveAttribute("data-pointer", "");
    await expect(block).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(title).toHaveCSS("color", "rgb(237, 237, 237)");

    const box = await title.boundingBox();
    if (!box) throw new Error("title is not rendered");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(title).toHaveCSS("color", "rgb(91, 227, 139)");
    await expect(block).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("keyboard focus outlines a whole row, but only the title of a block", async ({ page }) => {
    await open(page);
    const focusStyles = () =>
      page.evaluate(() => {
        const link = document.activeElement as HTMLElement;
        const row = link.closest(".row") as HTMLElement;
        const outline = (style: CSSStyleDeclaration): string =>
          style.outlineStyle === "none" ? "none" : `${style.outlineStyle} ${style.outlineWidth} ${style.outlineOffset}`;
        return { title: link.textContent, link: outline(getComputedStyle(link)), area: outline(getComputedStyle(link, "::after")), row: outline(getComputedStyle(row)) };
      });

    for (let step = 0; step < 20 && !(await page.evaluate(() => document.activeElement?.matches(".stretched-link"))); step++) await page.keyboard.press("Tab");
    expect(await focusStyles()).toEqual({ title: "Gentle Forms", link: "solid 2px 2px", area: "none", row: "none" });

    const firstProject = (await page.locator("#projects .row a").first().textContent()) ?? "";
    for (let step = 0; step < 20 && !(await page.evaluate(() => document.activeElement?.closest("#projects") !== null)); step++) await page.keyboard.press("Tab");
    expect(await focusStyles()).toEqual({ title: firstProject, link: "none", area: "none", row: "solid 2px 2px" });
  });
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test("tapping beside the title opens the case study", async ({ page }) => {
    await open(page);
    const row = page.locator("#projects .row").first();
    const href = (await row.locator("a").getAttribute("href")) ?? "";
    const point = await besideTheTitle(row);
    await page.touchscreen.tap(point.x, point.y);
    await expect(page).toHaveURL(href);
  });
});
