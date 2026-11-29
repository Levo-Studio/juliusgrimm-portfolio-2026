import { getNotes } from "@/server/content";
import { rssFeed } from "@/lib/rss";

export const dynamic = "force-dynamic";

export const GET = (): Response =>
  new Response(rssFeed(getNotes()), { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
