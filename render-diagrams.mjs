/** Authoring utility: generate adjacent SVGs from the course's Mermaid sources. */
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const images = join(root, 'chapters', 'images');
const config = join(images, 'mermaid.json');
const cli = '@mermaid-js/mermaid-cli@11.12.0';

/** Find editable sources in a single subject or across all subject directories. */
function sources(subject) {
  const dir = subject ? join(images, subject) : images;
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.mmd'))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  if (!files.length) throw new Error(`No Mermaid sources in ${relative(root, dir)}`);
  return files;
}

/** Render with the same configuration for every chapter; fail on a CLI error. */
function render(source, svg) {
  const result = spawnSync('npm', [
    'exec', '--yes', `--package=${cli}`, '--', 'mmdc',
    '-c', config, '-b', 'white', '-i', source, '-o', svg,
  ], { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Mermaid CLI failed for ${relative(root, source)}`);
}

try {
  const args = process.argv.slice(2);
  const check = args[0] === '--check';
  const [subject, ...extra] = check ? args.slice(1) : args;
  // Subject names are immediate directories, not arbitrary output paths.
  if (extra.length || (subject !== undefined && !/^[a-z0-9][a-z0-9-]*$/.test(subject))) {
    throw new Error('Usage: node render-diagrams.mjs [--check] [subject]');
  }
  const files = sources(subject);
  for (const source of files) {
    const svg = source.replace(/\.mmd$/, '.svg');
    if (check) {
      if (!statSync(svg, { throwIfNoEntry: false })?.isFile()) {
        throw new Error(`Missing generated SVG: ${relative(root, svg)}`);
      }
    } else {
      render(source, svg);
    }
  }
  console.log(`${check ? 'Checked SVG pairs for' : 'Rendered'} ${files.length} Mermaid diagram(s).`);
} catch (error) {
  console.error(`Diagrams: ${error.message}`);
  process.exitCode = 1;
}