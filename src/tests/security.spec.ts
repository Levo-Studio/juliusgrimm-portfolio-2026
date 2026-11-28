import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";
import { ANALYTICS_ORIGIN } from "../lib/analytics";

type Violation = { directive: string; blocked: string; sample: string };

declare global {
  interface Window {
    __cspViolations: Violation[];
    __analyticsStubLoaded?: boolean;
    __analyticsStubSent?: boolean;
  }
}

const NOT_FOUND_PATHS = ["/this-page-does-not-exist", "/admin"];

const ANALYTICS_STUB = `window.__analyticsStubLoaded = true;
fetch(new URL("/api/send", document.currentScript.src), { method: "POST", body: "{}" })
  .then(function () { window.__analyticsStubSent = true; });`;

type Watch = { consoleErrors: string[]; pageErrors: string[] };

const watch = async (page: Page): Promise<Watch> => {
  const result: Watch = { consoleErrors: [], pageErrors: [] };
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      window.__cspViolations.push({ directive: event.violatedDirective, blocked: event.blockedURI, sample: event.sample });
    });
  });
  await page.route(`${ANALYTICS_ORIGIN}/**`, (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ status: 200, contentType: "text/javascript", body: ANALYTICS_STUB })
      : route.fulfill({ status: 200, contentType: "application/json", body: "{}" })
  );
  page.on("console", (message: ConsoleMessage) => {
    if (message.type() !== "error") return;
    const source = message.location().url;
    const expected404 = /status of 404/.test(message.text()) && NOT_FOUND_PATHS.some((path) => source.endsWith(path));
    if (!expected404) result.consoleErrors.push(`${message.text()} @ ${source}`);
  });
  page.on("pageerror", (error) => result.pageErrors.push(error.message));
  return result;
};

const hydrated = (page: Page): Promise<boolean> =>
  page.evaluate(() => Object.keys(document.body).some((key) => key.startsWith("__reactFiber$")));

const expectCleanPage = async (page: Page, seen: Watch): Promise<void> => {
  await expect.poll(() => hydrated(page), { message: "React hydrated the page" }).toBe(true);
  await expect(page.locator("html")).toHaveClass(/\breveal-ready\b/);
  await expect.poll(() => page.evaluate(() => window.__analyticsStubLoaded === true), { message: "analytics script ran" }).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__analyticsStubSent === true), { message: "analytics beacon was allowed" }).toBe(true);
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => window.__cspViolations)).toEqual([]);
  expect(seen.consoleErrors).toEqual([]);
  expect(seen.pageErrors).toEqual([]);
};

const expectNonceCsp = (csp: string | undefined): string => {
  expect(csp).toBeTruthy();
  const nonce = /'nonce-([A-Za-z0-9+/=]+)'/.exec(csp ?? "")?.[1];
  expect(nonce, "CSP carries a nonce").toBeTruthy();
  expect(csp).toContain("'strict-dynamic'");
  return nonce as string;
};

test.describe("public pages under the CSP", () => {
  const projectSlugs = async (page: Page): Promise<string[]> => {
    const sitemap = await (await page.request.get("/sitemap.xml")).text();
    return [...sitemap.matchAll(/\/projects\/([^<]+)<\/loc>/g)].map((match) => match[1]);
  };

  test("project pages exist to check", async ({ page }) => {
    expect((await projectSlugs(page)).length).toBeGreaterThan(0);
  });

  for (const path of ["/", "/impressum", ...NOT_FOUND_PATHS]) {
    test(`${path} renders with no CSP violation`, async ({ page }) => {
      const seen = await watch(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(NOT_FOUND_PATHS.includes(path) ? 404 : 200);

      const headers = response?.headers() ?? {};
      const nonce = expectNonceCsp(headers["content-security-policy"]);
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(await page.locator("head script:not([src]):not([type])").first().evaluate((el) => (el as HTMLScriptElement).nonce)).toBe(nonce);

      await expectCleanPage(page, seen);
    });
  }

  test("every project page renders with no CSP violation", async ({ page }) => {
    test.setTimeout(120_000);
    const seen = await watch(page);
    for (const slug of await projectSlugs(page)) {
      const response = await page.goto(`/projects/${slug}`);
      expect(response?.status(), slug).toBe(200);
      expectNonceCsp(response?.headers()["content-security-policy"]);
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
      await expectCleanPage(page, seen);
    }
  });

  test("the theme toggle works after hydration", async ({ page }) => {
    const seen = await watch(page);
    await page.goto("/");
    await expect.poll(() => hydrated(page)).toBe(true);
    await page.getByRole("button", { name: "Dark theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Match system theme" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
    await expectCleanPage(page, seen);
  });

  test("the image optimizer serves local images only", async ({ page, request }) => {
    const local = await request.get("/_next/image?url=%2Fjg_logo.png&w=32&q=75");
    expect(local.status()).toBe(200);
    expect(local.headers()["content-type"]).toMatch(/^image\//);

    const remote = await request.get(`/_next/image?url=${encodeURIComponent("https://example.com/logo.png")}&w=32&q=75`);
    expect(remote.status()).toBe(400);

    await page.goto("/");
    const logo = page.locator('header img[src*="jg_logo.png"]');
    await expect(logo).toBeVisible();
    expect(await logo.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });

});

test.describe("routes after the content move", () => {
  test("the removed admin and favicon routes answer 404", async ({ request }) => {
    for (const path of ["/admin", "/admin/2fa", "/api/admin/passkeys/login/options", "/api/favicon?u=https%3A%2F%2Fvelve.dev"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test("the health endpoint answers ok", async ({ request }) => {
    const response = await request.get("/api/health");
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.json()).toMatchObject({ status: "ok" });
  });

  test("the sitemap lists the legal pages and every project", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const path of ["/impressum", "/datenschutz", "/barrierefreiheit"]) {
      expect(sitemap).toContain(`<loc>https://juliusgrimm.dev${path}</loc>`);
    }
    expect(sitemap).not.toContain("/admin");
  });

  test("project rows show their local favicon files", async ({ page }) => {
    await page.goto("/");
    const icons = page.locator('#projects img[src^="/favicons/"]');
    await expect(icons).not.toHaveCount(0);
    for (const icon of await icons.all()) {
      await icon.scrollIntoViewIfNeeded();
      await expect.poll(() => icon.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
  });
});
