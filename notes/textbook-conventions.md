# Textbook conventions

Use these conventions in the instructional chapters so readers can distinguish terminology, requirements, established results, and limits on the evidence. Motivate the formal material in prose first; not every new phrase needs a block.

| MyST directive | Use it for |
|---|---|
| `proof:definition` | The canonical definition of a concept readers will need again. |
| `proof:property` | A condition to establish or check, not a claim that it holds. |
| `proof:proposition` or `proof:theorem` | A mathematical result justified by an argument or checked proof. Use “Theorem” for a major result. |
| `proof` | The argument for the preceding claim. State the induction base and step where relevant. |
| `proof:example` | A self-contained illustration worth identifying separately. Keep longer worked case studies in the chapter flow. |
| `proof:remark` | A qualification about assumptions, scope, or what a result leaves open. |

Use `note` for supplementary context, `tip` for practical guidance, `important` for a key takeaway, and `warning` for a pitfall. Do not use these admonitions as substitutes for formal definitions or results.

Give blocks stable `:label:` values when another passage needs to link to them. Use descriptive link text, for example `[invariant](#def-invariant)`, rather than a hard-coded number: HTML and PDF number blocks differently. Define shared concepts once and link to them in later chapters and the Summary. See the microwave induction in [Foundations](../chapters/20-foundations.md) for a property, a proposition, its proof, and a scope remark in sequence.

Report tool results as evidence, not as unrestricted theorems. Name the artifact, selected property, assumptions, and scope or observations. A completed bounded search, a sampled test run, and a monitor verdict answer different questions. See [Course Design](course-design.md) for the shared teaching goals.

Before publishing, run the strict HTML and Typst builds and check that the blocks appear in reading order and that cross-references reach the intended destinations in both outputs.

## Diagrams and worked investigations

Keep editable Mermaid `.mmd` files beside their generated `.svg` files. Include the SVG using a MyST `figure` directive with a stable label, meaningful alt text, and a caption. MyST 1.15 can display Mermaid natively on the web but does not export Mermaid nodes to Typst. Checking in the SVG lets both builds use the same artwork without needing Mermaid CLI or Chromium in CI.

For the Chapter 7 pilot, run this from the repository root after editing the Mermaid sources, then include both source and generated files in the change:

```sh
cd chapters/images/microwave
for source in *.mmd; do
  npm exec --yes --package=@mermaid-js/mermaid-cli@11.12.0 -- \
    mmdc -c mermaid.json -b white -i "$source" -o "${source%.mmd}.svg" || exit 1
done
```

Mermaid CLI needs the Chrome version required by its Puppeteer dependency. Keep `htmlLabels` disabled so SVG text renders in Typst. Check small-screen and print legibility, and use labels or line styles as well as color to distinguish paths. Say whether a diagram is illustrative or depicts part of an actual model trace, and attribute figures adapted from another source.

Ask students to predict a result before showing it. Then have them check, interpret the evidence, revise the model or property, and state what remains unverified. Add stages when the previous result motivates them, not just to make the example longer.