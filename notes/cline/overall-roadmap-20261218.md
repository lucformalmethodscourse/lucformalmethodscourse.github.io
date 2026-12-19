# Roadmap status — December 18, 2026

After reviewing the [December 17 examples roadmap](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/examples-roadmap-20261217.md), the [subsequent consolidation plan](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/consolidation-and-remaining-examples.md), the current manuscript, and the companion repositories, I think we are **substantially further along than the roadmap suggests**.

My overall assessment:

- **Original E0–E3 roadmap:** approximately 90–95% complete.
- **Expanded roadmap, including the second major example family:** approximately 75–80% complete.
- **Remaining work:** one focused consolidation pass, two substantial new companion repositories, and some targeted pedagogical improvements.

These are qualitative estimates of deliverable completion, not measurements of lines of code or remaining engineering hours.

The major architectural decisions are settled. I don't see a need for another extensive technology investigation or manuscript restructuring.

---

# 1. Where we stand

## 1.1. Implementation roadmap

| Phase | Deliverable | Status | Assessment |
|---|---|---|---|
| E0 | Java technology feasibility | ✅ Complete | Resolved through actual implementations |
| E1 | Microwave Java implementation | ✅ Complete | Exceeds original scope |
| E2 | Microwave runtime verification | ✅ Complete | Integrated into `microwave-java` |
| Additional | Microwave Lean formalization | ✅ Complete | Includes positive proof and refutation |
| Existing | Microwave TLA+ model | ✅ Complete | Six configurations; correspondence documentation could improve |
| E3a | Small Java account and queue examples | ✅ Complete | Integrated into textbook repository |
| E3b | Microwave testing investigation | 🟢 Substantially complete | Could exploit the implementation more fully |
| E3c | Formal representation alignment | 🟢 Substantially complete | Main connections established |
| E3d | Runtime verification modernization | ✅ Complete | Major migration accomplished |
| E3e | Editorial and supporting materials | 🟡 Mostly complete | Some concrete inconsistencies remain |
| E3f | End-to-end verification | 🟡 Mostly complete | Previous verification succeeded; automation and student workflow remain |
| E4a | Build-system Alloy model | 🟢 Implemented separately | Pending textbook integration and final confirmation |
| E4b | Build-system Java implementation | ⬜ Not started | Next major implementation |
| E4c | Build-system TLA+ scheduler | ⬜ Not started | Next major formal model |
| E5 | Advanced extensions | ⚪ Deferred | No immediate need |

## 1.2. Recent accomplishments

The current branch includes two particularly significant commits:

| Commit | Accomplishment |
|---|---|
| [5533a13](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/commit/5533a13) | Major textbook consolidation and integration of the running examples |
| [71ccbe09](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/commit/71ccbe09f8494b37b4560a60066847f2605d806e) | PDF typography improvements, resolving [#40](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/issues/40) |

The local textbook checkout is clean and synchronized with its recorded `origin/main`.

## 1.3. The example portfolio is taking shape

| Example | Testing | Lean | Alloy | TLA+ | Contracts | Monitoring |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Microwave | ✅ | ✅ | — | ✅ | ✅ | ✅ |
| Build system | ⬜ | — | 🟢 | ⬜ | ⬜ | — |
| Bounded FIFO queue | ✅ | — | ✅ | — | ✅ | — |
| Withdrawal account | ✅ | — | — | — | ✅ | — |
| Palindrome | ✅ | — | — | — | — | — |
| File lifecycle | — | — | — | — | — | ✅ |
| Response deadline | — | — | — | — | — | ✅ |

Here, a dash means **not needed**, rather than missing.

This is an important distinction. I would not aim to fill every cell of this matrix. The deliberate distribution of examples across methods is one of the strengths of the emerging book.

---

# 2. What we have accomplished particularly well

## 2.1. The microwave is now a genuine longitudinal case study

The combination of:

- [microwave-java](/Users/laufer/Work/teaching/cs335/microwave-java/README.md)
- [microwave-lean](/Users/laufer/Work/teaching/cs335/microwave-lean/README.md)
- [microwave-tla](/Users/laufer/Work/teaching/cs335/microwave-tla/README.md)

gives us something considerably more substantial than three related demonstrations.

We now have an investigation that spans:

- Requirements engineering.
- Functional decomposition.
- Immutable state.
- Example-based testing.
- Property-based testing and shrinking.
- Exhaustive finite-domain testing.
- Black-box acceptance testing.
- Mathematical abstraction.
- Inductive proof.
- Counterexample construction.
- Temporal model checking.
- Fairness.
- Executable contracts.
- Instrumentation.
- Offline runtime verification.
- Observation integrity.
- Physical versus commanded behavior.

That is an unusually rich collection of complementary evidence for such a small application.

**I would consider the microwave implementation family complete for the purposes of the upcoming course.**

Remaining microwave work should overwhelmingly be about teaching and integration.

## 2.2. The bounded queue is now an excellent secondary investigation

The new [contracts-java companion](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java/README.md) accomplished exactly what we wanted:

```text
Chapter 4                  Chapter 6                  Chapter 8

Java implementation       Alloy specification       Same Java implementation
Regression tests          Permitted histories       Executable contracts
Generated histories       Witness generation        Model-derived replay
         │                         │                         │
         └─────────────────────────┴─────────────────────────┘

                    Same rejection requirement
                    Same observable behavior
                    Different available evidence
```

The step-4 versus step-5 detection experiment remains one of my favorite examples in the book.

I would not expand this into another large application.

## 2.3. Chapter 8's architectural problem is resolved

We have eliminated the unnecessary Python application implementations without abandoning Python's strengths as an analysis language.

The current [Runtime Verification chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md) now has the desired separation:

| Investigation | Implementation | Verification |
|---|---|---|
| Withdrawal | Java | valid8j |
| Bounded queue | Java | valid8j |
| File lifecycle | Recorded observations | PyContract |
| Deadline | Recorded or constructed observations | Python |
| Microwave | Java | valid8j and PyContract |

The original motivation for E3 has been fulfilled.

## 2.4. E4a is already well underway

Your separate work on [buildsystem-alloy](/Users/laufer/Work/teaching/cs335/buildsystem-alloy/README.md) has produced an initial implementation at commit `c26e78a`.

The local checkout already contains:

- `unrestricted.als`
- `no_self_edges.als`
- `dependencies.als`
- A Makefile.
- Progressive repairs.
- Expected counterexamples.
- Positive witnesses.
- Explicit treatment of vacuity.
- A documented bridge to the future Java and TLA+ investigations.

This is precisely the direction I would have recommended.

I have not rerun its verification in this planning pass, and I would leave its development to your separate session.

---

# 3. What is actually left to do — in priority order

I would now distinguish three categories:

1. **Finish what we have already started.**
2. **Complete the second major example family.**
3. **Improve the instructional experience without expanding the scope unnecessarily.**

## Priority 1 — Finish E3 with a student-facing reproducibility audit

**Importance: Critical**  
**Effort: Small to medium**

This is the immediate next task I recommend for this repository.

The previous consolidation successfully migrated the examples, but some supporting instructions still describe the previous organization. I found at least one concrete inconsistency.

### 1A. Repair the standalone Java setup instructions

The current [Software appendix, line 30](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md#L30) instructs students to save three complete standalone classes:

- `PalindromeTest.java`
- `BoundedQueueTest.java`
- `QueueExceptionTest.java`

It then instructs them to confirm that all 12 tests pass.

However, the revised [Testing chapter, line 333](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L333) no longer supplies the complete `BoundedQueueTest.java` listing. It presents the property as an excerpt and directs students to the reusable companion implementation.

The complete queue test now lives in:

[BoundedQueueTest.java](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java/src/test/java/course/contracts/BoundedQueueTest.java)

That is an actual student-facing problem: someone following the appendix literally cannot reproduce the documented standalone project from the chapter.

**Recommended resolution:** establish two explicit workflows.

| Workflow | Contents | Execution |
|---|---|---|
| Standalone introductory examples | Palindrome and exception test | Standalone Gradle setup |
| Shared application examples | Account, bounded FIFO queue, tests, and contracts | Companion Gradle wrapper |

The standalone project should then expect eight tests, subject to executing the revised instructions and confirming the count.

Alternatively, we could incorporate the two remaining introductory tests into the existing Java companion and eliminate the need for a separately installed Gradle altogether. I increasingly favor that approach, as discussed below.

### 1B. Audit the rest of the executable instructions

Systematically review the commands, filenames, paths, and expected results in:

- [Chapter 4](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md)
- [Chapter 5](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md)
- [Chapter 6](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md)
- [Chapter 7](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md)
- [Chapter 8](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md)
- [Software appendix](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md)

Check especially:

- Full listings versus illustrative excerpts.
- Required working directories.
- Commands for macOS/Linux and Windows.
- Expected successful and intentionally unsuccessful executions.
- Java language and build-tool versions.
- Python environment selection.
- Whether instructions assume previously generated files.
- Whether students can distinguish diagnostic output from an actual verification result.

### 1C. Standardize Python if practical

We currently use:

| Artifact | Python |
|---|---|
| Standalone Chapter 8 lifecycle example | 3.12 |
| Standalone deadline example | 3.12 |
| Microwave runtime verification | 3.13 |

This is not technically broken. `uv` manages the environments independently.

Nevertheless, I would test moving the two remaining standalone examples to Python 3.13 and adopt a single version if successful.

### 1D. Review the Java testing dependency story

Chapter 4 still refers to older jqwik and JUnit documentation versions in some places, while the new companions have their own established dependency versions.

We should verify consistency where it matters, without mechanically upgrading every reference.

The goal is not to chase the newest dependency versions. It is to ensure that the book and the executable examples describe the same working environment.

### Definition of done

A student unfamiliar with the repositories can follow the manuscript from a fresh checkout and obtain the documented results without additional instructions from us.

---

## Priority 2 — Integrate `buildsystem-alloy` into the textbook

**Importance: Very high**  
**Effort: Small**  
**Dependency: Your separate E4a work**

The textbook currently contains the [dependency-graph investigation](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L171), but it has not yet been integrated with the newly created repository.

The existing text still tells students to save `dependencies.als` and edit the operation twice.

The companion now makes all three stages independently available.

I would preserve the opportunity for students to conduct the repairs themselves, while making the companion the authoritative executable reference.

### Proposed changes

| Location | Change |
|---|---|
| Chapter 3 | Reinforce the relationship between graph reachability and build prerequisites |
| Chapter 6 | Link to the three executable models |
| Chapter 6 | Explain the correspondence between manual repairs and companion files |
| Chapter 6 | Introduce expected counterexamples and positive witnesses |
| Chapter 9 | Add the dependency graph to the synthesis |
| Software appendix | Document the graphical and headless execution paths |
| Resources appendix | Add the companion repository |

### A particularly worthwhile addition

The new repository's discussion of vacuity deserves a place in the textbook:

> A dependency manager that never accepts any dependency preserves acyclicity.

This is the exact structural counterpart of:

> A microwave that never heats satisfies door safety.

We can now connect these examples:

| Example | Trivially safe behavior | Evidence of useful behavior |
|---|---|---|
| Microwave | Never command heat | Reachable closed-door heating |
| Dependency graph | Never add an edge | Sharing and indirect-dependency witnesses |
| Queue | Reject every offer | Accepted insertion and subsequent FIFO removal |

That is an excellent cross-method lesson about non-vacuity.

It requires very little additional exposition.

---

## Priority 3 — Strengthen the microwave's cross-chapter pedagogical integration

**Importance: Very high**  
**Effort: Small to medium**

The microwave repositories contain more pedagogical value than the manuscript currently extracts from them.

I would not rewrite the microwave sections. I would add several focused investigations.

### 3A. Expand the Chapter 4 case study modestly

The present [microwave testing section](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L390) establishes the main points but compresses a great deal of intellectual content into two paragraphs.

The earlier consolidation plan proposed a more developed comparison of testing strategies.

I would add three elements.

#### A testing-strategy comparison

| Strategy | Coverage or evidence | Important limitation |
|---|---|---|
| Manual execution | Selected scenarios | Limited repeatability and coverage |
| Regression tests | Named behaviors | Only anticipated scenarios |
| Exhaustive transition tests | All enumerated safe-state/event pairs | Depends on enumeration and oracle |
| Generated histories | Sampled sequences with shrinking | Not all histories |
| Black-box acceptance tests | Application boundary | Limited access to internal state |

#### The state-space calculation

Currently the chapter mentions the 1,794 pairs. It should also show where they come from.

\[
2 \times 2 \times 100 = 400
\]

Subtract the two structurally invalid running-with-zero-time states:

\[
400-2=398.
\]

Exclude the 99 structurally valid but unsafe door-open/heating combinations:

\[
398-99=299.
\]

Finally:

\[
299 \times 6=1794.
\]

This is an unusually good opportunity to connect elementary counting, representation invariants, safety invariants, and testing.

#### A bridge to proof

Pose the question explicitly:

> If we check all 1,794 safe-state/event pairs, what is left to prove?

Have students identify the initial condition, transition coverage, implementation boundary, and assumptions about the test oracle.

That prepares them exceptionally well for Chapter 5.

### 3B. Make the requirement identifiers more consistent

We now have MW1–MW12 in the [Java requirements document](/Users/laufer/Work/teaching/cs335/microwave-java/doc/requirements.md).

The manuscript currently makes comparatively little use of them.

I would introduce a **selected subset**, not reproduce all twelve requirements everywhere.

| ID | Requirement | Primary chapters |
|---|---|---|
| MW1 | Door safety | 1, 3, 4, 5, 7, 8, 9 |
| MW4 | Opening stops heat and preserves time | 4, 5, 7, 8 |
| MW9 | Rejection preserves state | 4, 8 |
| MW12 | Heating eventually stops under progress assumptions | 1, 7, 8, 9 |

This would give students stable reference points without burdening the manuscript with specification-management overhead.

### 3C. Complete the Chapter 9 evidence matrix

The current [Summary chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md) contains the cross-method narrative, including the partial repair and queue examples.

The more detailed requirement-by-method matrix from the consolidation plan remains outstanding.

I would add a compact version:

| Requirement | Testing | Lean | TLA+ | Runtime verification |
|---|---|---|---|---|
| Door safety | Concrete executions and finite transition coverage | Abstract inductive invariant | Configured model exploration | Checked states and recorded observations |
| Opening stops heating | Event-specific tests | Abstract transition | Modeled action | Operation postcondition and transition replay |
| Rejection preserves state | Response and state comparisons | Outside current abstraction | Representation-dependent | Old/new-state comparison |
| Eventual shutdown | Selected progress scenarios | Outside current proof | Temporal property with fairness | Fulfilled or pending obligations |
| Absence of physical heating | Requires physical observations | Outside current model | Outside current model | Independent measurements required |

This is very close to the intellectual heart of the book.

It deserves a visible synthesis artifact.

### 3D. Reciprocal microwave documentation

The Java companion already contains an extensive [correspondence document](/Users/laufer/Work/teaching/cs335/microwave-java/doc/correspondence.md).

The Lean companion introduces the three-repository arc.

The existing [TLA+ README](/Users/laufer/Work/teaching/cs335/microwave-tla/README.md) could make the reciprocal connections more explicit.

I would add a short reading guide and scenario correspondence there when working in that repository.

---

## Priority 4 — Automate verification of the textbook's executable examples

**Importance: Very high**  
**Effort: Medium**

This is probably the highest-yield outstanding engineering improvement.

The existing textbook workflows address publishing, PDF verification, and links:

- [main.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/main.yml)
- [pdf.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/pdf.yml)
- [links.yml](/Users/laufer/Work/writing/lucformalmethodscourse/.github/workflows/links.yml)

I did not find a workflow that exercises the new embedded Java project.

That means the book can currently build successfully while an executable example stops working.

### Proposed additional verification

Introduce a modest examples workflow.

| Check | Priority |
|---|---|
| Build and test `examples/contracts-java` | Essential |
| Run the account and queue demonstration | Essential |
| Confirm expected defect-detection points | Essential |
| Execute the standalone deadline example | High |
| Execute lifecycle monitor fixtures | High |
| Verify standalone Java setup if retained | High |
| Check relevant embedded Alloy examples | Desirable |
| Verify external companion repositories on every textbook commit | Defer |

I would distinguish between **repository-local verification** and **cross-repository integration verification**.

The textbook should continuously verify its own executable content. Companion repositories should remain independently buildable and independently verified.

We can add a periodic integration check later if cross-repository drift becomes problematic.

### Why I rank this so highly

The remaining reproducibility discrepancy in the Software appendix is exactly the kind of issue that automated example verification could help detect.

We have already invested significantly in executable content. Maintenance should now become cheaper, not more expensive, as the book evolves.

---

## Priority 5 — E4b: `buildsystem-java`

**Importance: High**  
**Effort: Medium to large**

This is the next major new implementation.

Once E4a is settled, I would build an intentionally small dependency manager corresponding to the Alloy model.

### Core domain

- A fixed or explicitly managed collection of tasks.
- Directed task-to-prerequisite dependencies.
- Direct prerequisites.
- Transitive prerequisites.
- Dependency addition.
- Cycle prevention.
- Explicit outcomes for unsuccessful requests.
- Immutable or safely encapsulated graph state.

The primary operation is conceptually:

\[
\operatorname{addDependency}(t,p)
\]

with the admission condition:

\[
t \notin p.*needs.
\]

The implementation must distinguish between:

- A self-dependency.
- A dependency that closes an indirect cycle.
- A valid new dependency.
- A dependency already present.

We need to decide deliberately how duplicate insertion is represented. In Alloy, relational union is idempotent; in Java, the API must also specify an observable outcome.

This is exactly the sort of design decision that gives the example formal-methods value.

### Testing

I would include:

- Named examples matching Alloy witnesses and counterexamples.
- Generated dependency-addition histories.
- Acyclicity properties.
- Rejection-preserves-state properties.
- Comparison with an independently expressed reference model.
- Deliberately insufficient repairs.
- Selected executable contracts where they clarify the specification.

### What I would explicitly exclude

- Filesystem operations.
- Actual compilation.
- Incremental build invalidation.
- Dependency version resolution.
- Shell execution.
- Distributed workers.
- A graphical interface.
- An elaborate terminal application.

The microwave already demonstrates application infrastructure. The new example should focus on relational state and graph reasoning.

### Educational payoff

This gives us the direction complementary to the bounded queue:

```text
Bounded queue:

    Implementation → Testing → Model → Contracts

Build system:

    Relational model → Counterexamples → Implementation → Testing
```

The book then demonstrates both implementation-first and model-first engineering workflows.

---

## Priority 6 — E4c: `buildsystem-tla`

**Importance: High**  
**Effort: Medium to large**

This is the second major missing companion.

I would initially assume a valid, fixed dependency graph and investigate the behavior of two workers executing its tasks.

The focus changes from:

> Which dependency graphs are valid?

to:

> Which executions of a valid graph are valid?

### Core state

- Tasks waiting to execute.
- Tasks currently assigned to workers.
- Completed tasks.
- Worker availability.
- Fixed prerequisite relation.

### Safety properties

1. A worker cannot start a task with incomplete prerequisites.
2. Two workers cannot be assigned the same task simultaneously.
3. A completed task cannot inadvertently restart.
4. The task-state categories remain consistent.

### Progress properties

1. Ready tasks eventually start under appropriate assumptions.
2. Running tasks eventually finish under appropriate assumptions.
3. A finite, acyclic build eventually completes under the required scheduling and completion assumptions.

### Deliberate defects

- Separate a readiness check from an atomic claim.
- Permit duplicate task assignment.
- Ignore an unfinished prerequisite.
- Remove progress assumptions and observe noncompletion.

The particularly valuable lesson is:

> A well-formed dependency graph is necessary but insufficient for correct concurrent scheduling.

That is precisely the distinction between relational and behavioral analysis that warrants a second major case study.

I would start designing this model after agreeing on the common task vocabulary and graph orientation. It need not wait for every aspect of the Java implementation to be complete.

---

## Priority 7 — Complete the cross-method investigations and exercises

**Importance: High**  
**Effort: Medium**

The earlier plan proposed four reusable investigations. The underlying artifacts are now sufficiently mature to develop most of them.

| Investigation | Artifact readiness | Remaining work |
|---|---|---|
| The microwave repair that is not a repair | ✅ Ready | Consolidate exercise and expected evidence |
| A queue that lies when it rejects an offer | ✅ Ready | Package as a guided investigation |
| A controller that never finishes heating | ✅ Ready | Connect timer modes, fairness, and pending obligations |
| A dependency graph that becomes cyclic | 🟢 Alloy ready | Extend when Java implementation exists |
| Two workers claim the same task | ⬜ Requires E4c | Develop following scheduler implementation |

I would use a consistent investigative structure:

1. Identify the requirement.
2. Predict the outcome.
3. Select an appropriate method.
4. Run the investigation.
5. Interpret the evidence.
6. Repair the defect or specification.
7. Explain what remains unestablished.

The first three could become excellent classroom activities immediately.

They could also support conceptual assessment questions without requiring students to memorize framework-specific syntax.

---

# 4. One additional architectural improvement worth considering

## Consolidate all introductory Java examples into one companion project

We have already created:

[examples/contracts-java](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java/README.md)

I would now seriously consider whether that should become the home of **all four small Java examples**:

- Palindrome.
- Queue exception.
- Bounded FIFO queue.
- Withdrawal account.

This is a refinement of the E3a decision rather than another major initiative.

| Criterion | Current split | Unified small examples |
|---|---|---|
| Java installations | One | One |
| Gradle installations | Standalone Gradle plus wrappers | Wrappers only |
| Dependency configurations | Multiple | One |
| Test execution | Multiple workflows | One primary workflow |
| CI verification | More complicated | Straightforward |
| Student copying of code | Required for standalone exercises | Optional |
| Consistency of Java versions | Manually maintained | Shared toolchain |

We could retain complete palindrome and exception listings in the text because they are pedagogically useful. Students could either type them themselves or run the existing project.

I would consider the neutral name `examples/java` if expanding beyond contracts, but would not rename anything merely for aesthetic reasons.

**This would be my preferred way of resolving the Priority 1 setup discrepancy**, provided you agree with the slight expansion of the embedded project's role.

---

# 5. What I would explicitly defer

I would resist starting any of the following before completing the priorities above.

| Proposed addition | Disposition | Reason |
|---|---|---|
| `microwave-alloy` | Defer indefinitely | Dependency graph and queue are more natural relational examples |
| `microwave-rv` extraction | Drop | Integrated repository works well |
| Lean countdown proof | Optional advanced exercise | Current abstraction is pedagogically purposeful |
| Full Java–Lean refinement proof | Research or advanced extension | Disproportionate effort for the current course |
| `buildsystem-lean` | Optional | Reassess after Java and TLA+ examples |
| `buildsystem-rv` | Optional | Wait until meaningful scheduler observations exist |
| OpenJML | Drop | No outstanding educational need |
| TamboUI migration | Drop | Current terminal application is sufficient |
| Additional verification frameworks | Avoid | Existing toolchain is already substantial |
| Another major application domain | Avoid | Two longitudinal examples are enough |
| More typography work | As needed | Issue #40 is resolved |
| Elaborate manuscript-code generation | Defer | Start with inexpensive automated verification |

In particular, I would not mistake the absence of a repository for every combination of example and formalism for an incomplete roadmap.

---

# 6. Recommended execution sequence

Given that you are working separately on `buildsystem-alloy`, we have an excellent opportunity for parallel work.

## Track A — This textbook repository

| Order | Task | Effort | Priority |
|---:|---|:---:|---|
| A1 | Repair student-facing setup inconsistencies | S | Critical |
| A2 | Consolidate introductory Java execution workflow | S–M | Very high |
| A3 | Integrate completed `buildsystem-alloy` | S | Very high |
| A4 | Strengthen Chapter 4 microwave investigation | S | Very high |
| A5 | Add selected requirement identifiers and Chapter 9 evidence matrix | S–M | Very high |
| A6 | Add automated executable-example verification | M | Very high |
| A7 | Consolidate cross-method exercises | M | High |
| A8 | Final end-to-end student workflow and publication audit | M | High |

## Track B — Companion repositories

| Order | Task | Effort | Priority |
|---:|---|:---:|---|
| B1 | Finish `buildsystem-alloy` | In progress | Very high |
| B2 | Improve reciprocal `microwave-tla` documentation | S | High |
| B3 | Design shared build-system requirements and vocabulary | S | High |
| B4 | Implement `buildsystem-java` | M–L | High |
| B5 | Implement `buildsystem-tla` | M–L | High |
| B6 | Integrate completed build-system family into the textbook | M | High |

The tracks can proceed largely independently.

```text
                CURRENT POSITION
                        │
          ┌─────────────┴─────────────┐
          ▼                           ▼

   Textbook consolidation      Build-system companions

   Fix setup instructions      Finish Alloy
   Unify small Java examples          │
   Strengthen synthesis               ▼
   Add example CI              Shared requirements
          │                           │
          │                    ┌──────┴──────┐
          │                    ▼             ▼
          │                  Java           TLA+
          │                    │             │
          │                    └──────┬──────┘
          │                           │
          └─────────────┬─────────────┘
                        ▼

             Cross-method investigations
             Student-facing verification
             Publication readiness
```

---

# 7. What would constitute completion?

I would define a clear stopping point for the 2027 edition.

## Essential completion criteria

- [x] Primary microwave implementation.
- [x] Microwave testing and executable contracts.
- [x] Microwave runtime monitoring.
- [x] Microwave Lean proof and refutation.
- [x] Microwave TLA+ safety and progress investigations.
- [x] Shared Java bounded queue and account examples.
- [x] Modernized runtime verification chapter.
- [x] Removal of `icontract`.
- [x] HTML and PDF publication infrastructure.
- [x] Mathematical title alignment and heading spacing.
- [ ] Fully consistent student setup instructions.
- [ ] Continuous verification of embedded executable examples.
- [ ] Complete build-system Alloy integration.
- [ ] Build-system Java dependency manager.
- [ ] Build-system TLA+ scheduler.
- [ ] Consolidated requirements-to-evidence synthesis.
- [ ] Final student-facing reproducibility audit.

## Desirable but nonessential completion criteria

- [ ] Reciprocal companion reading guides.
- [ ] Dedicated cross-method laboratory handouts.
- [ ] Additional conceptual assessment banks.
- [ ] Advanced repository extensions.

Once the essential checklist is complete, I would shift from development to course delivery, collecting feedback, and making evidence-driven revisions.

---

# 8. My recommendation

I would designate the immediate remaining textbook work as a short **E3g — Consolidation, reproducibility, and synthesis** phase.

Its scope would be:

1. Resolve the obsolete standalone queue instructions.
2. Decide whether to unify the remaining small Java examples.
3. Verify the actual student installation and execution workflow.
4. Integrate your new Alloy build-system companion.
5. Enrich the microwave testing investigation.
6. Complete the Chapter 9 evidence matrix.
7. Automate the embedded example checks.

Then proceed to E4b and E4c as separate companion-repository projects.

**The most important observation is that we are no longer primarily missing textbook content.** We are missing a small amount of integration, some reproducibility infrastructure, and the executable development of the second major case study.

The book already has a coherent intellectual identity. The remaining work should reinforce that identity rather than broaden the book indiscriminately.

This assessment was based on read-only inspection of the current working trees, previous verification results, and the planning documents. No files or repositories have been modified.