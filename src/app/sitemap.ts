import type { MetadataRoute } from "next";
import { getNotes, getVisibleProjects } from "@/server/content";
import { projectMonthStart } from "@/lib/project-meta";

const baseUrl = "https://juliusgrimm.dev";

export const dynamic = "force-dynamic";

const LEGAL_PATHS = ["/impressum", "/datenschutz", "/barrierefreiheit"];

export default function sitemap(): MetadataRoute.Sitemap {
  const home: MetadataRoute.Sitemap[number] = {
    url: baseUrl,
    changeFrequency: "monthly",
    priority: 1
  };

  const legalRoutes: MetadataRoute.Sitemap = LEGAL_PATHS.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "yearly",
    priority: 0.2
  }));

  const projectRoutes: MetadataRoute.Sitemap = getVisibleProjects().map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: projectMonthStart(project.date),
    changeFrequency: "monthly",
    priority: 0.8
  }));

  const notes = getNotes();
  const writingIndex: MetadataRoute.Sitemap = notes.length > 0 ? [{ url: `${baseUrl}/notes`, changeFrequency: "monthly", priority: 0.6 }] : [];

  const noteRoutes: MetadataRoute.Sitemap = notes.map((note) => ({
    url: `${baseUrl}/notes/${note.slug}`,
    lastModified: new Date(`${note.date}T00:00:00Z`),
    changeFrequency: "yearly",
    priority: 0.6
  }));

  return [home, ...legalRoutes, ...projectRoutes, ...writingIndex, ...noteRoutes];
}
