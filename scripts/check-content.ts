import { formatContentErrors, readContent } from "@/server/content/collect";
import { getFaviconUrl } from "@/server/favicons";
import { getProjectSiteUrl } from "@/lib/project-icon";
import type { Project } from "@/types/project";

const missingFaviconWarning = (project: Project): string | null => {
  const siteUrl = getProjectSiteUrl(project.links);
  if (!siteUrl) return `${project.slug}: no own site link, the letter tile is shown instead of a favicon`;
  if (!getFaviconUrl(siteUrl)) return `${project.slug}: no favicon file for ${siteUrl}, run pnpm favicons`;
  return null;
};

const snapshot = readContent(process.cwd());

if (snapshot.errors.length > 0) {
  console.error(`Content check failed:\n${formatContentErrors(snapshot.errors)}`);
  process.exit(1);
}

const visibleProjects = snapshot.projects.filter((project) => project.visible);
const draftNotes = snapshot.notes.filter((note) => note.draft);

const visibleFocusProjects = visibleProjects.filter((project) => project.section === "focus");

for (const warning of visibleFocusProjects.map(missingFaviconWarning)) {
  if (warning) console.warn(`warning: ${warning}`);
}

console.log(
  `Content OK: ${snapshot.projects.length} projects (${visibleProjects.length} visible), ${snapshot.notes.length} notes (${draftNotes.length} drafts).`
);
