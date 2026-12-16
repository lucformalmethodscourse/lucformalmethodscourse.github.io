# PDF book template

Based on the MIT-licensed MyST `plain_typst_book` template at upstream commit `031d1bd7f930719979f994858cf0f71a85e570a5`. See `LICENSE` and the upstream repository listed in `template.yml`.

The local entry point applies the code font stack supplied by `build-pdf.mjs` (or DejaVu Sans Mono when compiled directly), resolves the site-relative chapter links emitted by MyST 1.15.0 to PDF destinations, and prints all bibliography records. The chapter-link rule assumes each exported chapter has a unique title and that MyST uses that title as the link text.

The `preface` part is rendered before the numbered export chapters. Its headings remain in the PDF outline but do not contribute to chapter numbering, so Overview starts at Chapter 1 in both formats.