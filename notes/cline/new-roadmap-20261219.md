# December 18 roadmap review

I reviewed both matching planning documents and compared them against the current textbook and companion repository working trees:

- [overall-roadmap-20261218.md](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md)
- [executable-examples-inventory-20261218.md](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/executable-examples-inventory-20261218.md)

**The textbook is substantially further along than the roadmap's checklist indicates.** The remaining work is concentrated in executable-example extraction and verification, the second major case study, and final pedagogical consolidation.

The textbook is currently clean on `main` at `64d8361`, tagged **`v27sp.31`**, including the merge of [PR #45](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/pull/45).

## 1. Overall roadmap status

| Priority | Planned work | Current status |
|---|---|---|
| 1 | Student-facing setup and reproducibility | 🟢 Substantially complete; final audit pending |
| 2 | Integrate `buildsystem-alloy` | ✅ Complete |
| 3 | Strengthen microwave cross-chapter integration | 🟢 Complete in textbook; companion documentation uncommitted |
| 4 | Automate executable-example verification | 🔴 Pending; revised to include repository extraction |
| 5 | E4b — `buildsystem-java` | ⬜ Not started locally |
| 6 | E4c — `buildsystem-tla` | ⬜ Not started locally |
| 7 | Consolidate cross-method investigations and exercises | 🟡 Partially complete |
| E5 | Advanced extensions | ⚪ Intentionally deferred |

---

# 2. Pending items, in recommended execution order

## Priority 0 — Finish outstanding repository housekeeping

**Effort: Small**

### P0.1. Commit the reciprocal microwave documentation

The changes to [microwave-tla/README.md](/Users/laufer/Work/teaching/cs335/microwave-tla/README.md#L87) are still uncommitted.

I confirmed:

```text
## main...origin/main
 M README.md
```

The 17 added lines cover:

- The three-repository microwave investigation.
- Correspondence between Java modes, Lean proofs, and TLA+ configurations.
- MW1, MW4, MW9, and MW12.
- Scenario correspondence and representation differences.

The content is already present. What remains is review, commit, and publication through the companion repository's normal workflow.

### P0.2. Optional branch cleanup

The textbook still has the previously merged branches:

- `fix-textbook-copy-edits`
- `fix-diagram-captions`

These are candidates for cleanup after confirming their current remote and merge status. This is housekeeping rather than an outstanding textbook deliverable.

---

## Priority 4 — Extract and continuously verify executable examples

**Effort: Medium — highest-priority remaining engineering work**

The [executable examples inventory](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/executable-examples-inventory-20261218.md#L40) refines the original [Priority 4 CI proposal](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md#L426).

These should be treated as **one coordinated initiative**, rather than two separate projects.

### P4.1. Extract `contracts-java`

**Status: Pending — required by the extraction plan**

Current location:

[examples/contracts-java/](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java)

Proposed destination:

`/Users/laufer/Work/teaching/cs335/contracts-java/`

Remaining work:

- [ ] Extract the project intact, preserving the shared implementations.
- [ ] Retain the Gradle wrapper, JDK 25 toolchain, and existing dependency versions.
- [ ] Include the palindrome, exception, FIFO, and account examples.
- [ ] Add appropriate licensing and standalone documentation.
- [ ] Add CI verifying all 16 tests.
- [ ] Run the contract demonstration and verify the expected step-4 versus step-5 defect detection.
- [ ] Publish the companion repository.
- [ ] Update Chapters 4 and 8 and the Software and Resources appendices.
- [ ] Remove the embedded project after the standalone companion is verified.

I still recommend **`contracts-java`** as the repository name, rather than splitting these examples further.

### P4.2. Extract the standalone Python monitors

**Status: Pending — recommended**

Proposed destination:

`/Users/laufer/Work/teaching/cs335/rv-monitors-py/`

The two implementations currently remain embedded in [Chapter 8](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md).

Remaining work:

- [ ] Extract `file_lifecycle.py`.
- [ ] Extract `deadlines.py`.
- [ ] Supply the JSON Lines fixtures.
- [ ] Test complete sessions, pending prefixes, and expected violations.
- [ ] Test all six deadline traces.
- [ ] Provide a Python 3.13 `uv` project with locked dependencies.
- [ ] Add CI, documentation, and licensing.
- [ ] Link the companion from the textbook while retaining the instructional listings.

Keep `microwave-java/rv` integrated with its Java trace producer. It is not part of this extraction.

### P4.3. Complete `boundedqueue-alloy`

**Status: Started, but implementation pending — recommended**

The existing [boundedqueue-alloy repository](/Users/laufer/Work/teaching/cs335/boundedqueue-alloy/) has progressed slightly since the inventory was written. It now has a Git repository and a license file.

However, its current status is:

```text
## No commits yet on main
?? LICENSE
?? README.md
?? queue.als
```

Its [queue.als](/Users/laufer/Work/teaching/cs335/boundedqueue-alloy/queue.als) remains the old static, capacity-five sequence sketch, rather than the dynamic, capacity-three FIFO model from Chapter 6.

Remaining work:

- [ ] Reconcile the existing sketch with the authoritative [Chapter 6 FIFO model](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L258).
- [ ] Adopt the structure and verification conventions of `buildsystem-alloy`.
- [ ] Include the four assertions and four positive witnesses.

| Assertions | Positive witnesses |
|---|---|
| `Capacity` | `showEmptyPoll` |
| `RejectedOfferKeepsContents` | `showOrderedPolls` |
| `EmptyPollReturnsNoItem` | `showDuplicate` |
| `TwoItemFIFO` | `showFullHistory` |

- [ ] Add headless verification, expected outcomes, and CI.
- [ ] Document the correspondence with the Java tests and executable contracts.
- [ ] Publish and link from Chapters 6 and 8 and the Resources appendix.

### P4.4. Update textbook integration and verification policy

The textbook currently has three workflows:

- [main.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/main.yml)
- [pdf.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/pdf.yml)
- [links.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/links.yml)

None currently exercises the embedded Java or Python examples.

I recommend the following division of responsibility after extraction:

| Responsibility | Owner |
|---|---|
| HTML, PDF, bibliography, pagination, captions | Textbook |
| External links and repository references | Textbook |
| Java compilation, tests, and contract demonstrations | `contracts-java` |
| Python monitors and fixtures | `rv-monitors-py` |
| Dynamic queue model and witnesses | `boundedqueue-alloy` |
| Dependency graph models and witnesses | `buildsystem-alloy` |
| Microwave implementation, proofs, and models | Existing microwave companions |
| Consistency between retained listings and authoritative sources | Lightweight textbook integration check |

I would **not** introduce a workflow that rebuilds every external companion on every textbook commit.

However, I would retain a lightweight mechanism for detecting source/listing drift where complete executable listings remain in the manuscript. Companion CI alone cannot detect a typo introduced exclusively into the book.

### P4.5. Small inline examples — no immediate extraction needed

The inventory recommends keeping the following inline:

| Example | Disposition |
|---|---|
| `ownership.als` and its variations | Keep inline |
| `Retry.tla` | Keep inline unless expanded into a lab |
| `FirstProof.lean` and `relay` | Keep inline |
| Java `add` illustration | Keep inline |

I agree. These should not be counted as missing companion repositories.

---

## Priority 5 — Establish shared build-system requirements

**Roadmap item B3 — Effort: Small**

This is an important prerequisite that is easy to overlook because it does not require a new repository.

The [buildsystem-alloy companion](/Users/laufer/Work/teaching/cs335/buildsystem-alloy/) already establishes the relational foundation. Before implementing Java or TLA+, agree on:

- Task identity and the task universe.
- The orientation of the prerequisite relation.
- Direct versus transitive prerequisites.
- Dependency admission.
- Self-dependency and indirect-cycle rejection.
- Duplicate dependency semantics.
- State preservation after rejected operations.
- The distinction between graph validity and execution correctness.
- Common scenarios, witnesses, and counterexamples.

I recommend assigning stable requirement identifiers, analogous to MW1–MW12, for those requirements that will be referenced across multiple companions.

This need not become a separate requirements repository.

---

## Priority 5B — E4b: `buildsystem-java`

**Status: Not started locally — Effort: Medium to large**

Proposed destination:

`/Users/laufer/Work/teaching/cs335/buildsystem-java/`

This is the next major implementation project described in the [overall roadmap](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md#L472).

### Implementation

- [ ] Model tasks and directed prerequisite relations.
- [ ] Support direct and transitive prerequisite queries.
- [ ] Implement dependency admission and cycle prevention.
- [ ] Define explicit outcomes for successful, duplicate, and rejected additions.
- [ ] Preserve graph state after rejection.
- [ ] Include deliberately insufficient repairs corresponding to the Alloy investigation.

### Verification

- [ ] Named tests derived from Alloy counterexamples and witnesses.
- [ ] Generated dependency-addition histories.
- [ ] Acyclicity properties.
- [ ] Rejection-preserves-state properties.
- [ ] Independently expressed reference model.
- [ ] Selected executable contracts.
- [ ] Automated verification and documentation.

The planned educational direction remains particularly valuable:

```text
Bounded queue:
    Implementation → Testing → Relational model → Contracts

Build system:
    Relational model → Counterexamples → Implementation → Testing
```

The implementation should remain a dependency manager, not grow into an actual build tool.

---

## Priority 6 — E4c: `buildsystem-tla`

**Status: Not started locally — Effort: Medium to large**

Proposed destination:

`/Users/laufer/Work/teaching/cs335/buildsystem-tla/`

The [planned scheduler investigation](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md#L558) should assume an initially valid, fixed dependency graph and model two workers.

### Safety

- [ ] Incomplete prerequisites prevent execution.
- [ ] No duplicate assignment of a task.
- [ ] Completed tasks do not restart.
- [ ] Waiting, running, and completed states remain consistent.

### Progress

- [ ] Ready tasks eventually start under appropriate assumptions.
- [ ] Running tasks eventually finish.
- [ ] The finite acyclic build eventually completes.

### Deliberate defects

- [ ] Nonatomic readiness check and task claim.
- [ ] Duplicate worker assignment.
- [ ] Ignored prerequisite.
- [ ] Missing scheduling or completion fairness.

The principal lesson is that **a valid dependency graph does not guarantee a correct concurrent execution**.

This project can proceed in parallel with `buildsystem-java` once the shared vocabulary and requirements are established.

---

## Priority 7 — Complete cross-method investigations

**Status: Partially complete — Effort: Medium**

The [roadmap's investigation plan](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md#L613) identifies five investigations.

Much of the intellectual content already exists in individual chapters. The outstanding task is to consolidate it into reusable, guided activities.

| Investigation | Existing evidence | Remaining work |
|---|---|---|
| The microwave repair that is not a repair | Java, Lean, TLA+, runtime verification | Consolidate the investigation and expected evidence |
| A queue that lies when it rejects an offer | Java, jqwik, Alloy, contracts | Package the step-4 versus step-5 experiment |
| A controller that never finishes heating | TLA+ fairness, timer modes, runtime monitoring | Connect progress assumptions with pending obligations |
| A dependency graph that becomes cyclic | Alloy models and counterexamples | Extend to Java after E4b |
| Two workers claim the same task | Awaiting scheduler model | Develop after E4c |

The first three are ready for additional instructional development now.

I would retain the proposed common structure:

1. Identify the requirement.
2. Predict the outcome.
3. Select an appropriate method.
4. Run the investigation.
5. Interpret the evidence.
6. Repair the defect or specification.
7. Explain what remains unestablished.

Dedicated laboratory handouts and corresponding assessment banks remain optional extensions.

---

## Priority 8 — Final student-facing reproducibility and publication audit

**Roadmap item A8 — Effort: Medium**

This is the final essential deliverable, preferably after the companion extractions and build-system integration.

The setup instructions have been substantially repaired, but the original definition of done was stronger: a student unfamiliar with the repositories must be able to reproduce the documented outcomes from a fresh checkout.

Remaining checks include:

- [ ] Follow the published instructions from fresh checkouts.
- [ ] Verify working directories, prerequisites, and commands.
- [ ] Verify documented test counts and demonstration outputs.
- [ ] Distinguish expected counterexamples and deliberately failing tests from infrastructure failures.
- [ ] Check macOS/Linux and Windows instructions.
- [ ] Verify Python 3.13 selection and dependency installation.
- [ ] Check Java, jqwik, and JUnit documentation consistency.
- [ ] Verify all companion references and reciprocal links.
- [ ] Verify retained listings against their executable sources.
- [ ] Complete HTML, PDF, bibliography, link, and publication checks.

One concrete consistency item remains worth reviewing: [Chapter 4](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L145) references jqwik 1.9.2 documentation, whereas [the Gradle project](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java/build.gradle.kts#L17) uses jqwik 1.10.2. This is not necessarily a functional problem, but it belongs in the planned audit.

---

# 3. Previously planned items that are now complete

The following should no longer be treated as outstanding simply because the December 18 roadmap still contains unchecked boxes.

| Item | Current evidence |
|---|---|
| Unify introductory Java examples | [Shared Java project](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java/) |
| Repair standalone Java setup instructions | [Software appendix](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md#L28) |
| Standardize Python 3.13 | [Software appendix](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md#L66) |
| Integrate the build-system Alloy companion | [Chapter 6](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L171) |
| Explain progressive repairs and non-vacuity | [Chapter 6 investigation](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L250) |
| Expand microwave testing comparison | [Chapter 4 case study](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L390) |
| Derive the 1,794 safe-state/event pairs | [Chapter 4 counting argument](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L396) |
| Connect exhaustive testing to induction | [Chapter 4 bridge to proof](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L406) |
| Introduce MW1, MW4, MW9, MW12 | Microwave investigations across the manuscript |
| Complete requirements-to-evidence matrix | [Chapter 9](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md#L76) |
| Add positive queue witnesses to synthesis | [§9.3.2](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md#L84) |
| Correct front matter and copy edits | Merged into `main` |
| Correct diagram captions | PR #45 merged; included in `v27sp.31` |

---

# 4. Explicitly deferred or dropped items

The [deferral decisions](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/overall-roadmap-20261218.md#L679) remain appropriate.

| Item | Disposition |
|---|---|
| `microwave-alloy` | Defer indefinitely |
| Separate `microwave-rv` | Drop; keep integrated |
| Lean countdown proof | Optional advanced exercise |
| Full Java–Lean refinement proof | Advanced/research extension |
| `buildsystem-lean` | Reassess after E4b and E4c |
| `buildsystem-rv` | Reassess after scheduler implementation |
| OpenJML | Drop |
| TamboUI migration | Drop |
| Additional verification frameworks | Avoid |
| Third major application domain | Avoid |
| Elaborate manuscript/code generation | Defer |
| Additional conceptual assessment banks | Desirable but nonessential |

None of these should block completion of the Spring 2027 edition.

---

# 5. Recommended updated roadmap

I would consolidate both December 18 documents into the following execution sequence.

| Order | Work package | Effort | Status |
|---:|---|:---:|---|
| 0 | Publish outstanding `microwave-tla` documentation | S | Ready |
| 1 | Extract and verify `contracts-java` | S–M | Ready |
| 2 | Extract and verify `rv-monitors-py` | S–M | Ready |
| 3 | Complete `boundedqueue-alloy` | S–M | Started |
| 4 | Update textbook links and establish listing consistency checks | S–M | Depends on 1–3 |
| 5 | Define shared build-system requirements | S | Ready |
| 6 | Implement `buildsystem-java` | M–L | Pending |
| 7 | Implement `buildsystem-tla` | M–L | Pending |
| 8 | Integrate the completed build-system family into the textbook | M | Depends on 6–7 |
| 9 | Consolidate cross-method investigations | M | Partially ready |
| 10 | Final reproducibility and publication audit | M | Final milestone |

## Suggested parallel tracks

```text
                 Current position: v27sp.31
                            │
          ┌─────────────────┴──────────────────┐
          ▼                                    ▼
    Example extraction                  Build-system family
          │                                    │
    contracts-java                      Shared requirements
    rv-monitors-py                             │
    boundedqueue-alloy                  ┌──────┴──────┐
          │                             ▼             ▼
    Companion CI                       Java          TLA+
    Textbook links                      │             │
          │                             └──────┬──────┘
          │                                    ▼
          └───────────────┬────────── Textbook integration
                          ▼
              Cross-method investigations
                          │
              Final reproducibility audit
                          │
               Spring 2027 edition ready
```

**My recommendation is to tackle example extraction next**, beginning with `contracts-java`. It is already a functioning, self-contained project, making it a low-risk opportunity to establish the conventions for the other extractions. The build-system work can then proceed independently.

This review was read-only, using zb's Git. No files, branches, or repositories were modified.