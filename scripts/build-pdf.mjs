/** Publish a fresh book PDF only after layout, caption, and pagination checks pass. */
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const pdf = join(cwd, '../_build/typst/formalmethods.pdf');
const preference = ['JuliaMono', 'JuliaMono Nerd Font', 'DejaVu Sans Mono'];

/** Use the same font search configuration as the compiler, without naming missing fonts. */
function availableCodeFonts() {
  const families = execFileSync('typst', ['fonts'], { cwd, encoding: 'utf8' });
  const available = new Set(families.trim().split(/\r?\n/));
  const fonts = preference.filter((name) => available.has(name));
  if (!fonts.length) throw new Error(`Typst could not find any code font: ${preference.join(', ')}`);
  return fonts;
}

/** Extract one text chunk per physical page, preserving pages with no text in the crop. */
function extractPages(pdf, args = []) {
  const pages = execFileSync('pdftotext', [...args, '-layout', pdf, '-'],
    { encoding: 'utf8' }).split('\f');
  if (pages.at(-1) === '') pages.pop(); // Poppler emits a separator after the last page.
  return pages.map((page) => page.replace(/\p{Cf}/gu, '').trim());
}

/** Format a positive physical page number as a lowercase Roman numeral. */
function roman(page) {
  let printed = '';
  for (const [value, symbol] of [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'],
    [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'],
    [5, 'v'], [4, 'iv'], [1, 'i']]) {
    printed += symbol.repeat(Math.floor(page / value));
    page %= value;
  }
  return printed;
}

/** Check printed folios and preface TOC entries, independently of PDF viewer page labels. */
function verifyPagination(pdf) {
  // US Letter crops: centered Roman folios and the right-hand Arabic number column.
  const center = extractPages(pdf, ['-r', '72', '-x', '266', '-y', '732', '-W', '80', '-H', '60']);
  const right = extractPages(pdf, ['-r', '72', '-x', '484', '-y', '732', '-W', '39', '-H', '60']);
  const pages = extractPages(pdf);
  if (center.length !== pages.length || right.length !== pages.length) {
    throw new Error('Could not extract footer text for every PDF page.');
  }
  const bodyStart = right.findIndex((footer) => footer === '1');
  const prefaceStart = pages.findIndex((page) => /^Preface\s*\n/u.test(page));
  if (bodyStart < 3 || prefaceStart < 2 || prefaceStart >= bodyStart || !/^Contents\s*\n/u.test(pages[1])) {
    throw new Error('Expected the title page, contents, and preface before Arabic page 1.');
  }
  if (center[0] || right[0]) throw new Error('Expected an unmarked title-page footer.');

  for (let index = 1; index < pages.length; index++) {
    const frontMatter = index < bodyStart;
    const expected = frontMatter ? roman(index + 1) : String(index - bodyStart + 1);
    const printed = frontMatter ? center[index] : right[index];
    if (printed !== expected || (frontMatter && right[index])) {
      throw new Error(`Physical PDF page ${index + 1}: expected printed page ${expected}, found ${printed || 'no footer'}${frontMatter && right[index] ? ` plus ${right[index]} at right` : ''}.`);
    }
  }

  // Preface entries precede the TOC's first numbered chapter. Match each entry
  // to the printed folio of a preface page containing the corresponding heading.
  const toc = pages.slice(1, prefaceStart).join('\n');
  const firstChapter = /^1\.\s+Overview\s+(?:\.\s*)+1$/mu.exec(toc);
  const entries = firstChapter ? [...toc.slice(0, firstChapter.index)
    .matchAll(/^\s*(.+?)\s+(?:\.\s*)+(\S+)$/gmu)] : [];
  if (entries[0]?.[1] !== 'Preface' || entries[0][2] !== center[prefaceStart]) {
    throw new Error('The contents must point to the printed Roman page for the Preface and Arabic page 1 for Overview.');
  }
  for (const [, heading, label] of entries.slice(1)) {
    const target = center.slice(prefaceStart, bodyStart).indexOf(label);
    if (target === -1 || !pages[prefaceStart + target].split('\n').some((line) => line.trim() === heading)) {
      throw new Error(`Contents entry “${heading}” does not match a preface heading on printed page ${label}.`);
    }
  }
  console.log(`PDF pagination verified: ii–${roman(bodyStart)}, then 1–${pages.length - bodyStart}; contents references match.`);
}

/** Reject any surviving "Program X.Y:" diagram caption; program listings are not used in these diagrams. */
function verifyFigureLabels(pdf) {
  const text = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8' });
  const stray = text.match(/Program \d+\.\d+:/g) ?? [];
  if (stray.length) throw new Error(`${stray.length} diagram caption(s) still use "Program": ${stray[0]} …`);
  const figures = text.match(/Figure \d+\.\d+:/g)?.length ?? 0;
  if (!figures) throw new Error('No "Figure X.Y:" diagram captions found.');
  console.log(`Diagram captions verified: ${figures} figures, no "Program" labels.`);
}

/** Intercept MyST's compile so only a successful, verified PDF reaches the output path. */
function build(fonts) {
  const shim = mkdtempSync(join(tmpdir(), 'course-typst-'));
  try {
    const diagnostics = join(shim, 'compile.stderr');
    const compileStatus = join(shim, 'compile.status');
    const candidate = join(shim, 'formalmethods.pdf');
    // MyST 1.15 invokes `typst compile` itself and doesn't accept compiler arguments.
    writeFileSync(join(shim, 'typst'), `#!/bin/sh
PATH="$COURSE_TYPST_PATH"
export PATH
if [ "$1" = compile ]; then
  shift
  (
    set -e
    input="$1"
    dir=$(dirname "$input")
    # Relabel MyST's generated text diagrams without changing the Markdown.
    for f in "$dir"/*.typ; do
      sed 's/supplement: .Program.,/supplement: [Figure],/' "$f" > "$f.tmp"
      mv "$f.tmp" "$f"
    done
    node "${join(cwd, 'patch-typst-chapters.mjs')}" "$input"
    node "${join(cwd, 'patch-typst-index.mjs')}" "$dir"
    typst compile --input "course-code-fonts=$COURSE_CODE_FONTS" "$input" "$COURSE_TYPST_PDF"
  ) 2>"$COURSE_TYPST_DIAGNOSTICS"
  status=$?
  echo "$status" > "$COURSE_TYPST_STATUS"
  cat "$COURSE_TYPST_DIAGNOSTICS" >&2
  exit "$status"
fi
exec typst "$@"
`, { mode: 0o700 });
    console.log(`PDF code fonts: ${fonts.join(' → ')}`);
    const result = spawnSync('myst', ['build', '--typst', '--strict', '--ci'], {
      cwd,
      stdio: 'inherit',
      env: {
        ...process.env,
        PATH: `${shim}${delimiter}${process.env.PATH}`,
        COURSE_TYPST_PATH: process.env.PATH,
        COURSE_CODE_FONTS: fonts.join('|'),
        COURSE_TYPST_DIAGNOSTICS: diagnostics,
        COURSE_TYPST_STATUS: compileStatus,
        COURSE_TYPST_PDF: candidate,
      },
    });
    if (result.error) throw result.error;
    // MyST can log the compiler error but still exit zero.
    const status = existsSync(compileStatus) ? readFileSync(compileStatus, 'utf8').trim() : null;
    if (status !== null && status !== '0') {
      throw new Error(`Typst compile step exited with status ${status}; see diagnostics above.`);
    }
    if (result.status !== 0) return result.status ?? 1;
    if (status === null) throw new Error('MyST did not complete the Typst compile step.');
    const outputFile = statSync(candidate, { throwIfNoEntry: false });
    if (!outputFile?.isFile() || outputFile.size === 0) {
      throw new Error('Typst reported success but did not produce a fresh PDF.');
    }

    // Both supported Typst versions can emit a PDF and exit zero without converging.
    const output = stripVTControlCharacters(readFileSync(diagnostics, 'utf8'));
    if (/^warning: (?:layout|document) did not converge\b/im.test(output)) {
      throw new Error('Typst layout did not converge; the generated PDF is not valid for release. Try building with JuliaMono.');
    }
    verifyFigureLabels(candidate);
    verifyPagination(candidate);
    copyFileSync(candidate, pdf);
    return 0;
  } finally {
    rmSync(shim, { recursive: true, force: true });
  }
}

try {
  process.exitCode = build(availableCodeFonts());
} catch (error) {
  const message = error.code === 'ENOENT' && error.path === 'pdftotext'
    ? 'Install Poppler (pdftotext) to verify printed page numbers.'
    : error.message;
  console.error(`PDF build failed: ${message}`);
  process.exitCode = 1;
}