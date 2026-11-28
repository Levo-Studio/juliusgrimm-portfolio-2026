import type { ProjectLink } from "@/types/project";

const CODE_HOSTS = new Set(["github.com", "www.github.com", "gitlab.com", "www.gitlab.com", "bitbucket.org"]);

const isOwnSite = (link: ProjectLink): boolean => {
  try {
    return !CODE_HOSTS.has(new URL(link.url).hostname.toLowerCase());
  } catch {
    return false;
  }
};

export const getProjectSiteUrl = (links: ProjectLink[]): string | null => links.find(isOwnSite)?.url ?? null;
