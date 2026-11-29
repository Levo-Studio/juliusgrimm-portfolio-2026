import { formatContentErrors, readContent } from "@/server/content/collect";

const snapshot = readContent(process.cwd());

if (snapshot.errors.length > 0) {
  console.error(`Content check failed:\n${formatContentErrors(snapshot.errors)}`);
  process.exit(1);
}

const visibleProjects = snapshot.projects.filter((project) => project.visible);
const draftNotes = snapshot.notes.filter((note) => note.draft);

console.log(
  `Content OK: ${snapshot.projects.length} projects (${visibleProjects.length} visible), ${snapshot.notes.length} notes (${draftNotes.length} drafts).`
);
