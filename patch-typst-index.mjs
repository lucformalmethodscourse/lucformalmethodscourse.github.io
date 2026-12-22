/** Normalize MyST's generated book index while preserving its links and primary references. */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HEADING_RE = /^\/ ([A-Za-z0-9]):\s*(.*)$/;
// Heading links are textual See/See also references, not page destinations.
const PAGE_LINK = /#link\(<(index-(?!heading-)[^>]+)>\)\[[^\]]+\]/.source;
const PAGE_REF = `(?:#emph\\[${PAGE_LINK}\\]|${PAGE_LINK})`;
const LINK_RUN_RE = new RegExp(`${PAGE_REF}(?:\\s*,\\s*${PAGE_REF})*`, "g");
const SINGLE_REF_RE = new RegExp(PAGE_REF, "g");

const TYPST_HELPER = `// Resolve and sort printed folios; fail the build if a target is missing.
#let idx-pages(..refs) = context {
  let pages = refs.pos().map(((lbl, primary)) => {
    let locs = query(lbl)
    if locs.len() == 0 {
      panic("Unresolved index destination: " + repr(lbl))
    }
    let pg = counter(page).at(locs.first().location()).first()
    (pg, lbl, primary)
  })
  // Prefer the primary destination when two references share a folio.
  pages = pages.sorted(key: ((pg, _, primary)) => (pg, if primary { 0 } else { 1 }))
  let previous = none
  let items = ()
  for (pg, lbl, primary) in pages {
    if pg != previous {
      previous = pg
      let item = link(lbl)[#pg]
      items.push(if primary { emph(item) } else { item })
    }
  }
  items.join(", ")
}
`;

/** Convert each contiguous page-link list into one call, keeping emphasis per destination. */
function replaceLinksWithPages(line) {
  return line.replace(LINK_RUN_RE, (run) => {
    const refs = [...run.matchAll(SINGLE_REF_RE)].map(([, primary, ordinary]) =>
      `(<${primary ?? ordinary}>, ${primary !== undefined})`
    );
    return `#idx-pages(${refs.join(", ")})`;
  });
}

/** Sort index headings and entries without giving case a separate sort order. */
function cmpCaseInsensitive(a, b) {
  return a.localeCompare(b, "en", { sensitivity: "base" });
}

/** Patch each generated index once; leave directories without an index untouched. */
export function patchTypstIndex(typstDir = "_build/typst") {
  if (!existsSync(typstDir)) return;

  const indexFiles = readdirSync(typstDir).filter((f) =>
    f.endsWith("bookindex.typ")
  );

  for (const file of indexFiles) {
    const targetPath = join(typstDir, file);
    const text = readFileSync(targetPath, "utf8");
    if (text.includes("#let idx-pages(")) continue;

    const rawLines = text.split(/\r?\n/);
    const preamble = [];
    /** @type {Map<string, Array<{ head: string, rest: string, children: string[] }>>} */
    const groups = new Map();
    let currentGroup = null;
    let currentEntry = null;

    for (const rawLine of rawLines) {
      const headMatch = rawLine.match(HEADING_RE);
      if (headMatch) {
        const letter = headMatch[1].toUpperCase();
        if (!groups.has(letter)) groups.set(letter, []);
        currentGroup = groups.get(letter);

        const body = replaceLinksWithPages(headMatch[2].trim());
        const colonIdx = body.indexOf(":");
        const head = colonIdx >= 0 ? body.slice(0, colonIdx).trim() : body;
        const rest = colonIdx >= 0 ? body.slice(colonIdx + 1).trim() : "";

        currentEntry = { head, rest, children: [] };
        currentGroup.push(currentEntry);
        continue;
      }

      if (!currentGroup) {
        preamble.push(rawLine);
        continue;
      }

      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      if (trimmed.startsWith("-") && currentEntry) {
        currentEntry.children.push(replaceLinksWithPages(trimmed));
      } else {
        const body = replaceLinksWithPages(trimmed);
        const colonIdx = body.indexOf(":");
        const head = colonIdx >= 0 ? body.slice(0, colonIdx).trim() : body;
        const rest = colonIdx >= 0 ? body.slice(colonIdx + 1).trim() : "";

        currentEntry = { head, rest, children: [] };
        currentGroup.push(currentEntry);
      }
    }

    const sortedLetters = [...groups.keys()].sort(cmpCaseInsensitive);
    const bodyLines = [];

    for (const letter of sortedLetters) {
      const rawEntries = groups.get(letter);

      for (const e of rawEntries) {
        if (e.rest.length === 0 && e.children.length === 0) {
          console.warn(
            `Index warning (${file}): "${e.head}" has no page numbers or sub-entries.`
          );
        }
      }

      const entries = rawEntries
        .filter((e) => e.rest.length > 0 || e.children.length > 0)
        .sort((a, b) => cmpCaseInsensitive(a.head, b.head));

      if (entries.length === 0) continue;

      entries.forEach((entry, idx) => {
        entry.children.sort(cmpCaseInsensitive);
        const formatted = entry.rest
          ? `${entry.head}: ${entry.rest}`
          : `${entry.head}:`;

        if (idx === 0) {
          bodyLines.push(
            `/ ${letter}: ${formatted} <index-heading-${letter.toLowerCase()}>`
          );
        } else {
          bodyLines.push("");
          bodyLines.push(`  ${formatted}`);
        }

        for (const child of entry.children) {
          bodyLines.push("");
          bodyLines.push(`    ${child}`);
        }
      });

      bodyLines.push("");
    }

    const insertAt = preamble[0]?.startsWith("#import") ? 1 : 0;
    preamble.splice(insertAt, 0, `\n${TYPST_HELPER}`);

    // Keep the chapter heading full width and let only the entries flow in columns.
    const indexBody = bodyLines.length
      ? ["#columns(2, gutter: 1.5em)[", ...bodyLines, "]"]
      : [];
    writeFileSync(
      targetPath,
      [...preamble, ...indexBody].join("\n") + "\n",
      "utf8"
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  patchTypstIndex(process.argv[2] ?? "_build/typst");
}
