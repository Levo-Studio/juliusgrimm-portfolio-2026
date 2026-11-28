import type { MetadataRoute } from "next";
import { getVisibleProjects } from "@/server/content";
import { projectMonthStart } from "@/lib/project-meta";

const baseUrl = "https://juliusgrimm.dev";

export const dynamic = "force-dynamic";

const LEGAL_PATHS = ["/impressum", "/datenschutz", "/barrierefreiheit"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const home: MetadataRoute.Sitemap[number] = {
    url: baseUrl,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 1
  };

  const legalRoutes: MetadataRoute.Sitemap = LEGAL_PATHS.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.2
  }));

  const projectRoutes: MetadataRoute.Sitemap = getVisibleProjects().map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: projectMonthStart(project.date),
    changeFrequency: "monthly",
    priority: 0.8
  }));

  return [home, ...legalRoutes, ...projectRoutes];
}
