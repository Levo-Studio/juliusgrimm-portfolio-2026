import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "@/proxy";
import { ANALYTICS_ORIGIN, ANALYTICS_SCRIPT_SRC } from "@/lib/analytics";

const request = (path: string, headers: Record<string, string> = {}): NextRequest =>
  new NextRequest(`http://localhost:3000${path}`, { headers });

const nonceOf = (csp: string | null): string | undefined => /'nonce-([^']+)'/.exec(csp ?? "")?.[1];

const forwarded = (response: Response, name: string): string | null => response.headers.get(`x-middleware-request-${name}`);

afterEach(() => vi.unstubAllEnvs());

describe("proxy security headers", () => {
  it("sets the hardening headers on every matched response", () => {
    const response = proxy(request("/"));
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("Permissions-Policy")).toBe("camera=(), microphone=(), geolocation=()");
  });

  it("sends a strict nonce-based CSP and forwards the same nonce to the render", () => {
    const response = proxy(request("/"));
    const csp = response.headers.get("Content-Security-Policy");
    const nonce = nonceOf(csp);

    expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(csp).toContain(`script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("img-src 'self' https: data:");
    expect(csp).toContain("font-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(forwarded(response, "content-security-policy")).toBe(csp);
    expect(forwarded(response, "x-nonce")).toBe(nonce);
  });

  it("allows connections to GitHub and to the analytics host the layout loads", () => {
    expect(ANALYTICS_ORIGIN).toBe(new URL(ANALYTICS_SCRIPT_SRC).origin);
    const csp = proxy(request("/")).headers.get("Content-Security-Policy");
    expect(csp).toContain(`connect-src 'self' https://api.github.com ${ANALYTICS_ORIGIN};`);
  });

  it("uses a different nonce for every request", () => {
    const nonces = new Set(Array.from({ length: 50 }, () => nonceOf(proxy(request("/")).headers.get("Content-Security-Policy"))));
    expect(nonces.size).toBe(50);
  });

  it("adds unsafe-eval only in development and HSTS / upgrade-insecure-requests only in production", () => {
    vi.stubEnv("NODE_ENV", "development");
    const dev = proxy(request("/"));
    expect(dev.headers.get("Content-Security-Policy")).toContain("'strict-dynamic' 'unsafe-eval'");
    expect(dev.headers.get("Content-Security-Policy")).not.toContain("upgrade-insecure-requests");
    expect(dev.headers.get("Strict-Transport-Security")).toBeNull();

    vi.stubEnv("NODE_ENV", "production");
    const prod = proxy(request("/"));
    expect(prod.headers.get("Content-Security-Policy")).not.toContain("unsafe-eval");
    expect(prod.headers.get("Content-Security-Policy")).toMatch(/; upgrade-insecure-requests$/);
    expect(prod.headers.get("Strict-Transport-Security")).toBe("max-age=63072000");
  });

  it("does not set cookies", () => {
    expect(proxy(request("/")).headers.get("set-cookie")).toBeNull();
    expect(proxy(request("/projects/reps")).headers.get("set-cookie")).toBeNull();
  });
});

describe("proxy matcher", () => {
  const matches = (url: string, headers?: Record<string, string>): boolean =>
    unstable_doesMiddlewareMatch({ config, url, headers });

  it("runs on pages, static files and API routes", () => {
    expect(matches("/")).toBe(true);
    expect(matches("/impressum")).toBe(true);
    expect(matches("/projects/reps")).toBe(true);
    expect(matches("/favicons/velve.dev.png")).toBe(true);
    expect(matches("/api/health")).toBe(true);
    expect(matches("/does-not-exist")).toBe(true);
  });

  it("skips build assets, optimised images, the favicon file and router prefetches", () => {
    expect(matches("/_next/static/chunks/main.js")).toBe(false);
    expect(matches("/_next/image?url=%2Fjg_logo.png&w=32&q=75")).toBe(false);
    expect(matches("/favicon.ico")).toBe(false);
    expect(matches("/projects/reps", { "next-router-prefetch": "1" })).toBe(false);
    expect(matches("/projects/reps", { purpose: "prefetch" })).toBe(false);
  });
});
