/** Add stable PDF destinations to MyST's generated book without editing source chapters. */
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

/** Anchor each chapter include by its MyST slug; other includes keep their original meaning. */
function patchTypstChapters(book, stem) {
  // MyST 1.15 names chapter includes <book>-chapters.<slug>.typ.
  const prefix = `${stem}-chapters.`;
  return book.replace(/^(?:#metadata\(none\) <course-chapter:[a-zA-Z0-9_-]+>\r?\n)?(#include "([^"\r\n]+)\.typ")$/gm,
    (original, include, file) => {
      const slug = file.startsWith(prefix) && file.slice(prefix.length);
      if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) return original;
      // Invisible metadata gives links a destination without adding a TOC entry.
      return `#metadata(none) <course-chapter:${slug}>\n${include}`;
    });
}

const book = process.argv[2];
const source = readFileSync(book, 'utf8');
writeFileSync(book, patchTypstChapters(source, basename(book, extname(book))), 'utf8');