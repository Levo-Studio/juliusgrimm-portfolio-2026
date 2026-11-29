import { describe, expect, it } from "vitest";
import { ANALYTICS_WEBSITE_ID, isTrackablePageView, pageViewRequest, truncateIp } from "@/lib/analytics";

const visit = (url: string, headers: Record<string, string> = {}): Request =>
  new Request(url, {
    headers: {
      "sec-fetch-dest": "document",
      "user-agent": "Mozilla/5.0 Firefox/140.0",
      "x-forwarded-for": "203.0.113.57, 10.0.0.1",
      "accept-language": "de-DE,de;q=0.9,en;q=0.8",
      referer: "https://github.com/",
      ...headers
    }
  });

describe("truncateIp", () => {
  it("drops the last IPv4 octet", () => {
    expect(truncateIp("203.0.113.57")).toBe("203.0.113.0");
  });

  it("keeps only the first 48 bits of an IPv6 address", () => {
    expect(truncateIp("2a02:8108:1234:5678:9abc::1")).toBe("2a02:8108:1234::");
    expect(truncateIp("[2001:db8::1]")).toBe("2001:db8:0::");
  });

  it("treats IPv4-mapped IPv6 addresses as IPv4", () => {
    expect(truncateIp("::ffff:198.51.100.7")).toBe("198.51.100.0");
  });

  it("rejects anything that is not an IP address", () => {
    expect(truncateIp("")).toBeNull();
    expect(truncateIp("unknown")).toBeNull();
    expect(truncateIp("300.1.1.1")).toBeNull();
    expect(truncateIp("1:2:3:4:5:6:7:8:9")).toBeNull();
  });
});

describe("isTrackablePageView", () => {
  it("counts document requests and client-side navigations on the live host", () => {
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/projects/velve"))).toBe(true);
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/", { "sec-fetch-dest": "empty", rsc: "1" }))).toBe(true);
  });

  it("ignores other hosts, assets, API routes and prefetches", () => {
    expect(isTrackablePageView(visit("http://localhost:3000/"))).toBe(false);
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/api/health"))).toBe(false);
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/favicons/velve.dev.svg"))).toBe(false);
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/sitemap.xml"))).toBe(false);
    expect(
      isTrackablePageView(visit("https://juliusgrimm.dev/", { "sec-fetch-dest": "empty", rsc: "1", "next-router-prefetch": "1" }))
    ).toBe(false);
  });

  it("respects Do Not Track and Global Privacy Control", () => {
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/", { dnt: "1" }))).toBe(false);
    expect(isTrackablePageView(visit("https://juliusgrimm.dev/", { "sec-gpc": "1" }))).toBe(false);
  });
});

describe("pageViewRequest", () => {
  it("forwards only the truncated IP, never the full one", async () => {
    const forwarded = pageViewRequest(visit("https://juliusgrimm.dev/projects/velve?ref=secret"));
    expect(forwarded).not.toBeNull();
    expect(forwarded?.headers.get("x-forwarded-for")).toBe("203.0.113.0");
    expect(forwarded?.headers.get("x-client-ip")).toBe("203.0.113.0");
    const body = await forwarded?.text();
    expect(body).not.toContain("203.0.113.57");
    expect(JSON.parse(body ?? "{}")).toEqual({
      type: "event",
      payload: {
        website: ANALYTICS_WEBSITE_ID,
        hostname: "juliusgrimm.dev",
        url: "/projects/velve",
        referrer: "https://github.com/",
        language: "de-DE"
      }
    });
  });

  it("sends nothing without a valid client IP", () => {
    expect(pageViewRequest(visit("https://juliusgrimm.dev/", { "x-forwarded-for": "garbage" }))).toBeNull();
  });
});
