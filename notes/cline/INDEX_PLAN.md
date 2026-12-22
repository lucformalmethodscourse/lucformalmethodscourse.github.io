# Index Plan

## Formal Methods for Software Engineers: From Requirements to Evidence

**Status:** Approved vocabulary for the insertion pilot  
**Edition:** Spring 2027  
**Scope:** MyST Markdown HTML and Typst/PDF editions  
**Purpose:** Establish a consistent, selective back-of-the-book index.

## 1. Editorial objectives

Help readers find definitions, important distinctions, mathematical arguments, verification methods, language constructs, and substantial worked examples. Include tools demonstrated in the text and authors credited with a substantive contribution. Do not treat the index as a concordance, glossary, or substitute for the contents.

Exclude passing mentions, routine variables and local identifiers, individual filenames and command-line flags, ordinary syntax not being taught, installation prerequisites, administrative material, citations without instructional discussion, previews, navigation, and captions without substantive explanation. Boldface, frequency, and presence in a heading are not grounds for inclusion.

## 2. Book source inventory

Both the site and Typst export use the explicit landing page followed by `chapters/*.md` in filename order. The following IDs are file keys, not printed chapter numbers.

| ID | Source file | Title | Scope |
|---|---|---|---|
| IN | `chapters/index.md` | Formal Methods for Software Engineers | Selective |
| 10 | `chapters/10-overview.md` | Overview | Core |
| 15 | `chapters/15-softwareengineering.md` | Software Engineering Context | Core |
| 20 | `chapters/20-foundations.md` | Foundations in Discrete Structures | Core |
| 30 | `chapters/30-testing.md` | Software Testing | Core |
| 32 | `chapters/32-theoremproving.md` | Interactive Theorem Proving | Core |
| 35 | `chapters/35-specification.md` | Relational Modeling and Analysis | Core |
| 40 | `chapters/40-modelchecking.md` | State-Machine Modeling and Model Checking | Core |
| 50 | `chapters/50-rtverification.md` | Runtime Verification | Core |
| 70 | `chapters/70-summary.md` | Summary | Selective synthesis |
| 80 | `chapters/80-software.md` | Appendix: Course Software | Tool setup only |
| 85 | `chapters/85-resources.md` | Appendix: Additional Resources | Normally none |
| 90 | `chapters/90-syllabus.md` | Appendix: Sample Syllabus | None |
| 94 | `chapters/94-references.md` | References | None |
| 97 | `chapters/97-bookindex.md` | Index | Generated destination only |

The separate `project.parts.preface` in `myst.yml` is outside the initial scope. Do not extract terms from `_build/`, `.myst/`, `.git/`, `examples/`, `notes/`, `templates/`, `LICENSES/`, `README.md`, bibliography databases, CSS, JavaScript, archives, or other non-book files. Build inputs may be inspected for compatibility only.

## 3. Syntax & Placement Rules

Use standalone MyST `{index}` directives, not Sphinx tooling. The review found MyST v1.15.0, no existing chapter entry markers, and an existing `{show-index}` destination in `chapters/97-bookindex.md`. Preserve that destination. The repository's `patch-typst-index.mjs` handles printed folios, deduplication, primary emphasis, sorting, and cross-reference links. No new dependency or manually maintained index is planned.

Use one directive line per entry. Use `single:` for canonical entries, `;` for hierarchy, `!` for a principal locator, `see:` for redirects, and `seealso:` for related entries. Do not split entries on commas: author names contain commas. Avoid `pair:` and `triple:`. Confirm these forms in both formats in the pilot before bulk insertion.

````markdown
```{index}
single: model checking
```

```{index}
single: ! invariant
single: invariant; state invariant
```

```{index}
single: induction; base case
single: induction; inductive step
single: invariant; preservation
```

```{index}
single: ! fairness; weak fairness
```

```{index}
see: first-order logic; predicate logic
seealso: safety; invariant
```

```{index}
single: ! test oracle
see: oracle; test oracle
seealso: test oracle; property-based testing
```
````

Inline roles are supported in forms such as `` {index}`test oracle` `` and `` {index}`sequence of observations <trace>` ``, but use one only for plain prose with explicit author approval and a demonstrably better destination. Standalone directives avoid rewriting emphasized terms, links, and formal prose.

Place the marker immediately before a formal definition, theorem, substantive explanatory paragraph, worked example, significant comparison or limitation, or useful tool explanation, in that order of preference. After a heading, put it before the explanatory prose, not in the heading. For a definition, admonition, example, or proof, place the marker before the outer directive and any associated label. For a code example, target the explanatory prose. Do not index the first textual occurrence automatically.

**Never place a marker inside** fenced code blocks, executable cells, source listings, inline code, inline or display math, math directives, headings, links or URLs, citations, cross-reference roles, front matter, directive options, comments, raw HTML/Typst, diagram source, captions, tables, or existing markers. Do not split a label from its target or interrupt a list, table, or paragraph. Never mark passing mentions or edit generated files, code, or mathematics to accommodate the index.

Use one locator for narrow constructs or author attributions, one principal locator per exact entry, one or two locators for a concept with a worked example, two to four for cross-chapter concepts, and three to five only for major methods with distinct treatments. Give recurring cases locators by meaningful sub-entry. Synonyms receive no page references. These are review thresholds, not quotas.

## 4. Controlled vocabulary conventions

- Use singular nouns unless the established term is plural (e.g., `formal methods`, `semantics`). Use lowercase for general concepts, American spelling (`behavior`), standard acronyms (`FIFO`), and established capitalization (`TLA+`, `Lean`, `jqwik`, `Hoare triple`). Invert author names (`Grenning, James`).
- Use two levels: `primary entry; sub-entry`. Prefer a redirect to a reverse duplicate. Do not add a third level unless a future edition needs it.
- Keep artifact types (requirement, specification, model, implementation) distinct. Also distinguish verification from validation; safety from liveness; state predicates from transition relations; reachable from representable states; assumptions from assertions; satisfiability from validity; testing from model checking; model-based testing from trace validation; partial correctness from termination; commands from measurements; observations from executions; preconditions from expected rejections; and fairness from deadlines.
- **Bold IDs** indicate proposed principal locators; other IDs indicate substantive secondary treatments. The IDs resolve to exact source files in Section 2. Language constructs in code style are taught constructs, not routine identifiers. Treat the register as candidates, not an insertion quota.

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
| class invariant | **50** |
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
| dependency management; lockfile | **15** |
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
| fairness; limitations | **40** |
| fairness; weak fairness | **40** |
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

No standalone entries.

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
| valid8j | **50** |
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

No standalone entries.

### Z

| Canonical entry | Target chapters |
|---|---|
| ZOMBIES mnemonic | **30** |

## 6. Cross-reference register

### 6.1 *See* references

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

- Every destination must exist as a canonical primary entry, including a heading generated from its sub-entries. Prefer primary targets to nested destinations.
- Do not assign locators to synonym-only entries or create chained or circular *See* redirects.
- Use *See also* when both entries warrant independent treatment. Use at most two per entry unless justified.
- Emit each cross-reference once, normally near the principal treatment. Check wording and links in HTML and PDF. Remove speculative abbreviations and misleading broad redirects in the editorial pass.

## 7. Recurring case-study strategy

### 7.1 Microwave controller

Use meaningful sub-entries rather than a long sequence of locators under the main entry.

| File ID | Indexing emphasis |
|---|---|
| IN | Motivation only; ordinarily no separate marker |
| 10 | Safety, liveness, incorrectly selected property, vacuity |
| 15 | Requirement formulation and system boundaries |
| 20 | Propositional formulation, reachability, induction |
| 30 | Door-interlock testing and transition coverage |
| 32 | Machine-checked invariant proof |
| 40 | Safety violation, liveness counterexample, fairness, replay |
| 50 | Executable contracts, observation, command versus measurement |
| 70 | Comparison of evidence across methods |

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
| 32 | Direct edges versus paths, where applicable |
| 35 | Dynamic graph construction and cycle-prevention rule |
| 70 | Comparison of closure and admission rules |

### 7.4 Additional worked examples

| Example | File ID | Pedagogical purpose |
|---|---|---|
| Palindrome recognition | 30 | Test oracle and metamorphic property |
| Resource ownership | 35 | Multiplicity, satisfiability, counterexample |
| Water jugs | 40 | Goal search by invariant violation |
| Concurrent increment | 40 | Lost update, atomicity, locking |
| Retry protocol | 40 | Duplicate delivery and liveness assumptions |
| Account withdrawal | 50 | Executable contract and partial correctness |
| File lifecycle | 50 | Correlated obligations and session completion |
| Timed response | 50 | Observable deadlines and pending obligations |

Do not add standalone entries for exercises that only invite readers to design another model.

## 8. Authors, languages, tools, and named systems

Index `Grenning, James` (30) for the ZOMBIES test-selection mnemonic and `Lamport, Leslie` (40) for the attributed water-jug model. Do not add people based only on bibliography or historical association. A named concept such as `Hoare triple` does not require a separate author entry.

| Tool or language | Instructional file | Setup reference |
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
| valid8j | 50 | — |

Only add setup locators when they are genuinely useful. Exclude generic development dependencies and incidental tools such as Git, Gradle, VS Code, GitHub, `uv`, `make`, operating systems, and installation commands. Exclude optional tools principally referenced in reading lists, such as TeSSLa.

| Named system or incident | File ID | Purpose |
|---|---|---|
| CompCert | 10 | Industrial application of verification |
| seL4 | 10 | Verified-system example |
| left-pad | 15 | Dependency availability |
| Log4Shell | 15 | Dependency security |

## 9. Deliberately excluded vocabulary

Do not infer coverage from a generic syllabus or related readings. Exclude abstract interpretation, ad hoc polymorphism, algebraic data type, bisimulation, computation tree logic, the named Curry–Howard correspondence, denotational semantics, dependent type theory, Dijkstra's weakest precondition calculus, Hoare logic as a complete calculus, lambda calculus, linearizability, loop invariant, operational semantics, parametric polymorphism, PlusCal, refinement calculus, SAT-solving algorithms, separation logic, SMT-solving algorithms, strong fairness, and type inference unless a substantive treatment is confirmed in the book.

For example, index `proposition; type interpretation`, not the named Curry–Howard correspondence; `Hoare triple`, not the full proof calculus; and `fairness; weak fairness`, not strong fairness.

## 10. Implementation procedure

1. **Freeze the plan.** Save the approved register without altering chapter files. Review density and consolidate redundant paths during insertion; the register is not a quota.
2. **Pilot both formats.** Use representative passages in 20, 30, and 40 to test ordinary, hierarchical, principal, and multiline entries; an author name with a comma; *See* and *See also* links; a formal definition destination; `TLA+`; and `@Property`. Correct the insertion convention if it fails in either exporter. Do not begin bulk insertion until the pilot passes.
3. **Insert in batches.** Work through 10/15/20, then 30/32, then 35, 40, 50, and selectively IN/70/80. Read the surrounding passage, choose the exact destination, reuse its canonical entry, check for existing markers, add the minimum metadata, and review the diff. Add cross-references once principal destinations are established. Do not use global search-and-replace.
4. **Consolidate and balance.** Check for duplicate aliases and near-identical primary entries, long lists of locators, unhelpful single-child hierarchies, over-indexed language syntax, chapter imbalance, missing cross-reference targets or principal locators, and distinctions obscured by normalization. Drop weak locators rather than padding the index.

## 11. Build verification and acceptance criteria

Use the existing strict HTML build and Typst PDF wrapper, serialized to avoid output conflicts:

```sh
make html
make pdf
# Or run the combined serialized target:
make all
```

`make html` includes redirect generation; `make pdf` runs `build-pdf.mjs` and the Typst postprocessing pipeline. A bare Typst export is not sufficient.

- **HTML:** The Index appears in navigation; alphabetical and hierarchical groupings are correct; links lead to explanations; principal locators are distinct; *See* and *See also* resolve; no visible marker text, broken existing links, or relevant strict-build warnings appear.
- **PDF:** The Index appears in back matter; locators resolve to correct printed folios; principal emphasis survives; duplicate folios collapse; grouping and wrapping are legible; textual cross-references are not treated as page links; no unresolved or empty destinations remain; existing numbering remains correct. Check for a page break between a marker and its definition or display block.
- **Source:** Diffs contain only approved markers and necessary whitespace; no changes to prose, labels, code, mathematics, generated files, bibliography, non-book files, or unrelated working-tree changes.
- **Editorial:** Readers can find the central definitions, reachability and invariants, major proof and testing techniques, taught language constructs, substantive tool uses, method assumptions and limits, recurring worked examples, and distinctions between forms of evidence.

## 12. Maintenance policy

Consult this register before adding terms. Reuse primary entries and prefer useful sub-entries over redundant aliases. Mark new substantive definitions as principal references when appropriate. Remove markers for deleted material, verify both formats after moving destinations, keep redirects current, and update this plan for new concept families. Do not hard-code folios or generated destination IDs. Recheck syntax and rendering after a MyST version change.