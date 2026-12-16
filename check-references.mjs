/** Keep the source bibliography, chapter reading links, and exported reference lists in sync. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const list = (path) => readdirSync(new URL(path, import.meta.url));

/** Compare membership and cardinality, so duplicate entries also fail the check. */
function sameKeys(actual, expected, label) {
  assert.deepEqual([...actual].sort(), [...expected].sort(), label);
}

/** Extract records in the course's line-oriented BibTeX format. */
function records(bib) {
  return bib.split(/(?=^@)/m).flatMap((entry) => {
    const record = entry.match(/^@\w+\{([^,]+),([\s\S]*)$/);
    return record ? [record] : [];
  });
}

/** Map linked Lean sections to their single book record; other URLs identify individual resources. */
function readingWork(link) {
  const url = new URL(link);
  if (url.origin === 'https://lean-lang.org' && url.pathname.startsWith('/theorem_proving_in_lean4/')) {
    return `${url.origin}/theorem_proving_in_lean4/`;
  }
  return url.href;
}

const bib = records(read('references.bib'));
const keys = bib.map(([, key]) => key);
const urls = bib.map(([, key, body]) => {
  const url = body.match(/^\s*url\s*=\s*\{([^}]+)\}/m)?.[1];
  assert.ok(url, `Missing URL in ${key}`);
  return readingWork(url);
});
assert.equal(new Set(keys).size, keys.length, 'Duplicate BibTeX keys');
assert.equal(new Set(urls).size, urls.length, 'Duplicate bibliographic URLs');
const dois = bib.flatMap(([, , body]) => [...body.matchAll(/^\s*doi\s*=\s*\{([^}]+)\}/gm)]
  .map(([, doi]) => doi.toLowerCase()));
assert.equal(new Set(dois).size, dois.length, 'Duplicate DOIs');

const appendix = read('chapters/85-resources.md');
sameKeys([...appendix.matchAll(/@([\w-]+)/g)].map(([, key]) => key), keys, 'Appendix citation keys');

let readingCount = 0;
for (const file of list('chapters/').filter((name) => name.endsWith('.md'))) {
  const section = read(`chapters/${file}`).split(/^## Further reading\s*$/m)[1]?.split(/^#{1,2} /m)[0];
  if (!section) continue;
  for (const [, item] of section.matchAll(/^- (.+)$/gm)) {
    const link = item.match(/\]\((https?:\/\/[^\s)]+)\)/)?.[1];
    assert.ok(link && urls.includes(readingWork(link)), `${file}: reading not in bibliography: ${item}`);
    readingCount += 1;
  }
}

const format = process.argv[2];
if (format === '--html') {
  const appendixJson = 'chapters.resources.json';
  const pages = list('_build/html/').filter((file) => file.endsWith('.json'));
  assert.ok(pages.includes(appendixJson), 'No exported Additional Resources page');
  for (const name of pages) {
    const page = JSON.parse(read(`_build/html/${name}`));
    const citations = page.references?.cite?.order ?? [];
    sameKeys(citations, name === appendixJson ? keys : [], `${name}: generated references`);
  }
  assert.ok(read('_build/html/chapters/resources/index.html').includes('id="cite-'), 'No rendered HTML bibliography');
} else if (format === '--typst') {
  sameKeys(records(read('_build/typst/main.bib')).map(([, key]) => key), keys, 'Exported BibTeX keys');
  const book = read('_build/typst/formalmethods.typ');
  assert.equal([...book.matchAll(/\bbibliography\(/g)].length, 1, 'Expected one PDF bibliography');
  assert.match(book, /\bbibliography\("main\.bib",[^\n]*\bfull:\s*true/, 'Typst must print uncited readings');
  assert.ok(read('_build/typst/formalmethods.pdf').startsWith('%PDF-'), 'No compiled PDF');
} else {
  assert.equal(format, undefined, 'Expected --html, --typst, or no argument');
}

console.log(`References checked: ${readingCount} reading selections, ${keys.length} bibliography entries${format ? ` (${format.slice(2)})` : ''}.`);