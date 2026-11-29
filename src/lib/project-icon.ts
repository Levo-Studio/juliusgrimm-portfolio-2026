import { hostnameOf } from "@/lib/favicon-parse";
import { LINE_ICONS, type LineIcon } from "@/lib/line-icons";
import type { ProjectLink } from "@/types/project";

const GITHUB_HOSTS = new Set(["github.com", "www.github.com"]);
const NPM_HOSTS = new Set(["npmjs.com", "www.npmjs.com"]);
const CODE_HOSTS = new Set([...GITHUB_HOSTS, "gitlab.com", "www.gitlab.com", "bitbucket.org"]);

const isOwnSite = (link: ProjectLink): boolean => {
  const hostname = hostnameOf(link.url);
  return hostname !== null && !CODE_HOSTS.has(hostname);
};

export const getProjectSiteUrl = (links: ProjectLink[]): string | null => links.find(isOwnSite)?.url ?? null;

export const getLinkIcon = (url: string): LineIcon => {
  const hostname = hostnameOf(url);
  if (hostname && GITHUB_HOSTS.has(hostname)) return LINE_ICONS.github;
  if (hostname && NPM_HOSTS.has(hostname)) return LINE_ICONS.package;
  return LINE_ICONS.globe;
};
