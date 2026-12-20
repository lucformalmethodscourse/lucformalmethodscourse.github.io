# Formal Methods for Software Engineers

*From Requirements to Evidence*

[![Figshare DOI: 10.6084/m9.figshare.35353159](https://img.shields.io/badge/DOI-10.6084%2Fm9.figshare.35353159-blue)](https://doi.org/10.6084/m9.figshare.35353159)
[![GitHub Pages](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml)
[![Release PDF](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml)

[Read the open textbook](https://lucformalmethodscourse.github.io/) by [Konstantin Läufer](https://laufer.cs.luc.edu/). It grew out of COMP 335/435: Formal Methods in Software Engineering at [Loyola University Chicago](https://www.luc.edu/cs/).

[Archived PDF on Figshare](https://doi.org/10.6084/m9.figshare.35353159) · [Latest GitHub release](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/releases/latest)

## How to cite this book

Läufer, Konstantin. *Formal Methods for Software Engineers: From Requirements to Evidence*. Spring 2027 edition. Figshare, December 2026. DOI: [10.6084/m9.figshare.35353159](https://doi.org/10.6084/m9.figshare.35353159).

```bibtex
@book{laufer2026formal,
  author    = {Läufer, Konstantin},
  title     = {Formal Methods for Software Engineers:
               From Requirements to Evidence},
  edition   = {Spring 2027},
  publisher = {Figshare},
  year      = {2026},
  month     = dec,
  doi       = {10.6084/m9.figshare.35353159},
  url       = {https://doi.org/10.6084/m9.figshare.35353159}
}
```

## Licensing

- [CC BY 4.0](LICENSES/CC-BY-4.0.txt) covers the original textbook content, exercises, diagrams, and other course materials.
- [MIT](LICENSES/MIT.txt) covers original code examples and formal specifications, including those embedded in the book, along with build scripts and infrastructure.
- Third-party materials retain their respective licenses.

When sharing or adapting these materials, credit Konstantin Läufer, link to the [book](https://lucformalmethodscourse.github.io/) and the [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/), and indicate any changes. Previously distributed MIT-licensed versions retain their original terms.

## Build the book

GitHub Actions builds the HTML site and the PDF independently. A PDF build failure remains visible in the Release PDF workflow but does not block deployment to GitHub Pages. Only version tags publish a PDF to GitHub Releases.

Use Node.js 24 and MyST Markdown. Run these commands from the repository root.

```sh
npm install --global mystmd@1.15.0
myst build --html --strict
node redirects.mjs
```

The website is in `_build/html/`. MyST uses `chapters/index.md` as the home page and orders the other Markdown files in `chapters/` by filename. The syllabus appendix contains a copy of the most recent archived syllabus; the originals in `notes/syllabi/` are not part of the book. When adding a new syllabus to the archive, replace the copy in `chapters/90-syllabi.md` and update the syllabus redirects in `redirects.mjs`. The redirect script preserves links to the previous site. Fetch the full Git history and tags to display the latest reachable release in both formats.

To build the PDF on macOS or Linux, put `typst` and Poppler's `pdftotext` on `PATH` (CI uses Typst 0.14.2). No TeX installation is required. The PDF build uses whichever of these code fonts Typst can see, in this order: **JuliaMono → JuliaMono Nerd Font → DejaVu Sans Mono**. JuliaMono is recommended; CI installs JuliaMono 0.061 and checks that the release PDF embeds it.

To use either JuliaMono family, install it as a system font or set `TYPST_FONT_PATHS` to the directory containing its `.ttf` files. Run `typst fonts` to check discovery; the build also prints the ordered list it will use.

```sh
node build-pdf.mjs
node check-references.mjs --typst
```

The release file is `_build/typst/formalmethods.pdf`. Use `node build-pdf.mjs` rather than bare `myst build --typst`: the wrapper supplies the preferred fonts to MyST's Typst export, rejects Typst nonconvergence even if it emits a PDF, and checks the printed page numbers. DejaVu Sans Mono remains a fallback, but it can trigger nonconvergence; if it does, install JuliaMono and rebuild.
To check the embedded fonts, run `pdffonts _build/typst/formalmethods.pdf` (from Poppler).
Remove `_build/typst/` before rebuilding after a template change: MyST 1.15.0 can reuse previously copied template support files.

## Maintain the bibliography

Keep direct source links and reading guidance in the chapters. For a new Further reading item, add its record to `references.bib` and register its key in `chapters/75-references.md`. Multiple recommendations for sections of *Theorem Proving in Lean 4* share the book's record. Run `node check-references.mjs` to verify coverage; CI also compares the exported reference lists with the source.
