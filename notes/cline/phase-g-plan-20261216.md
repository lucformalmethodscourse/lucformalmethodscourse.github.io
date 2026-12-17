Absolutely! We are in an excellent position to undertake Phase G now.

The book has reached a point where I would shift our emphasis from **developing individual chapters to making the book read and teach as a coherent whole**.

I verified that the repository is clean and synchronized with `origin/main`, including both recent content-enrichment and bibliography work.

| Milestone | Status |
|---|---|
| A–F — Original illustration rollout | ✅ Complete |
| Inline ASCII migration | ✅ Complete |
| CE1–CE6 — Content enrichment | ✅ Complete |
| BR1 — Nielson² annotated reading | ✅ Complete |
| BR2 — Standalone References chapter | ✅ Complete |
| **G — Whole-book review** | **Ready to begin** |
| Enhanced graphical presentation | 💤 Deliberately deferred |

Our baseline is now **`v27sp.18` (`70fb9ca`)**.

# Phase G — Whole-book editorial and pedagogical review

## 1. Objectives

I propose that Phase G answer one overarching question:

> **Can a student with the expected prerequisites work through these notes over a 15-week semester, understand why each method matters, apply it independently, and make defensible engineering judgments about the resulting evidence?**

That is a higher standard than whether each chapter is individually accurate or whether the publication builds successfully.

I would evaluate the book from four complementary perspectives.

| Perspective | Central question |
|---|---|
| **Student** | Can I understand this, reproduce it, and apply it to a new problem? |
| **Instructor** | Can I teach this within the available time and assess the stated outcomes? |
| **Formal methods practitioner** | Are the definitions, assumptions, models, and conclusions technically sound? |
| **Software engineer** | Can I recognize when and how to use these methods in an actual development process? |

The last perspective is particularly important for preserving the distinctive identity of this course.

---

# 2. Current manuscript baseline

The repository now contains approximately 35,200 words of Markdown source, including executable examples, artwork, tables, and markup.

| Chapter | Approx. source words | Illustrations | Principal instructional role |
|---|---:|---:|---|
| Preface | 857 | — | Motivation and orientation |
| 1. Overview | 2,532 | 2 | Methods, evidence, and course roadmap |
| 2. Software Engineering Context | 2,132 | 2 | Requirements and engineering lifecycle |
| 3. Foundations | 2,050 | 3 | Mathematical vocabulary and reasoning |
| 4. Software Testing | 3,973 | 2 | Executable properties and sampled evidence |
| 5. Interactive Theorem Proving | 2,774 | 3 | Deductive reasoning and checked proofs |
| 6. Formal Specification | 4,716 | 4 | Relational modeling and bounded analysis |
| 7. State-Machine Modeling and Model Checking | 5,437 | 8 | Reactive and concurrent systems |
| 8. Runtime Verification | 5,643 | 4 | Contracts, event traces, and observations |
| 9. Summary | 1,983 | 1 | Synthesis and engineering judgment |
| References and appendices | 3,149 | — | Supporting resources |
| **Total** | **35,246** | **29** | |

Other useful baseline measures:

- Nine instructional chapters.
- Six stated course learning outcomes.
- Four principal formal verification modules.
- Seven collaborative activities in the proposed pacing plan.
- Five *Audit the proposal* callouts.
- Eight chapter-level Further reading sections.
- 29 annotated reading selections.
- 36 bibliography entries.
- Two principal cross-chapter running examples.
- A 15-instructional-week semester.

I would **not** attempt to equalize the chapter lengths. The later chapters contain substantial executable material, and raw word counts are a poor proxy for instructional difficulty.

Instead, I would review the relationship between conceptual density, worked examples, practice opportunities, and available teaching time.

---

# 3. Proposed subdivision of Phase G

I suggest eight focused subphases.

| Phase | Review area | Priority |
|---|---|---|
| **G1** | Course architecture, learning outcomes, and semester alignment | Critical |
| **G2** | Mathematical, logical, and technical correctness | Critical |
| **G3** | Running examples and cross-chapter continuity | Critical |
| **G4** | Pedagogical sequencing, exercises, and student experience | High |
| **G5** | Terminology, notation, and editorial consistency | High |
| **G6** | Software reproducibility and operational usability | High |
| **G7** | References, navigation, accessibility, and publication quality | High |
| **G8** | Final integrated acceptance review | Critical |

I would conduct these in order. There is little benefit in carefully polishing prose that we subsequently discover needs to be restructured for mathematical or pedagogical reasons.

# G1 — Course architecture and learning outcomes

## Objective

Verify that the textbook delivers the course it promises.

The principal sources of intent are:

- [Preface](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/index.md)
- [Overview](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md)
- [Course Design](/Users/laufer/Work/writing/lucformalmethodscourse/notes/course-design.md)
- [Summary](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md)
- [Course Syllabus](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/90-syllabus.md)

## G1.1. Learning-outcome traceability

The Overview currently establishes six learning outcomes.

I would build an internal traceability matrix along these lines:

| Learning outcome | Introduced | Developed | Practiced | Synthesized |
|---|---|---|---|---|
| Translate informal requirements into formal properties | Ch. 2 | Ch. 3–8 | To audit | Ch. 9 |
| Construct and explain Lean proofs | Ch. 3 | Ch. 5 | To audit | Ch. 9 |
| Build and analyze Alloy models | Ch. 3 | Ch. 6 | To audit | Ch. 9 |
| Check safety and liveness with TLA+/TLC | Ch. 1, 3 | Ch. 7 | To audit | Ch. 9 |
| Write executable contracts and monitor traces | Ch. 2, 4 | Ch. 8 | To audit | Ch. 9 |
| Use property-based testing and combine evidence | Ch. 1, 2 | Ch. 4–8 | To audit | Ch. 9 |

This is a preliminary mapping, not a conclusion that coverage is complete.

For every outcome, we should be able to identify:

1. Where students first encounter the idea.
2. Where it is formally developed.
3. A worked example.
4. An opportunity for independent practice.
5. An opportunity to explain or interpret a result.
6. Where the Summary revisits it.

One question worth examining is whether the sixth outcome combines two sufficiently distinct competencies—property-based testing and method selection—that they deserve separate treatment.

I would evaluate that before proposing any wording change.

## G1.2. Semester budget

The current pacing plan allocates:

| Module | Instructional weeks | 50-minute periods |
|---|---:|---:|
| Preface and Chapters 1–3 | 2 | 6 |
| Testing | 1 | 3 |
| Lean | 2 | 6 |
| Alloy | 2.5 | 7.5 |
| TLA+ | 3.5 | 10.5 |
| Runtime verification | 2 | 6 |
| Synthesis and presentations | 2 | 6 |
| **Total** | **15** | **45** |

The arithmetic works. The pedagogical feasibility still warrants review.

In particular:

- Can the foundational material be covered effectively in two weeks?
- Is one week sufficient for the transition from example-based testing to stateful property testing?
- Does the Lean chapter provide enough supported practice for its two-week allocation?
- Is Chapter 8 overly ambitious for two weeks?
- Is enough time reserved for interpreting results rather than simply operating tools?
- Do activities and assessments fit within the allocated instructional periods?

## G1.3. Reconcile the different course descriptions

My preliminary inspection has already identified a useful review item.

The [Overview's pacing plan](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md#L154) describes seven collaborative activities, whereas the [syllabus appendix](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/90-syllabus.md#L51) describes four graded group activities.

This is not necessarily a contradiction. The appendix represents an earlier syllabus, and not every collaborative activity must be graded.

Nevertheless, a student should be able to distinguish:

- The textbook's suggested semester organization.
- The historical syllabus.
- The requirements applicable to the student's actual section.

I would preserve the historical syllabus and resolve ambiguity through framing unless you explicitly want to develop a new syllabus.

### G1 deliverable

A course-level alignment report identifying:

- Covered learning outcomes.
- Under-supported learning outcomes.
- Pacing concerns.
- Assessment and activity mismatches.
- Minimal recommended corrections.

---

# G2 — Mathematical, logical, and technical correctness

This should be the most rigorous part of Phase G.

I recommend reviewing every definition, mathematical claim, worked derivation, formal artifact, and interpretation of tool results against its stated assumptions.

## G2.1. Chapter-specific review

| Chapter | Principal correctness checks |
|---|---|
| 1. Overview | Verification versus validation; models versus implementations; evidence versus guarantees |
| 2. SE Context | Requirements, preconditions, failure behavior, frame conditions, lifecycle claims |
| 3. Foundations | Quantifiers, implications, relations, closures, induction, reachability |
| 4. Testing | Test oracles, generator domains, shrinking, coverage limitations, stateful testing |
| 5. Lean | Theorem statements, induction hypotheses, reachability definitions, proof dependencies |
| 6. Alloy | Multiplicities, relational operators, satisfiability, scope, temporal semantics, frame conditions |
| 7. TLA+ | Initial states, actions, stuttering, safety, liveness, fairness, concurrency, configured checks |
| 8. Runtime verification | Contract semantics, snapshots, event ordering, pending obligations, time boundaries, observation limits |
| 9. Summary | Accurate comparisons and qualifications across all methods |

## G2.2. Audit the strength of every conclusion

A central review discipline should be distinguishing what each technique actually establishes.

| Technique | Appropriate conclusion |
|---|---|
| Example-based testing | The selected examples produced the expected observations. |
| Property-based testing | No violation was found in the generated cases, or a counterexample was obtained. |
| Lean | The stated proposition follows from its formal definitions and logical dependencies. |
| Alloy | A witness or counterexample exists within scope, or a completed search found none within scope. |
| TLC | The selected properties were checked for the configured model under the stated assumptions and exploration settings. |
| Runtime verification | The observed execution produced a particular verdict under the observation and monitoring semantics. |
| Trace validation | The observed history is compatible or incompatible with the specified behavior under the agreed mapping. |

I would search systematically for language such as:

- *proves*
- *guarantees*
- *ensures*
- *always*
- *cannot*
- *correct*
- *verified*
- *exhaustive*
- *all possible executions*
- *no counterexample*

These words are often entirely appropriate. The question is whether the surrounding text identifies the correct artifact, scope, and assumptions.

## G2.3. Pay special attention to implications and vacuity

The book now has enough examples to teach a particularly coherent lesson about inadequate specifications.

| Example | Potentially misleading success |
|---|---|
| Palindrome | A recognizer always returns `true`. |
| Microwave proof | A controller never permits heating. |
| Alloy ownership | No resource can ever be owned. |
| Queue | The queue never becomes full. |
| TLA+ | An environmental assumption excludes the undesirable behavior. |
| Runtime contracts | A precondition prohibits the valid call that exposes the bug. |
| Event monitoring | The observer receives no evidence of the relevant failure. |

I would verify that these examples expose related but distinct problems. They should not all be indiscriminately described as logical vacuity.

For instance, an inadequate observation interface and a vacuously satisfied implication are different phenomena, even though both may produce misleading confidence.

### G2 deliverable

A prioritized technical findings report, with an explicit distinction between:

- Confirmed mathematical or semantic errors.
- Misleading or insufficiently qualified claims.
- Opportunities for stronger explanations.
- Optional advanced material that should remain outside the core course.

---

# G3 — Running examples and cross-chapter continuity

This is where the textbook can begin to feel substantially more unified than a collection of individually good lecture notes.

We now have two excellent recurring examples.

## G3.1. The microwave controller

The microwave provides the central systems-oriented thread.

```text
Informal requirement
        │
        ▼
  Observable behavior                  Chapters 1–2
        │
        ▼
  State predicate and reachability     Chapter 3
        │
        ▼
  Inductive safety proof               Chapter 5
        │
        ▼
  Reactive transition system           Chapter 7
        │
        ▼
  Runtime observations                 Chapter 8
        │
        ▼
  Combined evidence                    Chapter 9
```

I would construct an internal model-correspondence table.

| Concept | Mathematical model | Lean | TLA+ | Runtime observations |
|---|---|---|---|---|
| Door | Open/closed predicate | Model field | `door` | Sensor observation |
| Heating | Boolean predicate | Model field | `radiation` | Command or measurement |
| Timer | Abstraction-dependent | Omitted in simplified proof | `timeRemaining` | Timestamp or observed event |
| Safety | State predicate | Reachability theorem | Invariant | Observed violation |
| Progress | Temporal requirement | Outside the simplified safety proof | Liveness property | Pending or completed obligation |

The purpose is **not** to force every representation to be identical.

On the contrary, the simplifications are pedagogically valuable. Students should understand why the Lean proof can omit the countdown timer while the TLA+ progress investigation cannot.

The review should ensure that differences are deliberate and explained.

## G3.2. The bounded FIFO queue

The queue provides a second, complementary development thread.

```text
Stakeholder requirement                 Chapter 2
        │
        ▼
Operation contract
        │
        ▼
Java implementation and tests           Chapter 4
        │
        ▼
Alloy relational specification          Chapter 6
        │
        ▼
Python contracts and conformance         Chapter 8
        │
        ▼
Engineering acceptance decision         Chapter 9
```

The review should compare:

- Capacity.
- Initial state.
- FIFO order.
- Duplicate values.
- Successful offers.
- Full-queue rejection.
- Empty polling.
- State preservation.
- Observable results.
- Sequential versus concurrent assumptions.
- The distinction between abstract state and storage representation.

We should also verify that the Java, Alloy, and Python examples consistently support the same concrete histories and that the descriptions of their limitations agree.

## G3.3. Secondary examples

Secondary examples should each have a clear reason for existing.

| Example | Distinct instructional purpose to preserve |
|---|---|
| `leftpad` | Requirements and software supply-chain context |
| Palindrome | Oracle adequacy and property design |
| Relay graph | Logical implication and transitivity |
| Resource ownership | Multiplicity and satisfiability |
| Dependency cycles | Relational closure and changing structures |
| Water jugs | Reachability and counterexample interpretation |
| Lost update | Interleavings and atomicity |
| Retry and duplicate delivery | Distributed-system assumptions |
| File lifecycle | Stateful event protocols |
| Response deadlines | Timed obligations |

If an example merely duplicates a lesson already demonstrated more effectively elsewhere, I would recommend shortening or cross-referencing it.

## G3.4. AI-assisted verification as a recurring theme

The five new callouts should form a coherent progression without making the book an AI textbook.

The progression should be recognizable as:

1. Challenge the oracle.
2. Review the proposition.
3. Check that intended behavior is possible.
4. Justify assumptions.
5. Examine the observation boundary.
6. Make an evidence-based acceptance decision.

I would review whether the Preface question is genuinely answered by Chapter 9 and whether each intervening callout advances that answer.

### G3 deliverable

A cross-chapter consistency matrix for the two principal examples, plus recommended corrections to transitions, terminology, and representation mappings.

---

# G4 — Pedagogical sequencing and student experience

This is the review I would conduct most explicitly from the perspective of a student encountering formal methods for the first time.

## G4.1. Prerequisite and first-use audit

For each concept, ask whether students have encountered the necessary background before being expected to use it.

Examples:

- Is implication sufficiently developed before vacuous satisfaction?
- Is inductive reasoning sufficiently established before the Lean microwave proof?
- Are relations and closure established before Alloy navigation?
- Is next-state notation explained before temporal Alloy and TLA+?
- Is nondeterminism introduced before concurrency examples?
- Is the distinction between a finite prefix and an infinite behavior clear before liveness?
- Are pending obligations distinguished from successful verification before timed monitoring?

A concept may appear informally before its formal definition. That is often good pedagogy. The issue is whether the text asks students to perform unsupported reasoning.

## G4.2. Worked-example progression

I would look for a recurring instructional rhythm:

```text
Motivate
   │
   ▼
Specify
   │
   ▼
Predict
   │
   ▼
Execute or analyze
   │
   ▼
Interpret
   │
   ▼
Break and repair
   │
   ▼
Transfer to a new problem
```

Not every example needs all seven stages. However, each major method should have at least one substantial investigation that follows this progression.

This also gives us a principled way to review the placement of prediction questions.

In particular, we should ensure that:

- Students are not shown the answer before being asked to predict it.
- A deliberate failure is clearly distinguished from an accidental error.
- Students know what to observe when running a tool.
- The text explains why the result occurred.
- A repair is followed by an attempt to challenge the repair.

## G4.3. Exercise coverage and difficulty

I would classify existing exercises by what they require students to do.

| Level | Student task |
|---|---|
| Recognition | Identify an assumption, property, or counterexample. |
| Interpretation | Explain a proof state, analyzer instance, or trace. |
| Application | Construct a predicate, proof, model, or monitor. |
| Diagnosis | Identify why an apparently successful artifact is inadequate. |
| Transfer | Apply the technique to an unfamiliar requirement. |
| Synthesis | Select and justify a combination of methods. |

The objective is not to add a fixed number of exercises per chapter.

It is to ensure that every important skill has an appropriate opportunity for practice, especially **independent construction and transfer**.

## G4.4. COMP 335 versus COMP 435

I would review the graduate extensions for meaningful differentiation.

A useful distinction would be:

| COMP 335 emphasis | COMP 435 extension |
|---|---|
| Apply a stated formalization | Compare alternative formalizations |
| Interpret an invariant | Derive or strengthen an invariant |
| Find a counterexample | Explain the general class of executions it represents |
| Replay a model history | Describe correspondence or refinement obligations |
| Monitor a stated property | Analyze observation sufficiency |
| Select a method | Defend an assurance argument |

Graduate extensions should generally demand deeper reasoning, not just larger models or more implementation work.

This does not require a graduate extension in every chapter.

## G4.5. Student navigation and cognitive load

For each chapter, I would ask:

- Does the introduction establish a concrete question?
- Does the chapter explain why this method is needed now?
- Can students distinguish essential material from optional exploration?
- Are long code listings adequately introduced?
- Are practical instructions close to the relevant examples?
- Does the Practice section require skills developed in the chapter?
- Does *Where we go next* establish a genuine conceptual transition?

### G4 deliverable

A chapter-by-chapter pedagogical assessment, identifying missing stepping stones, redundant explanations, weak exercises, and opportunities to improve transfer without expanding semester scope.

---

# G5 — Terminology, notation, and editorial consistency

This phase should happen only after we have established the correctness and pedagogical structure of the content.

## G5.1. Terminology audit

I would create an internal terminology register, rather than immediately adding a published glossary.

Particular attention should go to the following distinctions:

| Terms | Distinction to preserve |
|---|---|
| Verification / validation | Satisfying a specification versus establishing its suitability |
| Requirement / specification / property | Stakeholder intent, formal description, and selected claim |
| Model / implementation | Abstract representation versus executing artifact |
| Predicate / proposition | A condition parameterized by values versus a truth-valued statement |
| Invariant / inductive invariant | Reachable-state validity versus sufficient inductive preservation conditions |
| State / transition / action | Configuration, change, and relation describing possible changes |
| Execution / behavior / trace / history | Related concepts with method-specific semantics |
| Safety / liveness | Excluding bad behavior versus requiring progress |
| Counterexample / witness | Evidence refuting a claim versus exhibiting possibility |
| Scope / bound / assumption | Search restriction versus premise of the argument |
| Oracle / reference model | Expected-behavior determination versus one mechanism for supplying it |
| Rejection / precondition violation | Specified unsuccessful outcome versus invalid invocation |
| Monitoring / enforcement | Detecting a condition versus preventing or responding to it |
| Conformance / refinement | Observed agreement versus a more general correspondence argument |

Where two techniques use genuinely different meanings, we should explain the difference rather than impose artificial uniformity.

## G5.2. Mathematical notation

The book should have a recognizable mathematical vocabulary while respecting the native syntax of its tools.

| Concept | Mathematics | Lean | Alloy | TLA+ |
|---|---|---|---|---|
| Conjunction | \(\land\) | `∧` | `and` | `/\` |
| Disjunction | \(\lor\) | `∨` | `or` | `\/` |
| Implication | \(\Rightarrow\) | `→` | `implies` | `=>` |
| Universal quantification | \(\forall\) | `∀` | `all` | `\A` |
| Existential quantification | \(\exists\) | `∃` | `some` | `\E` |
| Equality | \(=\) | `=` | `=` | `=` |

I would consider a compact published notation comparison only if the review establishes a genuine recurring need. It should not become a new appendix by default.

## G5.3. Editorial voice

Preserve the approachable, engineering-oriented voice of the current notes.

The editorial pass should favor:

- Concrete questions before formal definitions.
- Active explanations rather than unnecessarily abstract prose.
- Short paragraphs around dense mathematical material.
- Explicit names for assumptions and limitations.
- Consistent capitalization of tools and languages.
- Descriptive cross-references.
- Consistent spelling and punctuation.
- Clear distinctions between informal intuition and established results.

We should also watch for unnecessarily repetitive rhetorical patterns introduced during the successive development phases.

For example, the principle that a model is not an implementation deserves reinforcement across the book. Repeating almost the same generic disclaimer after every example would eventually diminish its effectiveness.

The aim is **purposeful reinforcement, not mechanical repetition**.

## G5.4. Update authoring conventions selectively

If the review identifies recurring decisions worth preserving, incorporate them into [Textbook Conventions](/Users/laufer/Work/writing/lucformalmethodscourse/notes/textbook-conventions.md).

That would help prevent future revisions from reintroducing inconsistencies.

### G5 deliverable

A focused editorial revision and a small set of durable conventions, with no broad stylistic rewrite.

---

# G6 — Software reproducibility and operational usability

The textbook contains executable material in several substantially different ecosystems. We should conduct a reproducibility review independently of the document publication checks.

A successful HTML or PDF build does not establish that the embedded programs work.

## G6.1. Executable example inventory

For every substantial example, identify:

- Required language and tool versions.
- Dependencies and configuration.
- Whether the example is complete or a fragment.
- Whether it is embedded in the manuscript or maintained externally.
- How students should execute it.
- Expected successful behavior.
- Expected deliberate failure behavior.
- Whether a student can restore the original example after experimentation.

## G6.2. Tool-specific validation

| Ecosystem | Validation |
|---|---|
| Java / JUnit / jqwik | Compile complete examples, run tests, reproduce intended faults and regression cases |
| Lean 4 | Check complete developments, inspect proof dependencies, reproduce intended failed proof steps |
| Alloy 6 | Execute representative `run` and `check` commands with stated scopes and compare outcomes |
| TLA+ / TLC | Exercise the documented configurations and compare safety and liveness results |
| Python / `icontract` | Run successful and faulty implementations and inspect contract failures |
| PyContract | Replay successful, violating, and incomplete histories |
| TeSSLa | Verify optional material is clearly identified and independently usable where available |

We should distinguish four verification statuses:

- **Executed and confirmed.**
- **Reviewed against the available source.**
- **Intentionally illustrative or incomplete.**
- **Not verified because a required external artifact or environment was unavailable.**

We should not claim live reproducibility for an example that was only inspected.

## G6.3. Course Software appendix

Review [Course Software](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md) against actual chapter requirements.

The student should not discover halfway through a lab that a required dependency, configuration file, or setup step was omitted from the appendix.

For external repositories, prioritize stable, versioned source references over unqualified references to moving development branches.

### G6 deliverable

A reproducibility matrix with actual execution results, environment limitations, broken instructions, and minimal corrections.

I would not introduce a new permanent testing framework or CI workflow as part of this review unless we identify a compelling need and agree on it separately.

---

# G7 — References, navigation, accessibility, and publication quality

We have already done a substantial amount of this work during the ASCII migration and BR1–BR2.

Phase G should build on those results rather than repeat the implementation work.

## G7.1. References and further reading

Review all eight Further reading sections and 36 bibliography entries for:

- Appropriate placement.
- Accurate bibliographic metadata.
- Useful reading guidance.
- Agreement between the annotation and the cited source.
- Stable destinations.
- Appropriate separation of instructional documentation from scholarly literature.
- Duplicate or unnecessary recommendations.
- Sources that have become obsolete or inaccessible.

For substantive factual claims, consult the relevant primary sources rather than relying solely on whether a URL returns successfully.

## G7.2. Navigation

Verify:

- Preface-to-Overview transition.
- Sequential chapter navigation.
- Cross-chapter definition references.
- Links to figures and worked examples.
- Summary links back to foundational concepts.
- References links.
- Appendix links.
- Legacy redirects.
- PDF internal destinations and table of contents.
- HTML and PDF reading order.

## G7.3. ASCII illustration review

The 29 illustrations remain our publication format.

I would assess them for instructional quality, not graphical polish:

- Does the illustration communicate the intended concept accurately?
- Does it agree with the surrounding prose?
- Does the caption explain its purpose?
- Does the diagram introduce unexplained symbols?
- Is essential meaning available in the surrounding text?
- Are the layouts readable on desktop, mobile, and PDF?
- Are there unnecessary horizontal-scrolling requirements that could be reduced through simple reorganization?
- Are any captions or diagrams separated across page boundaries?

One small issue worth revisiting is the PDF's use of **Program** captions for textual illustrations. I would assess whether this causes genuine instructional or navigation confusion, but I would not make a template redesign a prerequisite for completing Phase G.

## G7.4. Back matter and maintenance documentation

The preliminary inspection also identified a straightforward maintenance issue.

The [README](/Users/laufer/Work/writing/lucformalmethodscourse/README.md) still refers to a syllabus manuscript named `90-syllabi.md`, while the current manuscript is [90-syllabus.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/90-syllabus.md).

That is precisely the kind of small integration inconsistency that a whole-book review should catch.

### G7 deliverable

A verified publication and navigation report, with corrections to confirmed defects and remaining usability concerns explicitly documented.

---

# G8 — Integrated acceptance and release readiness

This is the final pass, after the agreed editorial and technical changes have been made.

## G8.1. End-to-end reading paths

Rather than reviewing chapters exclusively in filename order, I recommend following several complete student journeys.

### Reading path A — The mathematical argument

```text
Requirements
    → Predicates
    → Induction
    → Lean proof
    → Limits of the proof
```

### Reading path B — The software implementation

```text
Queue requirement
    → Java tests
    → Alloy model
    → Python contract
    → Conformance evidence
```

### Reading path C — The reactive system

```text
Microwave requirement
    → Reachable states
    → Safety
    → Liveness and fairness
    → Runtime observations
```

### Reading path D — The engineering decision

```text
Stakeholder intent
    → Candidate artifact
    → Independent check
    → Counterexample or supporting evidence
    → Residual uncertainty
    → Acceptance decision
```

A book can read well sequentially yet contain subtle contradictions that become evident only when following a concept across multiple chapters.

## G8.2. Automated acceptance

Run the existing publication checks from the repository root:

```sh
node check-references.mjs
node render-diagrams.mjs --check
myst build --html --strict --ci
node check-references.mjs --html
node redirects.mjs
node build-pdf.mjs
node check-references.mjs --typst
git diff --check
```

Use pinned Typst 0.14.2 and require a freshly generated PDF so a previous successful export cannot mask compilation failures.

Supplement those checks with:

- Browser validation at mobile and desktop widths.
- PDF pagination inspection.
- Diagram and caption integrity.
- Internal navigation checks.
- Executable-example verification from G6.
- Final Git scope and archival-integrity checks.

## G8.3. Definition of done

Phase G should have an explicit stopping condition.

- [ ] Every learning outcome is mapped to instruction and practice.
- [ ] The semester plan is internally consistent and realistically scoped.
- [ ] Outstanding mathematical and technical errors have been resolved.
- [ ] Verification claims are appropriately qualified.
- [ ] The microwave and queue examples are consistent across chapters.
- [ ] Major methods include prediction, analysis, interpretation, and transfer opportunities.
- [ ] Terminology and notation are coherent.
- [ ] Undergraduate and graduate expectations are distinguishable.
- [ ] Executable-example verification status is documented.
- [ ] References and further reading have been reviewed.
- [ ] All 29 illustrations remain accurate and usable.
- [ ] Fresh HTML and PDF publication checks pass.
- [ ] No unintended changes to archives, examples, or publication workflows.
- [ ] Remaining optional enhancements are explicitly deferred.

Completion should mean **ready to teach from**, not that no conceivable improvement remains.

---

# 4. How I recommend managing the review

I would avoid making hundreds of small editorial changes in one uninterrupted pass.

Instead, separate **finding problems** from **deciding how to fix them**.

## 4.1. Maintain a findings register

I propose a single internal review document:

`/Users/laufer/Work/writing/lucformalmethodscourse/notes/phase-g-review.md`

It would not be part of the published textbook.

Each finding would have:

| Field | Purpose |
|---|---|
| ID | Stable reference, such as `G2-004` |
| Location | Chapter, section, and source location |
| Category | Technical, pedagogical, editorial, operational, publication |
| Severity | P0–P3 |
| Finding | What is problematic |
| Evidence | Why the finding is justified |
| Proposed action | Minimal correction |
| Status | Open, accepted, corrected, deferred, or dismissed |

### Priority classification

| Priority | Meaning | Default treatment |
|---|---|---|
| **P0 — Blocking** | Mathematically false material, unusable required examples, or serious publication failures | Resolve before completion |
| **P1 — Important** | Misleading claims, missing prerequisites, substantial contradictions | Resolve during Phase G |
| **P2 — Improvement** | Clarity, redundancy, transitions, terminology, navigation | Resolve selectively |
| **P3 — Enhancement** | Additional examples, optional topics, design improvements | Defer unless exceptionally inexpensive |

For example, the preliminary findings might enter the register as:

| ID | Preliminary finding | Priority | Proposed disposition |
|---|---|---|---|
| G1-001 | Overview describes seven activities; historical syllabus lists four graded activities | P2 | Clarify their relationship |
| G1-002 | Property-based testing and method selection share one learning outcome | P2 | Evaluate whether separation improves traceability |
| G4-001 | Chapter 8 combines several substantial topics within two instructional weeks | Review | Assess essential versus optional material |
| G7-001 | README refers to an obsolete syllabus filename | P2 | Correct |
| G7-002 | PDF textual illustrations are captioned as programs | P3 | Assess impact; defer if cosmetic |

These are initial observations, not the results of a completed audit.

## 4.2. Preserve a clear distinction between corrections and enhancements

The most significant risk of Phase G is scope creep.

A thorough review will inevitably suggest additional material. We should avoid interpreting every useful idea as a deficiency in the current textbook.

For example:

| Finding | Appropriate response |
|---|---|
| A theorem has an incorrect hypothesis | Correct it |
| Students encounter an unexplained prerequisite | Supply a short explanation or reference |
| A worked example has no meaningful transfer exercise | Improve an existing exercise or add a short one |
| A paragraph repeats an earlier definition | Cross-reference or consolidate |
| A topic could support an entire additional chapter | Record as future work |
| A diagram could look more attractive as SVG | Defer |

I would target **approximately neutral net manuscript growth** during Phase G. Additional explanations should generally be balanced by removing redundancy.

---

# 5. Recommended execution batches

For reviewability and quality control, I suggest five batches.

| Batch | Scope | Manuscript changes |
|---|---|---|
| **G-A** | G1: Course architecture and alignment | Audit first |
| **G-B** | G2–G3: Technical correctness and running examples | Audit first |
| **G-C** | G4–G5: Pedagogy, terminology, and editorial review | Focused revisions |
| **G-D** | G6–G7: Reproducibility and publication review | Confirmed corrections |
| **G-E** | G8: Integrated acceptance | Final corrections only |

At the end of each batch, we should have:

- A concise assessment of what is already working well.
- Prioritized findings with specific manuscript references.
- Recommended corrections.
- A clear separation of essential work from optional enhancements.
- Validation results for any implemented changes.

I would recommend reviewing the G-A and G-B findings together before beginning substantive manuscript revisions. That ensures technical corrections inform the subsequent editorial work.

# 6. Explicit non-goals

Unless the review uncovers a genuinely blocking problem, Phase G should **not** include:

- New instructional chapters.
- New formal methods or verification tools.
- Additional required projects or graded assignments.
- A redesigned semester schedule.
- A rewrite of historical syllabi.
- A new glossary or index by default.
- Expansion into formal refinement theory.
- Additional AI tooling or prompt-engineering material.
- Replacement of inline artwork with SVG.
- A new documentation framework.
- New publication dependencies.
- Unrelated changes to build workflows.
- Automatic commits, tags, or pushes.

The existing manuscripts, authoring conventions, executable examples, archived sketches, and graphical assets should remain our baseline.

---

# 7. My overall recommendation

I would approach Phase G as a **first-edition readiness review**, not another development sprint.

The book now has a recognizable intellectual architecture:

> **Requirements define what we need. Models make assumptions explicit. Verification produces evidence. Engineering judgment determines whether that evidence is sufficient.**

The microwave illustrates that argument for reactive systems. The queue illustrates it for software abstractions and implementations. The AI-assisted workflow illustrates why it remains important even when artifact generation becomes increasingly automated.

Phase G should make that architecture apparent to a student without requiring the student to reconstruct it independently.

My recommendation is to begin with **G-A — Course architecture, learning outcomes, and semester alignment**, followed by the deeper technical audit in G-B. We should preserve this initial audit-first approach before undertaking the editorial revisions.

No files have been modified during this planning pass. When you're satisfied with the scope and sequencing, **toggle to Act mode** to begin Phase G.