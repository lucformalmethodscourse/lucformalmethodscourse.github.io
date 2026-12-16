/** Keep published Sphinx URLs working after MyST builds the static site. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = '_build/html';
const chapters = [
  '10-overview', '15-softwareengineering', '20-foundations', '30-testing',
  '35-specification', '40-modelchecking', '50-rtverification', '70-summary',
  '80-software', '85-resources', '90-syllabus',
];

/** Check local page and anchor targets before writing a legacy redirect. */
function redirect(source, destination) {
  const [page, anchor] = destination.split('#');
  if (page.startsWith('/')) {
    const html = readFileSync(`${root}${page}index.html`, 'utf8');
    if (anchor && !html.includes(`id="${anchor}"`)) {
      throw new Error(`Missing redirect target ${destination}`);
    }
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
// Preserve legacy URLs without republishing past syllabi in the book.
mkdirSync(`${root}/chapters/syllabi`, { recursive: true });
redirect('90-syllabi', '/chapters/syllabus/');
redirect('chapters/syllabi/index', '/chapters/syllabus/');
for (const term of ['2022Fall', '2024Spring', '2025Spring']) {
  const archive = `notes/syllabi/${term}.md`;
  readFileSync(new URL(archive, import.meta.url));
  redirect(`syllabi/${term}`, `https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/blob/main/${archive}`);
}
// The current appendix no longer has a term-specific section heading.
redirect('syllabi/2026Spring', '/chapters/syllabus/');
