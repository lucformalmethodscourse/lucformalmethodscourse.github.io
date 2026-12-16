---
numbering:
  title: false
  # MyST would otherwise restart the next numbered chapter at 1.
  heading_1:
    continue: true
---

(chapter-references)=

# References

```{div}
:class: course-references-intro

This bibliography collects works cited in the textbook, including all selections from the **Further reading** sections. Those sections suggest where to start and explain how each reading connects to the chapter.

```

<!-- MyST collects these keys before filtering the no-pdf block, so both exports
     use the same records from references.bib. -->
+++ {"no-pdf": true}

```{div}
:class: hidden

[@alloy6-guide; @alloy-language-reference; @apache2021log4shell; @avigad-lean4; @colombo2022runtime; @course-example-repositories; @cunha-practical-alloy; @davis2023chatgpt; @falcone2013tutorial; @grenning2016zombies; @irakliotis-discrete; @jacoco-counters; @jqwik-guide; @klein2009sel4; @lamport2002specifying; @lamport-tla-video; @laufer2017android; @laufer2019spies; @laufer2024fie; @laufer2024microwave; @laufer2024teaching; @leroy2009compcert; @loyola-basic-logic; @mathematics-in-lean; @nasa-systems; @newcombe2015aws; @nielson2019formal; @npm2016leftpad; @oncd2024buildingblocks; @souppaya2022ssdf; @tessla-tutorial; @tla-examples; @vanderstoep2024android; @wayne2022leftpad; @wikipedia-first-order; @wikipedia-propositional]
```

+++

```{raw:typst}
#{
  show bibliography: set text(8pt)
  bibliography("main.bib", title: none, style: "apa", full: true)
}
```