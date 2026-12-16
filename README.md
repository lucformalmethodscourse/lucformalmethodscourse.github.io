# COMP 335/435: Formal Methods in Software Engineering

[Lecture notes](https://lucformalmethodscourse.github.io/) for COMP 335/435 at [Loyola University Chicago](https://luc.edu), taught by [Konstantin Läufer](https://github.com/klaeufer). The course focuses on formal methods for contemporary software engineering practice.

The notes are under construction for spring 2027.

## Licensing

- [CC BY 4.0](LICENSES/CC-BY-4.0.txt) covers the original lecture notes, exercises, diagrams, and other course materials.
- [MIT](LICENSES/MIT.txt) covers original code examples and formal specifications, including those embedded in the notes, along with build scripts and infrastructure.
- Third-party materials retain their respective licenses.

When sharing or adapting the course materials, credit Konstantin Läufer, link to the [course](https://lucformalmethodscourse.github.io/) and the [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/), and indicate any changes. Previously distributed MIT-licensed versions retain their original terms.

## Build the course

[![GitHub Pages](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml)
[![Release PDF](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml)

GitHub Actions builds the HTML site and the PDF independently. A PDF build failure remains visible in the Release PDF workflow but does not block deployment to GitHub Pages. Only version tags publish a PDF to GitHub Releases.

Use Node.js 24 and MyST Markdown. Run these commands from the repository root.

```sh
npm install --global mystmd@1.15.0
myst build --html --strict
node redirects.mjs
```

The website is in `_build/html/`. MyST uses `chapters/index.md` as the home page and orders the other Markdown files in `chapters/` by filename. The syllabi appendix includes the files in `chapters/syllabi/`. The redirect script preserves links to the previous site. Fetch the full Git history and tags to display the latest reachable release in both formats.

To build the PDF, install Typst 0.14.2 and JuliaMono 0.061 (the versions used by CI). Put `typst` on `PATH`, and install JuliaMono as a system font or set `TYPST_FONT_PATHS` to the directory containing its `.ttf` files. `typst fonts` should list `JuliaMono`. The book uses JuliaMono for code, with Typst’s bundled DejaVu Sans Mono as the fallback. No TeX installation is required.

```sh
myst build --typst --strict --ci
node check-references.mjs --typst
```

The release file is `_build/typst/formalmethods.pdf`.
Remove `_build/typst/` before rebuilding after a template change: MyST 1.15.0 can reuse previously copied template support files.

## Maintain the bibliography

Keep direct source links and reading guidance in the chapters. For a new Further reading item, add its record to `references.bib` and register its key in the Additional Resources appendix. Multiple recommendations for sections of *Theorem Proving in Lean 4* share the book's record. Run `node check-references.mjs` to verify coverage; CI also compares the exported reference lists with the source.
