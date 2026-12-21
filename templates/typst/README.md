# PDF book template

Based on the MIT-licensed MyST `plain_typst_book` template at upstream commit `031d1bd7f930719979f994858cf0f71a85e570a5`. See `LICENSE` and the upstream repository listed in `template.yml`.

The local entry point applies the code font stack supplied by `build-pdf.mjs` (or DejaVu Sans Mono when compiled directly), resolves site-relative chapter links to PDF destinations, and prints all bibliography records. Build with `make pdf` so the wrapper can add chapter anchors using the slugs from MyST 1.15.0's generated include filenames. Link text and chapter titles need not match.

The `preface` part is rendered before the numbered export chapters. Its headings remain in the PDF outline but do not contribute to chapter numbering, so Overview starts at Chapter 1 in both formats.