import { describe, expect, it } from "vitest";
import { rssFeed } from "@/lib/rss";
import type { Note } from "@/types/project";

const note = (slug: string, title: string, date: string): Note => ({
  slug,
  title,
  date,
  summary: `Summary of <${title}> & more.`,
  tags: ["Velve Auth"],
  projects: [],
  draft: false,
  body: []
});

describe("rssFeed", () => {
  it("lists every note with title, link, date and escaped summary", () => {
    const feed = rssFeed([note("second", "Second & last", "2026-11-29"), note("first", "First", "2026-10-01")]);
    const document = new DOMParser().parseFromString(feed, "application/xml");

    expect(document.querySelector("parsererror")).toBeNull();
    const items = Array.from(document.querySelectorAll("item"), (entry) => ({
      title: entry.querySelector("title")?.textContent,
      link: entry.querySelector("link")?.textContent,
      date: entry.querySelector("pubDate")?.textContent,
      summary: entry.querySelector("description")?.textContent
    }));
    expect(items).toEqual([
      {
        title: "Second & last",
        link: "https://juliusgrimm.dev/notes/second",
        date: "Sun, 29 Nov 2026 00:00:00 GMT",
        summary: "Summary of <Second & last> & more."
      },
      {
        title: "First",
        link: "https://juliusgrimm.dev/notes/first",
        date: "Thu, 01 Oct 2026 00:00:00 GMT",
        summary: "Summary of <First> & more."
      }
    ]);
  });

  it("is a valid empty channel without notes", () => {
    const document = new DOMParser().parseFromString(rssFeed([]), "application/xml");
    expect(document.querySelector("parsererror")).toBeNull();
    expect(document.querySelector("channel > title")?.textContent).toBe("Julius Grimm");
    expect(document.querySelectorAll("item")).toHaveLength(0);
  });
});
