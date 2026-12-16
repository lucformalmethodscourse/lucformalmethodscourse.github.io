/** Build the book with only the available code fonts, in release preference order. */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const preference = ['JuliaMono Nerd Font', 'JuliaMono', 'DejaVu Sans Mono'];

/** Use the same font search configuration as the compiler, without naming missing fonts. */
function availableCodeFonts() {
  const families = execFileSync('typst', ['fonts'], { cwd, encoding: 'utf8' });
  const available = new Set(families.trim().split(/\r?\n/));
  const fonts = preference.filter((name) => available.has(name));
  if (!fonts.length) throw new Error(`Typst could not find any code font: ${preference.join(', ')}`);
  return fonts;
}

/** Forward MyST's Typst calls, adding the font input only to compilation. */
function build(fonts) {
  const shim = mkdtempSync(join(tmpdir(), 'course-typst-'));
  try {
    // MyST 1.15 invokes `typst compile` itself and doesn't accept compiler arguments.
    writeFileSync(join(shim, 'typst'), `#!/bin/sh
PATH="$COURSE_TYPST_PATH"
export PATH
if [ "$1" = compile ]; then
  shift
  exec typst compile --input "course-code-fonts=$COURSE_CODE_FONTS" "$@"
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
      },
    });
    if (result.error) throw result.error;
    return result.status ?? 1;
  } finally {
    rmSync(shim, { recursive: true, force: true });
  }
}

try {
  process.exitCode = build(availableCodeFonts());
} catch (error) {
  console.error(`PDF build failed: ${error.message}`);
  process.exitCode = 1;
}