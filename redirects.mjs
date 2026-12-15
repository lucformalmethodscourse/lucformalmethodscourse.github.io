/** Keep published Sphinx URLs working after MyST builds the static site. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = '_build/html';
const chapters = [
  '10-overview', '15-softwareengineering', '20-foundations', '30-testing',
  '35-specification', '40-modelchecking', '50-rtverification', '70-summary',
  '80-software', '85-resources', '90-syllabi',
];

/** Fail the build if a destination page or syllabus section has moved. */
function redirect(source, destination) {
  const [page, anchor] = destination.split('#');
  const html = readFileSync(`${root}${page}index.html`, 'utf8');
  if (anchor && !html.includes(`id="${anchor}"`)) {
    throw new Error(`Missing redirect target ${destination}`);
  }
  writeFileSync(`${root}/${source}.html`, `<!doctype html>
<meta charset="utf-8">
<title>Course notes moved</title>
<script>location.replace("${page}" + location.search + (location.hash || "${anchor ? '#' + anchor : ''}"))</script>
<meta http-equiv="refresh" content="0; url=${destination}">
<a href="${destination}">Continue to the course notes</a>
`);
}

for (const chapter of chapters) {
  redirect(chapter, `/chapters/${chapter.slice(3)}/`);
}
redirect('testing', '/chapters/testing/');
redirect('genindex', '/');
redirect('search', '/');

// Preserve both Sphinx and MyST bookmarks for retired pages.
for (const chapter of ['95-todo']) {
  redirect(chapter, '/');
  const path = `chapters/${chapter.slice(3)}`;
  mkdirSync(`${root}/${path}`, { recursive: true });
  redirect(`${path}/index`, '/');
}

mkdirSync(`${root}/syllabi`, { recursive: true });
redirect('syllabi/2022Fall', '/chapters/syllabi/#sections-335-001-488-335-fall-2022');
redirect('syllabi/2024Spring', '/chapters/syllabi/#sections-335-001-488-001-spring-2024');
redirect('syllabi/2025Spring', '/chapters/syllabi/#sections-335-001-488-335-spring-2025');
redirect('syllabi/2026Spring', '/chapters/syllabi/#sections-335-001-488-335-spring-2026');
