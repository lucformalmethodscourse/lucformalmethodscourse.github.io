  
// Book layout and chapter destinations, based on MyST's plain_typst_book.
// The exported title can be plain text or a sequence (e.g. titles with a colon).
#let chapter-title(body) = {
  if body.has("text") { body.text }
  else if body.has("children") { body.children.map(chapter-title).join("", default: "") }
  else if body.has("body") { chapter-title(body.body) }
  else { "" }
}

#let leftCaption(it) = {
  set text(size: 8pt)
  set align(left)
  set par(justify: true)

  // Within the context of the element, you may use the counter
  context(it, {
    // MyST gives every text diagram the supplement "Program"; these are figures, not listings.
    let name = if repr(it.supplement) == repr([Program]) { [Figure] } else { it.supplement }
    text(weight: "bold")[#name #it.counter.display(it.numbering).]
  })

  h(4pt)
  set text(fill: black.lighten(20%), style: "italic")
  it.body
}


#let template(
  // FRONTPAGE.
  title: "Book Title",
  subtitle: none,
  authors: "Your name",
  author-url: none,
  affiliation: none,
  draft-status: none,
  draft-note: none,
  doi: none,
  cover: none,            // <— path to cover "images/cover.png"
  cover_width: 12cm,    
  coverposition: 1cm,
  justification: false,

  // TOC
  ToC_depth: 2,
  show_ToC: true,

  // PREFACE
  preface: none,

  // SPECIFICATION of output
  paper-size: "a4",       // https://typst.app/docs/reference/layout/page/#parameters-paper
  margin: (),                          
  linespacing: .5em,
  show_pagenumber: false,
  margin_top: 2cm,
  margin_bottom: 2cm,
  margin_left: 20%,
  margin_right: 10%,
  logo: none,
  logo_width: 10%,
  
  font: "Libertinus Serif", 
  fontsize: 11pt,

  theme: red.darken(30%),
  colorheadings: black,
  
  // The book's content.
  body
) = {

  // Keep the PDF metadata textual even when the printed byline is a link.
  set document(
    title: if subtitle == none { title } else { title + ": " + subtitle },
    author: authors,
  )

  set page(
    numbering: none,
    paper-size,
    ) //numbering off until first chapter
  
  set heading(numbering: (..args) => {
    let nums = args.pos()
    let level = nums.len()
    if level == 1 {[#numbering("1.", ..nums)]} else {[#numbering("1.1.1", ..nums)]}
    },   
    
)

  // Set figure numbering to x.y where x is chapter number and y is figure number within chapter

  set figure(numbering: (..args) => {
    // get current chapter number (first level of heading)
    let chapter = counter(heading).display((..nums) => nums.pos().at(0)) // nums is array of all levels, at(0) is first level, display formats it.  
    let fig = counter(figure).display("1")    // counter counts, display formats it
    [#chapter.#fig]
  })
  

  // Configure equation numbering and spacing.
  set math.equation(numbering: (..args) => {
    let chapter = counter(heading).display((..nums) => nums.pos().at(0))
    [(#chapter.#numbering("1)", ..args.pos())]
  })
  show math.equation: set block(spacing: 1em)


  // Configure lists.
  set enum(indent: 10pt, body-indent: 9pt)
  set list(indent: 10pt, body-indent: 9pt)

  // link behaviour
  show link: set text( fill: blue.darken(30%))

// COVERPAGE
  // Title, subtitle, 
  align(center, text(17pt, weight: "bold", fill: theme, title))
  if subtitle != none {
    align(center, text(14pt, fill: gray.darken(30%), subtitle))
  }

    if cover != none {
      v(coverposition)
      align(center, image((cover), width: cover_width))
    }

  // Keep the title-page byline separate from the preface's scholarly links.
  v(1em)
  if authors != none {
    let byline = if author-url != none { link(author-url, authors) } else { authors }
    align(center, text(12pt, byline))
  }
  if affiliation != none {
    align(center, text(11pt, fill: gray.darken(30%), affiliation))
  }

  // Keep the draft notice and DOI centered well above the footer pagination-check zone.
  if draft-status != none or draft-note != none or doi != none {
    v(3em)
    if draft-status != none {
      align(center, text(11pt, weight: "semibold", fill: gray.darken(40%), draft-status))
    }
    if draft-note != none {
      align(center, box(width: 75%, text(10pt, style: "italic", fill: gray.darken(30%), draft-note)))
    }
    if doi != none {
      v(0.5em)
      align(center, text(10pt, fill: gray.darken(30%))[DOI: #link("https://doi.org/" + doi, doi)])
    }
  }


// PREFACE, 
  if preface != none {
    pagebreak()
    place(top + left, 
      text(14pt, fill: theme, "Preface")
    )
    v(1em)
    set par(justify: true)
    align(center, box(width: 70%, text(11pt, overhang: true, font:  "New Computer Modern", fill: gray.darken(30%), preface)))
  }


//OUTLINE OF THE BOOK
  pagebreak()
  if show_ToC == true {
      
    show outline.entry.where(level: 1): it => {
      v(12pt, weak: true)
      
      strong(it)
    }
    // setting outline in themecolor
    outline(
    title: strong(text(fill: theme, "Contents")),
    depth: ToC_depth,
    indent: auto,
  )

  }

//RESETING NUMBERING
  show heading.where(level: 1): it => {
    // MyST already inserts a page break between exported chapters.
    // Reset all counters with a new chapter
    counter(figure).update(0)                // all figures (irrespective of kind)
    counter(figure.where(kind: table)).update(0) // specific for tables
    counter(math.equation).update(0)
    
    // An invisible anchor survives heading show rules and stays out of the TOC.
    [#metadata(none) #label("course-chapter:" + chapter-title(it.body))]
    it
  }

  //Heading colors
  show heading: set text(colorheadings)
  
  // Increase the built-in heading block's bottom spacing without adding a
  // separate spacer that could break the heading's keep-with-next behavior.
  show heading: it => {
    let below = (1.1em, 1em, 0.95em, 0.9em).at(it.level - 1, default: 0.85em)
    set block(below: below)
    it
  }

// PAGE LAYOUT OF CONTENT
  set page(
    numbering: if show_pagenumber == true {"1"} else {none},         //turn on numbering
    margin: (
      top: margin_top,
      bottom: margin_bottom,
      left: margin_left,
      right: margin_right 
      ),    //set left margin
    header: if logo != none { align(center)[#image(logo, width: logo_width)] } else { none },//include logo
  )   

  set text(
    font: font,
    size: fontsize
    )
  set par(
    leading: linespacing,
    justify: justification
    )

  counter(page).update(1)   //set number to 1

  // Display the book's contents.
  [#body]
}
