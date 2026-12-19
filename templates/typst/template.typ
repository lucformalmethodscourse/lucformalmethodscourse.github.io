// MyST book entry point: keep code typography, PDF links, and bibliography here.
#import "@preview/marge:0.1.0"
#import "style.typ": template, chapter-title
#import "aside_style.typ": aside
#show: template.with(

// title
  title: "[-doc.title-]",

// subtitle
[# if doc.subtitle #]
  subtitle: "[-doc.subtitle-]",
[# endif #]

// authors
[# if doc.authors #]
  authors: "[# for author in doc.authors #][- author.name -][# if not loop.last #], [# endif #][# endfor #]",
[# if doc.authors | length == 1 and doc.authors[0].url #]
  author-url: "[-doc.authors[0].url-]",
[# endif #]
[# endif #]
[# if doc.affiliations | length == 1 #]
  affiliation: "[-doc.affiliations[0].name-]",
[# endif #]


// logo for top page
[# if options.logo #]
  logo: "[-options.logo-]",
[# endif #]

// specify the with of the logo
[# if options.logo_width #]
  logo_width: [-options.logo_width-]%,
[# endif #]


// cover picture
[# if options.cover #]
  cover: "[-options.cover-]",
[# endif #]

[# if options.cover_width #]
  cover_width: [-options.cover_width-]cm,
[# endif #]

[# if options.coverposition #]
  coverposition: [-options.coverposition-]cm,
[# endif #]



//specify depth of table of contents

[# if options.show_ToC is defined#]
  show_ToC: [-options.show_ToC-],
[# endif #]

[# if options.ToC_depth #]
  ToC_depth: [-options.ToC_depth-],
[# endif #]



//Page settings
[# if options.papersize #]
  paper-size: "[-options.papersize-]",
[# endif #]

[# if options.show_pagenumber is defined #]
  show_pagenumber: [-options.show_pagenumber-],
[# endif #]

[# if options.margin_top #]
  margin_top: [-options.margin_top-]cm,
[# endif #]

[# if options.margin_bottom #]
  margin_bottom: [-options.margin_bottom-]cm,
[# endif #]

[# if options.margin_left #]
  margin_left: [-options.margin_left-]%,
[# endif #]

[# if options.margin_right #]
  margin_right: [-options.margin_right-]%,
[# endif #]

[# if options.colortheme #]
  theme: [-options.colortheme-],
[# endif #]

[# if options.colorheadings #]
  colorheadings: [-options.colorheadings-],
[# endif #]

[# if options.fontstyle #]
  font: "[-options.fontstyle-]",
[# endif #]

[# if options.fontsize #]
  fontsize: [-options.fontsize-]pt,
[# endif #]

[# if options.linespacing #]
  linespacing: [-options.linespacing-]em,
[# endif #]

[# if options.justification is defined #]
  justification: [-options.justification-],
[# endif #]

[# if options.preface is defined #]
  preface: "[-options.preface-]",
[# endif #]

// Title-page draft notice and DOI (kept as export options to avoid MyST DOI lookup).
[# if options.draft_status #]
  draft-status: "[-options.draft_status-]",
[# endif #]

[# if options.draft_note #]
  draft-note: "[-options.draft_note-]",
[# endif #]

[# if options.book_doi #]
  doi: "[-options.book_doi-]",
[# elif doc.doi #]
  doi: "[-doc.doi-]",
[# endif #]

)



[-IMPORTS-]

// MyST floats proof-family blocks. Keep them in reading order so a proof
// follows its claim and its scope stays with the argument.
#show place.where(float: true): it => it.body

// MyST uses top captions for formal blocks. Match the admonition title's left
// inset without restyling the bottom captions of figures, tables, and listings.
#show figure.caption.where(position: top): set align(left)

// MyST 1.15 emits chapter references as site URLs with the chapter title as link text.
// Use that shared title as a PDF destination, without a layout-dependent query.
#show link: it => {
  if type(it.dest) == str and it.dest.starts-with("/chapters/") {
    link(label("course-chapter:" + chapter-title(it.body)), it.body)
  } else {
    it
  }
}
// The PDF build supplies installed families; direct compilation uses the bundled font.
#let code-fonts = sys.inputs.at("course-code-fonts", default: "DejaVu Sans Mono").split("|")
#show raw: set text(font: code-fonts, ligatures: false, alternates: false)

// Captioned text diagrams must not split their aligned rows across pages.
#show figure.where(kind: "code"): it => block(breakable: false, it)

// MyST exports the References title as a regular heading even when its web
// title numbering is disabled. Keep it in the outline without a number.
#show heading.where(level: 1, body: [References]): set heading(numbering: none)
#show heading.where(level: 1, body: [Index]): set heading(numbering: none)

[# if parts.preface #]
// MyST supplies the part body without its document title. Scope the rule so
// the preface and its subsections stay in the outline without stepping counters.
#{
  set heading(numbering: none)
  [
= Preface

[-parts.preface-]
  ]
}
#pagebreak(weak: true)
[# endif #]
[-CONTENT-]
