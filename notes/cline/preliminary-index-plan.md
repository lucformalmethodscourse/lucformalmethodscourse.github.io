# Proposed indexing plan — *Formal Methods for Software Engineers*

I have inspected the book configuration, chapter sources, existing index page, and HTML/Typst build pipeline. **No files have been created or modified.**

My recommendation is to use a **concept-driven, hierarchical index with standalone MyST index directives**, rather than inserting inline roles throughout the prose. This preserves the existing textbook typography, minimizes editorial changes, and takes advantage of the indexing infrastructure already present in the repository.

## Repository findings

| Item | Finding |
|---|---|
| Book configuration | `myst.yml` |
| Installed MyST version | `v1.15.0` |
| Book source files | 15 Markdown files in `chapters/` |
| Source volume | Approximately 36,000 words |
| Instructional chapters | 9, plus the introductory landing page |
| Appendices | 3 |
| Existing index destination | `chapters/97-bookindex.md` |
| Existing index markers | No `{index}` roles or directives found in the chapter sources |
| HTML build | `make html` |
| PDF build | `make pdf`, through `build-pdf.mjs` |
| PDF index processing | `patch-typst-index.mjs` |
| Additional indexing dependencies needed | None anticipated |

The repository already has an important advantage: `patch-typst-index.mjs` resolves index destinations into printed page numbers, preserves primary-reference emphasis, removes duplicate folios, sorts entries case-insensitively, and distinguishes page references from *See* and *See also* references.

MyST's official documentation confirms support for inline index roles, standalone directives, hierarchical entries, primary references, and cross-references. ([mystmd.org](https://mystmd.org/guide/glossaries-and-terms?utm_source=openai))

The plan below uses those capabilities conservatively. Actual rendering in both formats will still need verification during implementation.

---

# Proposed contents of `INDEX_PLAN.md`

**Target location:** `/Users/laufer/Work/writing/lucformalmethodscourse/INDEX_PLAN.md`

The following is the complete proposed document for review.

---

# Index Plan

## Formal Methods for Software Engineers: From Requirements to Evidence

**Status:** Proposed controlled vocabulary  
**Edition:** Spring 2027  
**Scope:** MyST Markdown HTML and Typst/PDF editions  
**Purpose:** Establish a consistent, selective, pedagogically meaningful back-of-the-book index.

## 1. Editorial objectives

The index should help readers locate substantive explanations of concepts, techniques, formalisms, tools, and recurring examples.

It should answer questions such as:

- Where is an invariant defined and subsequently proved?
- Where are safety and liveness distinguished?
- Where is vacuous satisfaction demonstrated?
- Where is Alloy scope explained?
- How does weak fairness affect a liveness property?
- Where is the distinction between model-based testing and trace validation explained?
- Which chapters develop the bounded FIFO queue example?
- Where are the limitations of runtime observations established?

The index is not a concordance, keyword-frequency report, glossary, or substitute for the table of contents.

### 1.1 Inclusion criteria

Include an entry when the corresponding passage does at least one of the following:

1. Defines a concept or formal construct.
2. Explains a significant distinction.
3. Develops a mathematical argument or proof technique.
4. Demonstrates an algorithm, analysis technique, or verification method.
5. Explains the semantics of a language construct.
6. Develops a substantial worked example.
7. Demonstrates a tool sufficiently to teach its use.
8. Establishes a limitation, assumption, or interpretation of evidence.
9. Attributes a named technique or substantive contribution to an identifiable author.

### 1.2 Exclusion criteria

Exclude:

- Passing mentions and incidental terminology.
- Generic academic vocabulary.
- Routine variable, parameter, and local function names.
- Individual example filenames and command-line arguments.
- Ordinary programming syntax not being taught.
- Administrative course information.
- Assignment deadlines, grading policies, and weekly schedules.
- Installation dependencies mentioned only as prerequisites.
- Bibliographic names appearing only in citations or reading lists.
- Repeated learning objectives and chapter previews.
- Navigation links, captions without substantive explanations, and build metadata.

A term does not qualify merely because it is bold, capitalized, frequently repeated, or present in a heading.

---

## 2. Book source inventory

### 2.1 Source authority

Use `myst.yml` as the authoritative description of the book.

Both the site and Typst export specify:

```yaml
toc:
  - file: chapters/index.md
  - pattern: 'chapters/*.md'
```

Resolve the explicit landing page first, followed by the remaining matching files in filename order.

The preface is supplied separately through `project.parts.preface`. It is not an instructional chapter and is outside the initial indexing scope.

### 2.2 Ordered chapter and appendix inventory

The identifiers below are stable editorial shorthand for the exact source files. They are not necessarily the printed chapter numbers.

| ID | Source file | Title | Indexing priority |
|---|---|---|---|
| IN | `chapters/index.md` | Formal Methods for Software Engineers | Selective |
| 10 | `chapters/10-overview.md` | Overview | High |
| 15 | `chapters/15-softwareengineering.md` | Software Engineering Context | High |
| 20 | `chapters/20-foundations.md` | Foundations in Discrete Structures | Very high |
| 30 | `chapters/30-testing.md` | Software Testing | Very high |
| 32 | `chapters/32-theoremproving.md` | Interactive Theorem Proving | Very high |
| 35 | `chapters/35-specification.md` | Relational Modeling and Analysis | Very high |
| 40 | `chapters/40-modelchecking.md` | State-Machine Modeling and Model Checking | Very high |
| 50 | `chapters/50-rtverification.md` | Runtime Verification | Very high |
| 70 | `chapters/70-summary.md` | Summary | Selective synthesis |
| 80 | `chapters/80-software.md` | Appendix: Course Software | Tool setup only |
| 85 | `chapters/85-resources.md` | Appendix: Additional Resources | Normally none |
| 90 | `chapters/90-syllabus.md` | Appendix: Sample Syllabus | None |
| 94 | `chapters/94-references.md` | References | None |
| 97 | `chapters/97-bookindex.md` | Index | Generated destination only |

### 2.3 Files excluded from term extraction

Exclude the following from the indexing corpus:

- `_build/`
- `.myst/`
- `.git/`
- `examples/`
- `notes/`
- `templates/`
- `LICENSES/`
- `README.md`
- `preface.md`
- Bibliography databases.
- CSS and JavaScript files.
- Build scripts.
- Archived syllabi.
- Generated HTML, PDF, and Typst sources.

Build configuration and scripts may be inspected to determine compatibility, but must not become sources of pedagogical index entries.

---

## 3. Syntax & Placement Rules

### 3.1 Supported syntax

The project uses standalone MyST Markdown rather than a Sphinx documentation build.

The relevant native MyST constructs are:

| Construct | Purpose | Project policy |
|---|---|---|
| `{index}` block directive | Invisible index marker | Preferred |
| `{index}` inline role | Visible text with an index marker | Exception only |
| `single:` | One canonical entry | Use |
| Semicolon `;` | Primary/sub-entry hierarchy | Use |
| `!` | Emphasized principal reference | Use selectively |
| `see:` | Redirect from a synonym | Use |
| `seealso:` | Related concept | Use selectively |
| `pair:` | Reciprocal hierarchical entries | Avoid by default |
| `triple:` | Three reciprocal hierarchies | Avoid |
| `{show-index}` | Generated index | Already present |

### 3.2 Preferred syntax: standalone block directives

Use standalone backtick-fenced MyST directives, matching the existing book index's fence convention.

#### Single entry

````markdown
```{index}
single: model checking
```
````

#### Hierarchical entry

````markdown
```{index}
single: invariant; state invariant
```
````

#### Multiple related entries at one location

````markdown
```{index}
single: induction; base case
single: induction; inductive step
single: invariant; preservation
```
````

Use a separate line for each logical index entry.

Do not use comma-separated argument lists for multiple entries. Commas are meaningful in canonical author names and other terms.

#### Principal reference

Use an exclamation mark to identify the main definition or authoritative explanation.

````markdown
```{index}
single: ! invariant
```
````

For hierarchical entries:

````markdown
```{index}
single: ! fairness; weak fairness
```
````

The principal-reference convention must be verified against the installed MyST version and both exporters before bulk insertion.

#### Synonym cross-reference

````markdown
```{index}
see: first-order logic; predicate logic
```
````

#### Related-concept cross-reference

````markdown
```{index}
seealso: safety; invariant
```
````

#### Combined entry

````markdown
```{index}
single: ! test oracle
see: oracle; test oracle
seealso: test oracle; property-based testing
```
````

### 3.3 Inline roles

MyST additionally supports:

```markdown
A {index}`test oracle` determines the expected result.
```

It also supports differing visible text and index text:

```markdown
A {index}`sequence of observations <trace>` records the execution.
```

These forms are supported, but they are **not the default insertion strategy** for this textbook.

Reasons:

- Existing terminology frequently uses bold or italic emphasis.
- Tool names often appear inside Markdown links.
- Formal concepts frequently occur beside inline mathematics.
- Existing prose should remain unchanged.
- Standalone directives simplify review and removal.
- A single concept may need multiple related entries.

Use an inline role only when the existing text is plain prose, the author explicitly approves the exception, and a standalone directive would produce an inferior destination.

### 3.4 Placement hierarchy

Place an index marker immediately before the most useful destination, in descending order of preference:

1. Formal definition.
2. Theorem or proposition introducing the concept.
3. First substantive explanatory paragraph.
4. Worked example demonstrating the concept.
5. Significant comparison or limitation.
6. Tool-specific explanation or setup instructions.

Do not automatically index the first textual occurrence.

#### Before a formal definition

````markdown
```{index}
single: ! invariant
single: invariant; state invariant
```

{proof:definition} Invariant
:label: def-invariant

An **invariant** is a state predicate that holds in every
reachable state of a transition system.

````

The definition itself remains untouched.

#### After a heading, before its explanatory prose

````markdown
## Property-based testing

```{index}
single: ! property-based testing
single: property-based testing; input generation
```

Instead of writing every row ourselves, we can state what
must hold for any input.
````

#### Before a worked example

````markdown
```{index}
single: bounded FIFO queue; reference model
single: testing; stateful
```

Consider a queue of capacity three.
````

These examples illustrate placement; they do not authorize rewriting existing prose.

### 3.5 Strict exclusions

**Never insert index markers inside:**

- Fenced code blocks.
- Executable code cells.
- Lean, Alloy, TLA+, Java, Python, or shell listings.
- Inline code spans.
- Inline mathematical expressions.
- Display mathematics.
- Math directives.
- Markdown headings.
- Markdown link destinations or URLs.
- Existing Markdown link labels.
- Bibliographic citations.
- Cross-reference roles.
- YAML front matter.
- Directive option lists.
- HTML comments.
- Raw HTML or raw Typst blocks.
- Diagram source.
- Figure captions.
- Table cells.
- Existing index markers.

Additionally:

- Never separate a MyST label from its associated heading or directive.
- Never interrupt an existing list, table, or paragraph.
- Never attach a marker solely to a passing mention.
- Never place markers in generated files.
- Never alter existing code or mathematics to accommodate indexing.

When the best explanation occurs inside a code listing, index the immediately adjacent explanatory prose instead.

When the best explanation occurs inside an admonition, definition, example, or proof directive, place the index marker immediately before the outer directive.

### 3.6 Reference frequency

Use the following editorial limits:

| Entry type | Recommended references |
|---|---:|
| Narrow technical construct | 1 |
| Standard definition | 1 principal reference |
| Concept with worked example | 1–2 |
| Cross-chapter concept | 2–4 |
| Major recurring method | 3–5 across distinct treatments |
| Recurring case study | One per meaningful sub-entry |
| Author | 1 substantive attribution |
| Synonym | Cross-reference only |

These are review thresholds, not quotas.

Only one principal reference should normally exist for each exact canonical entry.

### 3.7 Existing index destination

Preserve `chapters/97-bookindex.md`:

````markdown
# Index

```{show-index}
```
````

Do not replace it with a manually maintained alphabetical index.

Do not introduce another index page.

---

## 4. Controlled vocabulary conventions

### 4.1 Canonical forms

| Rule | Preferred | Avoid |
|---|---|---|
| Singular noun | invariant | invariants |
| Singular technical concept | transition relation | transition relations |
| Established plural | formal methods | formal method, when referring to the discipline |
| Lowercase general concept | model checking | Model Checking |
| Named formalism | TLA+ | TLA, tla+ |
| Language name | Lean | LEAN |
| Tool name | jqwik | Jqwik |
| Proper-name construction | Hoare triple | hoare triple |
| Author inversion | Grenning, James | James Grenning |
| Hierarchical entry | `invariant; preservation` | preservation of an invariant |
| Acronym consistency | FIFO | Fifo |
| Compound adjective | property-based testing | property based testing |
| American spelling | behavior | behaviour |

### 4.2 Hierarchy

Use two levels by default:

```text
primary entry; sub-entry
```

Examples:

```text
invariant; initialization
invariant; preservation
invariant; state invariant
testing; acceptance
testing; integration
testing; system
testing; unit
```

Avoid three-level hierarchies unless a future edition genuinely requires them.

Do not duplicate every hierarchical entry under its reverse ordering.

Prefer an explicit cross-reference where readers are likely to search for an alternative term.

### 4.3 Terminological distinctions

The following are related but must remain distinct:

| Concepts | Editorial distinction |
|---|---|
| requirement / specification / model / implementation | Different engineering artifacts |
| verification / validation | Different questions about correctness |
| safety / liveness | Different classes of behavioral property |
| invariant / safety | An invariant is not synonymous with every safety property |
| state / behavior / trace | Different descriptions of execution |
| state predicate / transition relation | Conditions on states versus relations between states |
| reachable / representable state | A state may be representable without being reachable |
| assumption / assertion | What is imposed versus what is checked |
| satisfiability / validity | Existence of a model versus truth across the relevant interpretations |
| testing / model checking | Executing cases versus exploring a configured model |
| model-based testing / trace validation | Selecting executions versus checking observed executions |
| partial correctness / termination | Correctness upon completion versus eventual completion |
| command / measurement | Controller output versus independently observed physical behavior |
| observation / execution | Recorded information versus the underlying behavior |
| precondition / expected rejection | Caller obligation versus specified operation outcome |
| fairness / deadline | Eventual scheduling assumptions versus bounded response time |

These distinctions should receive separate entries where the text substantively develops them.

### 4.4 Vocabulary notation

In the master vocabulary:

- **Bold chapter ID** indicates the proposed principal reference.
- Ordinary chapter IDs indicate substantial secondary treatments.
- The chapter identifiers resolve to the exact files in Section 2.
- Each semicolon denotes a hierarchical relationship.
- Cross-reference-only entries appear separately in Section 6.
- Code-style names identify language constructs, not arbitrary source identifiers.

The entries below are editorial targets, not instructions to index every textual occurrence.

---

## 5. Master Controlled Vocabulary

### A

| Canonical entry | Target chapters |
|---|---|
| abstraction | **20**, 50, 70 |
| abstraction; omitted state | **20** |
| abstraction; validation | **70** |
| abstraction function | **50** |
| action | **10**, 40 |
| action; enabled | **40** |
| action; state change | **40** |
| action; stuttering | **40** |
| AI-assisted engineering | **70** |
| AI-assisted engineering; independent evidence | **70** |
| AI-assisted engineering; specification review | **70** |
| algorithm; dependency-cycle prevention | **35** |
| Alloy | **35** |
| Alloy; assertion (`assert`) | **35** |
| Alloy; atom | **35** |
| Alloy; cardinality | **35** |
| Alloy; checking (`check`) | **35** |
| Alloy; exact scope | **35** |
| Alloy; fact (`fact`) | **35** |
| Alloy; field | **35** |
| Alloy; instance generation (`run`) | **35** |
| Alloy; integer scope | **35** |
| Alloy; multiplicity | **35** |
| Alloy; mutable relation (`var`) | **35** |
| Alloy; predicate (`pred`) | **35** |
| Alloy; relational navigation | **35** |
| Alloy; scope | **35** |
| Alloy; sequence | **35** |
| Alloy; signature (`sig`) | **35** |
| Alloy; temporal operator | **35** |
| Alloy; trace length | **35** |
| Alloy Analyzer | **35** |
| Alloy Analyzer; installation and execution | **80** |
| assertion; executable | **30**, 50 |
| assertion; specification | **35** |
| assumption | **32**, 35, 40, 70 |
| assumption; channel behavior | **40** |
| assumption; fairness | **40** |
| assumption; proof hypothesis | **32** |
| atomicity | **40**, 50 |
| atomicity; observation | **50** |
| atomicity; read-modify-write operation | **40** |
| automated theorem proving | **32** |
| availability; software dependency | **15** |

### B

| Canonical entry | Target chapters |
|---|---|
| behavior | **10**, 40 |
| behavior; infinite | **40** |
| biconditional | **20** |
| bounded analysis | **35** |
| bounded analysis; interpretation of results | **35**, 70 |
| bounded FIFO queue | **30**, 35, 50 |
| bounded FIFO queue; capacity | **30**, 35 |
| bounded FIFO queue; duplicate item | **35** |
| bounded FIFO queue; empty removal | **30**, 35 |
| bounded FIFO queue; executable contract | **50** |
| bounded FIFO queue; FIFO ordering | **30**, 35 |
| bounded FIFO queue; full-queue rejection | **30**, 35, 50 |
| bounded FIFO queue; operation history | **35**, 50 |
| bounded FIFO queue; reference model | **30** |
| bounded FIFO queue; relational specification | **35** |
| bounded FIFO queue; trace replay | **50** |
| boundary-value testing | **30** |
| build dependency graph | **20**, 35, 70 |
| build dependency graph; cycle prevention | **35** |
| build dependency graph; direct dependency | **20**, 35 |
| build dependency graph; transitive dependency | **20**, 35 |

### C

| Canonical entry | Target chapters |
|---|---|
| Cartesian product | **20** |
| case analysis | **32** |
| channel; acknowledgment loss | **40** |
| channel; message loss | **40** |
| closure; reflexive transitive | **20**, 35 |
| closure; transitive | **20**, 35 |
| code coverage | **30** |
| code coverage; branch | **30** |
| code coverage; instruction | **30** |
| code coverage; limitations | **30** |
| code coverage; line | **30** |
| command; physical measurement | **50** |
| CompCert | **10** |
| concurrency | **40** |
| concurrency; interleaving | **40** |
| concurrency; lost update | **40** |
| concurrency; mutual exclusion | **40** |
| concurrency; state-space growth | **40** |
| conjunction | **20** |
| consistency; specification | **35** |
| contract | **50** |
| contract; executable | **50** |
| contract; postcondition | **50** |
| contract; precondition | **50** |
| contract; state preservation | **50** |
| contract; violation detection | **50** |
| contradiction | **20** |
| correctness | **30**, 70 |
| correctness; partial | **50**, 40 |
| counterexample | **20**, 30, 35, 40 |
| counterexample; bounded search | **35** |
| counterexample; feedback | **70** |
| counterexample; liveness | **40** |
| counterexample; replay | **40**, 50 |
| counterexample; shrinking | **30** |
| counterexample; trace | **20**, 40 |
| counterexample; witness | **20**, 30 |
| cycle; dependency graph | **35** |

### D

| Canonical entry | Target chapters |
|---|---|
| deadline | **50** |
| deadline; boundary condition | **50** |
| deadline; clock observation | **50** |
| deadline; response violation | **50** |
| deadlock | **40** |
| deduction | **20** |
| dependency management | **15** |
| dependency management; availability | **15** |
| dependency management; security | **15** |
| dependency relation | **20**, 35 |
| deterministic transition | **20** |
| disjunction | **20** |
| distributed system | **40** |
| distributed system; acknowledgment | **40** |
| distributed system; duplicate delivery | **40** |
| distributed system; message deduplication | **40** |
| distributed system; retry protocol | **40** |
| domain of discourse | **20** |

### E

| Canonical entry | Target chapters |
|---|---|
| enabled action | **40** |
| event | **40**, 50 |
| event; correlation | **50** |
| event; ordering | **50** |
| event; timestamp | **50** |
| event monitor | **50** |
| event-based system | **40** |
| evidence | **15**, 70 |
| evidence; independent validation | **70** |
| evidence; limitations | **70** |
| evidence; method comparison | **70** |
| evidence; observed execution | **50** |
| exception testing | **30** |
| execution; observation | **50** |
| exhaustive exploration | **40** |
| exhaustive testing; limitations | **30** |
| existential quantification | **20** |

### F

| Canonical entry | Target chapters |
|---|---|
| fairness | **40**, 70 |
| fairness; continuously enabled action | **40** |
| fairness; weak fairness | **40** |
| fairness; limitations | **40** |
| FIFO ordering | **30**, 35 |
| file lifecycle | **50** |
| file lifecycle; logical handle | **50** |
| file lifecycle; outstanding obligation | **50** |
| file lifecycle; session termination | **50** |
| finite trace | **50** |
| formal methods | **10**, IN, 15 |
| formal methods; industrial application | **10** |
| formal methods; method selection | **70** |
| formal methods; relationship to testing | **10**, 30 |
| formal methods; software life cycle | **15** |
| formal specification | **10**, 35 |
| frame condition | **35** |
| function | **20** |
| functional core | **15** |
| functional requirement | **15**, 30 |

### G

| Canonical entry | Target chapters |
|---|---|
| goal; proof | **32** |
| Grenning, James | **30** |

### H

| Canonical entry | Target chapters |
|---|---|
| Hoare triple | **50** |
| hypothesis; induction | **20**, 32 |
| hypothesis; proof | **32** |

### I

| Canonical entry | Target chapters |
|---|---|
| implementation | **10**, 15 |
| implementation; correspondence with model | **50**, 70 |
| imperative shell | **15** |
| implication | **20**, 32 |
| implication; vacuous truth | **20** |
| inconsistency; specification | **35** |
| induction | **20**, 32 |
| induction; base case | **20**, 32 |
| induction; inductive hypothesis | **20**, 32 |
| induction; inductive step | **20**, 32 |
| induction; invariant proof | **20**, 32 |
| induction; reachability derivation | **32** |
| inference | **20** |
| initialization; invariant | **20**, 32 |
| instance; empty | **35** |
| instance; relational model | **35** |
| instance; satisfiability witness | **35** |
| instrumentation | **50** |
| instrumentation; observation overhead | **50** |
| instrumentation; scheduling effects | **50** |
| interactive theorem proving | **32**, 10 |
| interactive theorem proving; proof assistant | **32** |
| interactive theorem proving; proof state | **32** |
| interleaving | **40** |
| invariant | **20**, 32, 40 |
| invariant; inductive proof | **20**, 32 |
| invariant; initialization | **20**, 32 |
| invariant; preservation | **20**, 32 |
| invariant; reachable state | **20**, 32 |
| invariant; state invariant | **20**, 40 |
| invariant; type invariant | **40** |
| invariant; violation | **40** |

### J

| Canonical entry | Target chapters |
|---|---|
| JaCoCo | **30** |
| Java; executable contract | **50** |
| Java; testing | **30** |
| Java; tool setup | **80** |
| jqwik | **30** |
| jqwik; example (`@Example`) | **30** |
| jqwik; generated argument (`@ForAll`) | **30** |
| jqwik; generator (`@Provide`) | **30** |
| jqwik; property (`@Property`) | **30** |
| jqwik; shrinking | **30** |
| jqwik; table-driven test | **30** |
| JUnit | **30** |
| JUnit; exception assertion (`assertThrows`) | **30** |

### K

No standalone K entries proposed for this edition.

### L

| Canonical entry | Target chapters |
|---|---|
| Lamport, Leslie | **40** |
| Lean | **32** |
| Lean; constructor | **32** |
| Lean; goal | **32** |
| Lean; inductive proposition | **32** |
| Lean; installation and execution | **80** |
| Lean; local context | **32** |
| Lean; proof term | **32** |
| Lean; proposition (`Prop`) | **32** |
| Lean; tactic | **32** |
| Lean; tactic `exact` | **32** |
| Lean; tactic `have` | **32** |
| Lean; tactic `induction` | **32** |
| Lean; tactic `intro` | **32** |
| Lean; tactic `simp` | **32** |
| left-pad | **15** |
| liveness | **10**, 40, 70 |
| liveness; counterexample | **40** |
| liveness; fairness assumption | **40** |
| liveness; finite observation | **50** |
| liveness; progress | **40** |
| liveness; termination | **40** |
| locking | **40** |
| Log4Shell | **15** |
| logic; logical connective | **20** |
| logic; predicate logic | **20** |
| logic; propositional logic | **20** |
| logic; syntax and semantics | **20** |
| lost update | **40** |

### M

| Canonical entry | Target chapters |
|---|---|
| measurement; physical behavior | **50** |
| message deduplication | **40** |
| metamorphic property | **30** |
| microwave controller | **10**, 70 |
| microwave controller; command versus measurement | **50** |
| microwave controller; counterexample replay | **40**, 50 |
| microwave controller; door interlock | **30**, 40 |
| microwave controller; door safety | **20**, 32, 40 |
| microwave controller; eventual shutoff | **40**, 50 |
| microwave controller; executable contract | **50** |
| microwave controller; invariant proof | **20**, 32 |
| microwave controller; model abstraction | **20**, 32 |
| microwave controller; reachable state | **20**, 32 |
| microwave controller; requirement specification | **15** |
| microwave controller; transition testing | **30** |
| microwave controller; vacuous satisfaction | **10** |
| model | **10**, 40 |
| model; abstraction | **20**, 70 |
| model; assumption | **32**, 35, 40 |
| model; bounded scope | **35** |
| model; implementation correspondence | **50**, 70 |
| model; validation | **70** |
| model-based testing | **50** |
| model checking | **40**, 10 |
| model checking; counterexample | **40** |
| model checking; finite configuration | **40** |
| model checking; goal search | **40** |
| model checking; interpretation of results | **40** |
| model checking; liveness | **40** |
| model checking; reachability | **40** |
| model checking; safety | **40** |
| model checking; state-space exploration | **40** |
| modus ponens | **20**, 32 |
| monitor | **50** |
| monitor; event correlation | **50** |
| monitor; observation limitations | **50** |
| monitor; pending obligation | **50** |
| monitor; verdict | **50** |
| mutual exclusion | **40** |

### N

| Canonical entry | Target chapters |
|---|---|
| negation | **20** |
| nondeterminism | **40** |
| nonfunctional requirement | **15**, 30 |
| nonfunctional requirement; dynamic | **15**, 30 |
| nonfunctional requirement; static | **15**, 30 |

### O

| Canonical entry | Target chapters |
|---|---|
| obligation; pending | **50** |
| observation | **50** |
| observation; atomicity | **50** |
| observation; completeness | **50** |
| observation; indistinguishability | **50** |
| observation; projection | **50** |
| observation; session boundary | **50** |
| observation; signal selection | **50** |
| observation trace | **50** |
| operation; expected rejection | **30**, 35, 50 |
| operation; state preservation | **35**, 50 |
| overconstrained specification | **35** |
| ownership relation | **35** |
| ownership relation; exclusivity | **35** |
| ownership relation; multiplicity | **35** |

### P

| Canonical entry | Target chapters |
|---|---|
| palindrome recognition | **30** |
| partial correctness | **50**, 40 |
| path; reachability | **20**, 32 |
| postcondition | **50** |
| precondition | **50**, 15 |
| predicate | **20** |
| predicate logic | **20** |
| predicate logic; domain of discourse | **20** |
| predicate logic; quantification | **20** |
| progress | **40** |
| projection; observation | **50** |
| projection; state | **20** |
| proof | **32**, 20 |
| proof; case analysis | **32** |
| proof; induction | **20**, 32 |
| proof; obligation | **20**, 32 |
| proof; scope of conclusion | **32** |
| proof; witness | **32** |
| proof assistant | **32** |
| proof state | **32** |
| proof term | **32** |
| property-based testing | **30** |
| property-based testing; counterexample | **30** |
| property-based testing; generator | **30** |
| property-based testing; metamorphic property | **30** |
| property-based testing; reference model | **30** |
| property-based testing; shrinking | **30** |
| property-based testing; stateful | **30** |
| property-based testing; stateless | **30** |
| proposition | **20**, 32 |
| proposition; type interpretation | **32** |
| propositional logic | **20** |
| propositional logic; connective | **20** |
| propositional logic; truth table | **20** |
| PyContract | **50** |
| PyContract; event monitoring | **50** |
| PyContract; execution setup | **80** |
| PyContract; resource lifecycle | **50** |
| Python; runtime monitoring | **50** |

### Q

| Canonical entry | Target chapters |
|---|---|
| quantifier | **20** |
| quantifier; existential | **20** |
| quantifier; universal | **20** |

### R

| Canonical entry | Target chapters |
|---|---|
| reachability | **20**, 32, 40 |
| reachability; direct edge versus path | **32**, 35 |
| reachability; inductive definition | **32** |
| reachability; reflexive transitive closure | **20**, 35 |
| reachability; witness | **32**, 40 |
| reachable state | **20**, 32, 40 |
| reachable state; representable state | **20**, 32 |
| reference model | **30** |
| regression testing | **30** |
| relation | **20**, 35 |
| relation; binary | **20** |
| relation; closure | **20**, 35 |
| relation; inverse | **35** |
| relation; transitivity | **20**, 32 |
| relational modeling | **35**, 10 |
| relational modeling; assertion | **35** |
| relational modeling; bounded analysis | **35** |
| relational modeling; consistency | **35** |
| relational modeling; instance | **35** |
| relational modeling; temporal extension | **35** |
| relational modeling; witness search | **35** |
| requirement | **15**, 10 |
| requirement; checkable formulation | **15** |
| requirement; controller versus appliance | **15**, 50 |
| requirement; functional | **15** |
| requirement; nonfunctional | **15** |
| requirement; observation boundary | **15**, 50 |
| resource lifecycle | **50** |
| retry protocol | **40** |
| retry protocol; acknowledgment loss | **40** |
| retry protocol; duplicate delivery | **40** |
| retry protocol; eventual delivery | **40** |
| runtime verification | **50**, 10 |
| runtime verification; executable contract | **50** |
| runtime verification; instrumentation | **50** |
| runtime verification; observation limitation | **50** |
| runtime verification; offline | **50** |
| runtime verification; online | **50** |
| runtime verification; timed monitoring | **50** |
| runtime verification; trace replay | **50** |

### S

| Canonical entry | Target chapters |
|---|---|
| safety | **10**, 20, 40 |
| safety; invariant | **20**, 32 |
| safety; liveness distinction | **10**, 40, 70 |
| safety; violation | **20**, 40 |
| satisfiability | **35** |
| satisfiability; empty instance | **35** |
| satisfiability; scope limitation | **35** |
| satisfiability; witness | **35** |
| scope; bounded analysis | **35** |
| security; software dependency | **15** |
| seL4 | **10** |
| semantics; logical formula | **20** |
| sequence; FIFO queue | **35** |
| set | **20** |
| set; membership | **20** |
| set; subset | **20** |
| shrinking | **30** |
| small-scope hypothesis | **35** |
| software engineering | **15** |
| software life cycle | **15** |
| software supply chain | **15** |
| software supply chain; availability | **15** |
| software supply chain; dependency management | **15** |
| software supply chain; security | **15** |
| specification | **10**, 15, 35 |
| specification; consistency | **35** |
| specification; overconstraint | **35** |
| specification; underconstraint | **35** |
| specification; validation | **15**, 70 |
| state | **10**, 20, 40 |
| state; initial | **20**, 40 |
| state; projection | **20** |
| state; reachable | **20**, 32, 40 |
| state; representation | **20**, 32 |
| state graph | **40** |
| state machine | **40**, 10 |
| state machine; event | **40** |
| state machine; transition | **20**, 40 |
| state predicate | **20** |
| state space | **40** |
| state space; combinatorial growth | **40** |
| static analysis | **30** |
| stuttering | **40** |
| stuttering; liveness counterexample | **40** |
| syntax; logical formula | **20** |

### T

| Canonical entry | Target chapters |
|---|---|
| tactic; proof construction | **32** |
| tautology | **20** |
| temporal operator | **40**, 35 |
| temporal operator; always | **40**, 35 |
| temporal operator; eventually | **40**, 35 |
| temporal operator; leads to | **40** |
| temporal operator; next state | **35**, 40 |
| temporal property | **40** |
| temporal property; liveness | **40** |
| temporal property; safety | **40** |
| termination | **40**, 50 |
| test case; boundary | **30** |
| test case; selection | **30** |
| test oracle | **30** |
| test oracle; independence | **30**, 70 |
| test oracle; reference model | **30** |
| testing | **30**, 10 |
| testing; acceptance | **30** |
| testing; automated | **30** |
| testing; black-box | **30** |
| testing; example-based | **30** |
| testing; exception | **30** |
| testing; exhaustive | **30** |
| testing; integration | **30** |
| testing; limitations | **30** |
| testing; manual | **30** |
| testing; model-based | **50** |
| testing; property-based | **30** |
| testing; stateful | **30** |
| testing; stateless | **30** |
| testing; system | **30** |
| testing; table-driven | **30** |
| testing; unit | **30** |
| testing; white-box | **30** |
| theorem proving | **32** |
| theorem proving; automated | **32** |
| theorem proving; interactive | **32** |
| timed monitoring | **50** |
| timed monitoring; deadline | **50** |
| TLA+ | **40** |
| TLA+; action | **40** |
| TLA+; initial predicate (`Init`) | **40** |
| TLA+; next-state relation (`Next`) | **40** |
| TLA+; primed variable | **40** |
| TLA+; specification (`Spec`) | **40** |
| TLA+; stuttering step | **40** |
| TLA+; temporal operator | **40** |
| TLA+; unchanged variable (`UNCHANGED`) | **40** |
| TLA+; weak fairness (`WF`) | **40** |
| TLC | **40** |
| TLC; configuration | **40** |
| TLC; counterexample trace | **40** |
| TLC; deadlock report | **40** |
| TLC; distinct states | **40** |
| TLC; installation and execution | **80** |
| TLC; invariant checking | **40** |
| TLC; liveness checking | **40** |
| TLC; states generated | **40** |
| trace | **40**, 35, 50 |
| trace; counterexample | **40** |
| trace; finite prefix | **50** |
| trace; observation | **50** |
| trace; repeating tail | **40**, 35 |
| trace; replay | **50**, 40 |
| trace validation | **50** |
| transition | **20**, 40 |
| transition; invariant preservation | **20**, 32 |
| transition; permitted action | **40** |
| transition relation | **20**, 32, 40 |
| transition system | **20**, 40 |
| transitivity | **32**, 20 |
| truth table | **20** |

### U

| Canonical entry | Target chapters |
|---|---|
| underconstrained specification | **35** |
| universal quantification | **20** |

### V

| Canonical entry | Target chapters |
|---|---|
| vacuous satisfaction | **10**, 35 |
| vacuous satisfaction; inconsistent assumptions | **35** |
| vacuous satisfaction; unreachable behavior | **10**, 35 |
| validation | **15**, 70 |
| validation; model | **70** |
| validation; specification | **15**, 70 |
| verdict; runtime monitor | **50** |
| verdict; pending obligation | **50** |
| verification | **15**, 10 |
| verification; evidence | **15**, 70 |
| verification; limitations | **70** |
| verification; validation distinction | **15** |

### W

| Canonical entry | Target chapters |
|---|---|
| water-jug problem | **40** |
| water-jug problem; goal reachability | **40** |
| water-jug problem; invariant inversion | **40** |
| witness | **20**, 32, 35 |
| witness; counterexample | **20**, 30 |
| witness; reachability | **32**, 40 |
| witness; satisfiability | **35** |

### X–Y

No standalone X or Y entries proposed for this edition.

### Z

| Canonical entry | Target chapters |
|---|---|
| ZOMBIES mnemonic | **30** |

---

## 6. Cross-reference register

Cross-references should improve retrieval without multiplying page references.

### 6.1 *See* references

Use *See* for synonyms, alternative spellings, common abbreviations, and alternative lookup terminology.

These entries do not receive independent page locators.

| Alternative entry | See |
|---|---|
| acceptance testing | testing |
| Alloy 6 | Alloy |
| black-box testing | testing |
| bounded queue | bounded FIFO queue |
| branch coverage | code coverage |
| coverage | code coverage |
| design by contract | contract |
| discrete structures | logic |
| event monitoring | event monitor |
| example-based testing | testing |
| FIFO queue | bounded FIFO queue |
| first-order logic | predicate logic |
| first-order predicate logic | predicate logic |
| Hoare notation | Hoare triple |
| ITP | interactive theorem proving |
| Lean 4 | Lean |
| logical implication | implication |
| model checker | model checking |
| offline monitoring | runtime verification |
| online monitoring | runtime verification |
| oracle | test oracle |
| PBT | property-based testing |
| post-hoc verification | runtime verification |
| queue | bounded FIFO queue |
| reflexive transitive closure | closure |
| RV | runtime verification |
| software verification | verification |
| state invariant | invariant |
| state-machine modeling | state machine |
| stateful testing | testing |
| structural testing | testing |
| structure-based testing | testing |
| system testing | testing |
| table-driven testing | testing |
| temporal logic | temporal operator |
| transitive closure | closure |
| unit testing | testing |
| vacuity | vacuous satisfaction |
| weak fairness | fairness |
| white-box testing | testing |

### 6.2 *See also* references

Use *See also* when both entries warrant independent treatment.

| Entry | See also |
|---|---|
| abstraction | model |
| abstraction function | trace validation |
| action | transition |
| Alloy | relational modeling |
| Alloy Analyzer | bounded analysis |
| assumption | verification |
| atomicity | concurrency |
| behavior | trace |
| bounded analysis | small-scope hypothesis |
| bounded FIFO queue | contract |
| build dependency graph | closure |
| closure | reachability |
| code coverage | testing |
| concurrency | atomicity |
| contract | Hoare triple |
| contract | runtime verification |
| counterexample | witness |
| counterexample | model checking |
| deadline | timed monitoring |
| deadlock | liveness |
| dependency management | software supply chain |
| evidence | validation |
| fairness | liveness |
| formal methods | verification |
| Hoare triple | partial correctness |
| implication | modus ponens |
| induction | invariant |
| instrumentation | observation |
| interactive theorem proving | Lean |
| invariant | safety |
| invariant | reachability |
| jqwik | property-based testing |
| Lean | proof assistant |
| liveness | fairness |
| liveness | termination |
| model | abstraction |
| model checking | TLC |
| model checking | counterexample |
| model-based testing | trace validation |
| monitor | observation |
| observation | instrumentation |
| partial correctness | termination |
| predicate logic | quantifier |
| proof | induction |
| property-based testing | test oracle |
| property-based testing | shrinking |
| PyContract | runtime verification |
| reachability | closure |
| relational modeling | Alloy |
| requirement | specification |
| runtime verification | contract |
| safety | liveness |
| satisfiability | witness |
| specification | vacuous satisfaction |
| state | transition |
| stuttering | fairness |
| test oracle | reference model |
| testing | model checking |
| TLA+ | TLC |
| trace | behavior |
| trace validation | model-based testing |
| vacuous satisfaction | satisfiability |
| validation | verification |
| verification | validation |
| witness | counterexample |
| ZOMBIES mnemonic | boundary-value testing |

### 6.3 Cross-reference constraints

- Every cross-reference destination must exist as a canonical entry.
- Do not create circular *See* redirects.
- Do not create chains of *See* redirects.
- Do not assign page references to synonym-only entries.
- Prefer primary-entry destinations rather than fragile nested destinations.
- Use at most two *See also* references per entry unless editorially justified.
- Create each cross-reference once, preferably alongside the principal occurrence of its target concept.
- Verify that MyST and the Typst postprocessor preserve the intended destination and wording.
- Remove speculative abbreviations or broader redirects if they prove misleading during editorial review.

---

## 7. Recurring case-study strategy

The recurring examples are part of the textbook's conceptual organization. They deserve their own entries rather than being indexed only through the techniques they illustrate.

### 7.1 Microwave controller

The microwave controller is the principal longitudinal case study.

| File ID | Indexing emphasis |
|---|---|
| IN | Introductory motivation only; ordinarily no separate marker |
| 10 | Safety, liveness, incorrectly selected property, vacuity |
| 15 | Requirement formulation and system boundaries |
| 20 | Propositional formulation, reachability, induction |
| 30 | Door-interlock testing and transition coverage |
| 32 | Machine-checked invariant proof |
| 40 | Safety violation, liveness counterexample, fairness, replay |
| 50 | Executable contracts, observation, command versus measurement |
| 70 | Comparison of evidence across methods |

Avoid a long undifferentiated sequence of references under `microwave controller`.

Use meaningful sub-entries instead.

### 7.2 Bounded FIFO queue

| File ID | Indexing emphasis |
|---|---|
| 30 | Stateful testing, reference model, exceptions, rejection |
| 35 | Relational specification, sequences, witnesses, operation histories |
| 50 | Contracts, abstraction function, trace validation |
| 70 | Comparison of specification and implementation evidence |

### 7.3 Build dependency graph

| File ID | Indexing emphasis |
|---|---|
| 20 | Direct dependency, transitive closure, reachability |
| 32 | Supporting distinction between direct edges and paths, where applicable |
| 35 | Dynamic graph construction and cycle-prevention rule |
| 70 | Comparison of closure and admission rules |

### 7.4 Additional worked examples

| Example | Target file | Pedagogical purpose |
|---|---|---|
| Palindrome recognition | 30 | Test oracle and metamorphic property |
| Resource ownership | 35 | Multiplicity, satisfiability, counterexample |
| Water jugs | 40 | Goal search by invariant violation |
| Concurrent increment | 40 | Lost update, atomicity, locking |
| Retry protocol | 40 | Duplicate delivery and liveness assumptions |
| Account withdrawal | 50 | Executable contract and partial correctness |
| File lifecycle | 50 | Correlated obligations and session completion |
| Timed response | 50 | Observable deadlines and pending obligations |

Exercises that merely invite students to design another model should not automatically receive standalone index entries.

---

## 8. Authors, languages, tools, and named systems

### 8.1 Author inclusion policy

Index people only when the surrounding instructional text attributes a substantive method, example, or contribution to them.

Proposed entries:

| Canonical name | Target file | Reason |
|---|---|---|
| Grenning, James | 30 | ZOMBIES test-case selection mnemonic |
| Lamport, Leslie | 40 | Attributed TLA+ water-jug modeling example |

Do not automatically create personal-name entries from `chapters/references.bib`.

For example, authors appearing only in the further-reading lists do not qualify solely because their publications are influential.

Do not add Dijkstra, Hoare, Jackson, or other prominent researchers merely because they are historically associated with concepts covered in the book. Their inclusion should depend on the actual instructional passages.

Named concepts such as `Hoare triple` remain independently eligible.

### 8.2 Languages and tools

| Tool or language | Primary instructional file | Setup reference |
|---|---|---|
| Alloy | 35 | 80 |
| Alloy Analyzer | 35 | 80 |
| JaCoCo | 30 | — |
| Java | 30, 50 | 80 |
| jqwik | 30 | As appropriate |
| JUnit | 30 | As appropriate |
| Lean | 32 | 80 |
| PyContract | 50 | 80 |
| Python | 50 | As appropriate |
| TLA+ | 40 | 80 |
| TLC | 40 | 80 |

Avoid generic entries for development utilities unless the book teaches their operation as a subject in its own right.

Do not index every mention of:

- Git
- Gradle
- VS Code
- GitHub
- `uv`
- `make`
- Java installation paths
- Operating systems
- Package installation commands

Optional tools referenced principally in reading lists, such as TeSSLa, are excluded from the initial controlled vocabulary.

### 8.3 Named systems and incidents

| Entry | Target file | Purpose |
|---|---|---|
| CompCert | 10 | Industrial application of verification |
| seL4 | 10 | Verified-system example |
| left-pad | 15 | Dependency availability |
| Log4Shell | 15 | Dependency security |

Do not index product or organization names that merely provide incidental context.

---

## 9. Deliberately excluded vocabulary

The index must reflect this textbook rather than a generic formal-methods or programming-languages syllabus.

The following terms should not be added without a substantive passage in the actual chapter sources:

- Abstract interpretation
- Ad hoc polymorphism
- Algebraic data type
- Bisimulation
- Computation tree logic
- Curry–Howard correspondence, as a named historical concept
- Denotational semantics
- Dependent type theory
- Dijkstra's weakest precondition calculus
- Hoare logic, as a complete proof calculus
- Lambda calculus
- Linearizability
- Loop invariant
- Operational semantics
- Parametric polymorphism
- PlusCal
- Refinement calculus
- SAT-solving algorithms
- Separation logic
- SMT-solving algorithms
- Strong fairness
- Type inference

Some of these concepts are related to the material or appear in supplementary resources. That is insufficient for an independent entry.

For example:

- Index `proposition; type interpretation` because the Lean chapter explains it.
- Do not automatically index the full Curry–Howard correspondence.
- Index `Hoare triple` because the runtime verification chapter explains its interpretation.
- Do not automatically add a broad treatment of Hoare logic.
- Index `fairness; weak fairness` because it is explicitly taught.
- Do not add strong fairness merely because it is a standard companion concept.

---

## 10. Implementation procedure

### Phase 1 — Freeze the vocabulary

1. Review and approve this document.
2. Resolve questionable synonyms and redundant entries.
3. Confirm author inclusion.
4. Confirm the preferred density of language-construct entries.
5. Save the approved plan as `INDEX_PLAN.md`.

No chapter changes are part of this phase.

### Phase 2 — Validate syntax with a small pilot

Before inserting hundreds of markers, test representative cases:

1. Ordinary index entry.
2. Hierarchical entry.
3. Emphasized principal entry.
4. Multiple entries in one directive.
5. Author name containing a comma.
6. *See* cross-reference.
7. *See also* cross-reference.
8. Entry immediately before a formal definition.
9. Entry containing `TLA+`.
10. Entry containing a language construct such as `@Property`.

Use representative passages in:

- `chapters/20-foundations.md`
- `chapters/30-testing.md`
- `chapters/40-modelchecking.md`

Build and inspect both HTML and PDF before proceeding.

If a documented syntax form does not survive the installed MyST-to-Typst pipeline, revise the insertion convention rather than silently accepting malformed output.

### Phase 3 — Insert chapter markers

Recommended order:

| Batch | Files | Focus |
|---|---|---|
| 1 | 10, 15, 20 | Core terminology and mathematical foundations |
| 2 | 30, 32 | Testing and proof |
| 3 | 35 | Relational modeling |
| 4 | 40 | State machines and model checking |
| 5 | 50 | Runtime verification |
| 6 | IN, 70, 80 | Introductory, synthesis, and setup references |
| 7 | Selected principal occurrences | Cross-references and final normalization |

For each chapter:

1. Read the complete surrounding passage.
2. Identify the precise destination.
3. Match it to an approved canonical entry.
4. Check for an existing marker.
5. Insert the minimum necessary standalone directive.
6. Preserve prose, code, mathematics, labels, and existing formatting.
7. Review the resulting diff.

Do not use unrestricted global search-and-replace.

### Phase 4 — Consolidate and balance

Review the generated index for:

- Excessive page-reference lists.
- Duplicate aliases.
- Nearly identical primary entries.
- Unhelpful single-child hierarchies.
- Over-indexed language syntax.
- Disproportionate representation of one chapter.
- Cross-references to nonexistent entries.
- Missing principal references.
- Distinctions obscured by excessive normalization.

Remove weak entries rather than adding references merely to make the index longer.

---

## 11. Build verification and acceptance criteria

### 11.1 Existing build pipeline

Use the repository's existing build targets:

```sh
make html
make pdf
```

Or, for the complete serialized build:

```sh
make all
```

The HTML build uses strict MyST processing and the repository's redirect generation.

The PDF build must use the existing Node wrapper, which invokes the Typst postprocessing pipeline.

Do not treat a bare Typst export as sufficient verification.

### 11.2 HTML acceptance criteria

- The Index page is present in the book navigation.
- All canonical entries appear under the correct alphabetical heading.
- Nested entries appear under their intended primary entries.
- Links navigate to the intended explanatory passages.
- Principal references are distinguishable.
- *See* and *See also* references are rendered correctly.
- Index markers do not introduce unwanted visible body text.
- Existing links and cross-references remain intact.
- No relevant strict-build warnings or errors remain.

### 11.3 PDF/Typst acceptance criteria

- The index appears in the intended back-matter position.
- Index references use the correct printed folios.
- Principal references retain distinctive emphasis.
- Duplicate references to the same printed page are consolidated.
- Primary entries and sub-entries remain legible.
- Alphabetical sections are correctly ordered.
- *See* and *See also* references are not converted into page numbers.
- No unresolved index labels remain.
- No index entries have accidentally empty destinations.
- Long entries wrap acceptably.
- No changes damage pagination or existing heading numbering.

Pay particular attention to markers immediately before display blocks and formal definitions, because a page break could separate the invisible marker from its intended printed destination.

### 11.4 Source-level acceptance criteria

- No generated files are manually edited.
- No chapter prose is rewritten solely to accommodate indexing.
- No source code or mathematical expressions are changed.
- No existing MyST labels are changed.
- No duplicate index destinations are introduced unnecessarily.
- No bibliography entries are indexed automatically.
- No non-book files receive index markers.
- The final diff consists only of approved index directives and necessary whitespace.
- Existing unrelated working-tree modifications remain untouched.

### 11.5 Editorial acceptance criteria

The index is complete when a reader can efficiently locate:

- Definitions of all central formal-methods concepts.
- The mathematical foundations of reachability and invariants.
- Major proof and testing techniques.
- The semantics of the principal modeling-language constructs.
- The main verification tools and their substantive uses.
- The assumptions and limitations of each method.
- The recurring examples at the appropriate level of detail.
- The distinctions among different forms of engineering evidence.

The index should favor retrieval quality over entry count.

---

## 12. Maintenance policy

When revising or expanding the textbook:

1. Consult the controlled vocabulary before introducing a new entry.
2. Reuse existing primary entries wherever appropriate.
3. Prefer a new sub-entry to a redundant synonym.
4. Assign a principal reference when introducing a new substantive definition.
5. Remove obsolete markers when deleting explanatory material.
6. Recheck both formats after moving definitions.
7. Keep cross-reference destinations current.
8. Update this plan when a new chapter introduces a substantial family of concepts.
9. Do not hard-code page numbers or generated destination identifiers.
10. Revisit the indexing conventions if the MyST version changes.

---

*End of proposed `INDEX_PLAN.md`.*

---

## Editorial recommendations before approval

There are three decisions worth highlighting.

### 1. Prefer block directives over inline roles

**Recommended: standalone directives throughout.**

The book already contains numerous formal definitions, mathematical expressions, emphasized technical terms, hyperlinks, and executable examples. Standalone directives provide a cleaner separation between editorial metadata and instructional content.

### 2. Treat the vocabulary as a controlled candidate register, not an insertion quota

The proposed vocabulary is intentionally comprehensive. During insertion, every candidate must still pass the paragraph-level significance test.

For example, entries such as `invariant; initialization` and `initialization; invariant` may ultimately be consolidated if the rendered index demonstrates unnecessary duplication. Likewise, some narrower language constructs may be better represented by one grouped entry.

A professionally edited index should be substantially more selective than a machine-generated concordance.

### 3. Preserve the existing Typst infrastructure

The repository already has specialized support for printed index references. I do not recommend introducing an additional indexing plugin, a Sphinx dependency, or a separate manually managed Typst index.

The existing implementation should be tested first with the proposed syntax.

---

## Current status

- [x] Inspect `myst.yml` and resolve the book order.
- [x] Identify chapters, appendices, and excluded sources.
- [x] Inspect chapter content for pedagogically significant terminology.
- [x] Inspect existing indexing and PDF postprocessing infrastructure.
- [x] Check documented MyST indexing syntax.
- [x] Prepare the proposed controlled vocabulary.
- [x] Prepare placement rules and cross-reference conventions.
- [x] Present the proposed `INDEX_PLAN.md` for review.
- [ ] Save the approved `INDEX_PLAN.md`.
- [ ] Insert chapter markers in a separate task.
- [ ] Verify the generated HTML and PDF indexes.

**No repository changes have been made.** The pre-existing modification to `templates/typst/template.typ` remains untouched.

Once you approve this plan, **toggle to Act mode** so I can save only `INDEX_PLAN.md` in the repository root. Chapter files will remain unchanged. You can then click **+ (New Task)** to begin Step 2 with the approved vocabulary as the authoritative indexing specification.