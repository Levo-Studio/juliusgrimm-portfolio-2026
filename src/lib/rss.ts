import type { Note } from "@/types/project";

const SITE_URL = "https://juliusgrimm.dev";
const FEED_TITLE = "Julius Grimm";

const XML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

const escapeXml = (value: string): string => value.replace(/[&<>"']/g, (char) => XML_ESCAPES[char]);

const pubDate = (day: string): string => new Date(`${day}T00:00:00Z`).toUTCString();

const item = (note: Note): string => {
  const link = `${SITE_URL}/notes/${note.slug}`;
  return [
    "<item>",
    `<title>${escapeXml(note.title)}</title>`,
    `<link>${link}</link>`,
    `<guid isPermaLink="true">${link}</guid>`,
    `<pubDate>${pubDate(note.date)}</pubDate>`,
    `<description>${escapeXml(note.summary)}</description>`,
    ...note.tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
    "</item>"
  ].join("");
};

export const rssFeed = (notes: Note[]): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "<channel>",
    `<title>${FEED_TITLE}</title>`,
    `<link>${SITE_URL}</link>`,
    "<description>Notes on what I build and the tools I trust.</description>",
    "<language>en</language>",
    `<atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>`,
    ...notes.map(item),
    "</channel>",
    "</rss>"
  ].join("\n");
