# E3 — Textbook consolidation and the remaining examples roadmap

Having revisited the [December 17 roadmap](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/examples-roadmap-20261217.md), the [pedagogical revision plan](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/pedagogical-revisions-20261217.md), the current manuscript, and both completed companion repositories, I think we are in an exceptionally good position.

**The highest-yield work now is to capitalize on what we have built, rather than immediately build more examples.**

In fact, `microwave-java` has turned out to be considerably more valuable than the original roadmap anticipated. It is effectively an executable companion to much of the textbook, not merely an example for the testing and runtime verification chapters.

I would expand E3 slightly to reflect that accomplishment, while keeping its scope disciplined.

---

# 1. Revised status of the examples roadmap

I'm using the final E-series definitions in the December 17 roadmap, rather than the earlier numbering in which E3 referred to the build-system examples.

| Phase | Deliverable | Status |
|---|---|---|
| E0 | Lightweight Java technology feasibility | ✅ Substantially resolved |
| E1 | Microwave Java implementation | ✅ Complete |
| E2 | Microwave runtime verification | ✅ Complete, integrated into E1 |
| Additional | Microwave Lean formalization | ✅ Complete |
| Existing | Microwave TLA+ model | ✅ Available; alignment review worthwhile |
| **E3** | **Textbook consolidation** | **Next major priority** |
| E4 | Additional companion examples | Reassess after E3 |
| E5 | Advanced extensions | Optional |

The three-repository microwave architecture is particularly coherent:

| Repository | Principal question |
|---|---|
| [microwave-java](/Users/laufer/Work/teaching/cs335/microwave-java/README.md) | What does the implementation actually do, and how can we investigate its executions? |
| [microwave-lean](/Users/laufer/Work/teaching/cs335/microwave-lean/README.md) | Why does the abstract safety invariant hold for every reachable state? |
| [microwave-tla](/Users/laufer/Work/teaching/cs335/microwave-tla/README.md) | What behaviors are possible, and what assumptions are necessary for progress? |

I would preserve this architecture.

In particular, I would **not** extract the Python runtime verification infrastructure into a separate `microwave-rv` repository. Having the application, trace producer, trace consumer, fixtures, and monitor tests under the same roof makes the experiment substantially easier to reproduce and maintain.

## 1.1. Decisions superseded by the implementation

The roadmap is now a historical design document in several respects. The implemented artifacts should be authoritative.

| Earlier proposal | Actual companion implementation |
|---|---|
| Java 21 minimum, 25 recommended | Java 25 |
| TamboUI | Lightweight JLine console |
| Investigate valid8j | valid8j 2.1.7 |
| Assertion-based experimental modes | Explicit `--contracts` option |
| Separate `microwave-rv` | Integrated Python `rv` project |
| Investigate logging infrastructure | SLF4J diagnostics and dedicated JSON Lines trace writer |
| Manual ticks initially | Manual and autonomous ticks |
| Correct and defective variants | `UNSAFE`, `PARTIALLY_SAFE`, `SAFE` |
| Selected safety checks | MW1–MW11 executable contracts |
| Progress monitoring | MW12 with explicit timer-progress assumptions |
| Generated testing | Example-based, exhaustive one-step, property-based, and acceptance testing |
| Abstract Lean safety proof | Safety proof, non-vacuity witness, and partial-repair refutation |

These are all improvements or useful resolutions of earlier uncertainties.

One especially important improvement is the handling of contract failures: the Java application records the **committed faulty transition before reporting the violation**, followed by an abnormal trace termination.

That gives us a particularly elegant experiment for Chapter 8.

---

# 2. E3 — Textbook consolidation

I would organize E3 into six reviewable increments.

| Increment | Work | Priority | Relative effort |
|---|---|---|---|
| E3a | Consolidate the small Java examples | Essential | Medium |
| E3b | Integrate the microwave into Chapter 4 | Essential | Medium |
| E3c | Align the formal representations in Chapters 3, 5, and 7 | Very high | Small–medium |
| E3d | Modernize Chapter 8 | Essential | Large |
| E3e | Revise the overview, synthesis, and supporting materials | Very high | Small–medium |
| E3f | Verify the complete student-facing workflow | Essential | Medium |

I would treat these as a single editorial initiative, rather than six independent projects.

The organizing principle remains:

> Use Java for the software under investigation, Python for lightweight analysis and monitoring, and mathematical models to investigate complementary properties of the same systems.

And even more importantly:

> Revisit the same requirements, defects, and observable scenarios across methods, without pretending that the representations are identical or that their evidence is interchangeable.

---

# 3. E3a — Consolidate the small Java examples

This is the one significant implementation prerequisite I see remaining.

The current [Testing chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md) uses Java, while the [Runtime Verification chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md) introduces new Python implementations of the withdrawal account and bounded queue.

We should remove that discontinuity.

## 3.1. Withdrawal account

Retain the existing example, including the dollars-of-monies narrative.

It is an excellent first introduction to executable contracts precisely because its domain is so simple.

| Concept | Example |
|---|---|
| Precondition | The amount is positive and does not exceed the balance. |
| Postcondition | The new balance equals the old balance minus the amount. |
| Invariant | The balance remains nonnegative. |
| Old-state observation | Capture the original balance. |
| Frame condition | Unrelated account information remains unchanged. |
| Caller error | Request an amount outside the declared contract. |
| Implementation defect | Subtract an incorrect amount. |

Use ordinary Java and the same small subset of valid8j demonstrated in the microwave.

There is no reason to reopen the OpenJML investigation or evaluate additional contract frameworks.

The important distinction is between a contract as a specification and a check as an executable investigation of that specification.

## 3.2. Bounded FIFO queue

This is arguably the most important outstanding small example.

At present, the queue is a private nested class inside `BoundedQueueTest` in Chapter 4. I would extract it into a reusable implementation and arrange for both the testing and runtime verification investigations to exercise it.

The desired progression is:

```text
Chapter 4 — Testing
    Java bounded FIFO queue
    Example-based tests
    Stateful property-based tests
    Deliberate mutation

              ↓

Chapter 6 — Alloy
    Abstract queue states
    Permitted histories
    Failure and rejection semantics
    Model-generated witness

              ↓

Chapter 8 — Runtime verification
    The same Java bounded FIFO queue
    Executable contracts
    Old-state snapshots
    Replay of the Alloy witness
```

### The central experiment

Retain the existing capacity-three witness:

| Step | Operation | Expected result | Expected contents |
|---:|---|---|---|
| 1 | `offer(7)` | `true` | `[7]` |
| 2 | `offer(9)` | `true` | `[7, 9]` |
| 3 | `offer(2)` | `true` | `[7, 9, 2]` |
| 4 | `offer(4)` | `false` | `[7, 9, 2]` |
| 5 | `poll()` | `7` | `[9, 2]` |
| 6 | `poll()` | `9` | `[2]` |
| 7 | `poll()` | `2` | `[]` |
| 8 | `poll()` | `null` | `[]` |

The faulty implementation replaces the oldest element when rejecting the fourth offer.

| Observation | Faulty behavior |
|---|---|
| Return value at step 4 | Correct |
| Queue size at step 4 | Correct |
| Capacity invariant | Satisfied |
| Queue contents at step 4 | Incorrect |
| Old-state postcondition | **Detects the defect at step 4** |
| Response-only test | **Detects the defect at step 5** |

This is a remarkably economical illustration of several important ideas:

- The difference between invariants and postconditions.
- The distinction between internal and externally observable state.
- Abstraction functions.
- Snapshot versus alias.
- Model-based testing.
- Detection latency.
- The relationship between available observations and attainable evidence.

And now we can demonstrate all of them using the **same implementation and the same defect**.

### An architectural recommendation

Keep the ordinary queue implementation independent of the contract-checking machinery. Introduce a thin checked boundary that delegates to it, captures appropriate snapshots, and checks the resulting operation.

That preserves the integrity of the Chapter 4 presentation while allowing Chapter 8 to add a new investigation without replacing the subject of the investigation.

I would also resist the temptation to turn this into a circular-buffer implementation exercise. The current `ArrayDeque`-based implementation keeps the relevant behavior visible. The existing array queue teaching repository serves a different instructional purpose.

## 3.3. Where should these examples live?

I see three reasonable choices.

| Approach | Advantages | Disadvantages |
|---|---|---|
| Self-contained textbook listings | Immediately accessible | Harder to keep executable and synchronized |
| Separate repositories for each example | Independent and focused | Repository proliferation |
| One compact Java companion repository | Shared build, tests, and contract infrastructure | Requires a small amount of organization |

**I favor the third option**, provisionally named `examples-java` or `contracts-java`.

Its minimum contents would be:

- Withdrawal account.
- Bounded FIFO queue.
- Checked variants or boundaries.
- Deliberately faulty variants.
- JUnit/jqwik investigations.
- Reproducible contract demonstrations.
- Replay of the Alloy queue witness.

The palindrome could eventually join it, but I would not make migrating the palindrome a prerequisite.

Nor would I add a UI, logging infrastructure, Python tooling, or a general-purpose contract framework to this repository.

It should be considerably smaller than `microwave-java`.

### E3a acceptance criteria

- Both examples run with the established Java toolchain.
- The correct implementations satisfy the selected contracts.
- The deliberate defects produce understandable diagnostics.
- Caller errors are distinguished from expected unsuccessful operations.
- The queue investigation reproduces the step-4 versus step-5 distinction.
- Chapter 4 and Chapter 8 use the same queue implementation.
- Automated tests verify both correct behavior and expected demonstrations of failure.

---

# 4. E3b — Make the microwave a first-class testing investigation

The current [Chapter 4](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md) already has a good conceptual progression from simple properties to stateful testing.

I would preserve that progression.

The microwave should become its culminating case study, not replace either the palindrome or the bounded queue.

## 4.1. Proposed progression

| Example | Principal instructional purpose |
|---|---|
| Palindrome | Properties, generators, shrinking, specification quality |
| Bounded FIFO queue | Stateful testing against a reference model |
| Microwave controller | Multiple complementary testing strategies for a realistic state machine |

A new section might be titled:

> **Case study: How thoroughly have we tested the microwave?**

I would begin with the actual application, rather than its source code.

## 4.2. Start with an investigation students can perform

Ask students to run the three modes of the microwave and investigate two scenarios.

| Scenario | `UNSAFE` | `PARTIALLY_SAFE` | `SAFE` |
|---|:---:|:---:|:---:|
| Start with an open door and positive remaining time | Unsafe | Rejected | Rejected |
| Open the door while heating | Unsafe | Unsafe | Heating stops |

This immediately establishes why the first repair is insufficient.

The excellent feature of this example is that students can discover the problem before encountering any testing framework, mathematical notation, or formal model.

Then we can ask:

- How could we automate these investigations?
- What other action sequences should we try?
- Is it sufficient to test `Start`?
- Can we test every relevant state?
- What would remain untested even then?

## 4.3. Introduce the functional core

Use the existing Java implementation to introduce the distinction between:

- Immutable state.
- Events.
- Transition results.
- Accepted and rejected requests.
- Pure transition logic.
- Stateful controller.
- Terminal and scheduling infrastructure.

The student does not need to understand JLine or the terminal implementation.

The teaching point is that **the architecture of the implementation affects how easily we can investigate it**.

## 4.4. Exploit the exhaustive one-step test

This deserves more prominence than it received in our original roadmap.

The actual Java example gives us the following state-space calculation:

| Domain | Count |
|---|---:|
| Raw combinations of door, heat, and timer | 400 |
| Structurally representable states | 398 |
| States satisfying door safety | 299 |
| Events | 6 |
| Safe-state/event pairs | **1,794** |

The companion exhaustively checks these 1,794 pairs.

This provides a beautiful bridge between testing and proof.

Students will naturally ask:

> If we have checked every safe state against every event, haven't we proved the invariant?

That is exactly the question I want them to ask.

We can distinguish:

- Exhaustive evaluation of a finite transition function.
- Preservation of an invariant.
- Satisfaction of the initial condition.
- Induction over reachable states.
- Correctness of the enumeration and test oracle.
- Correctness of the surrounding application.
- Safety versus progress.

There is no need to diminish the value of exhaustive testing to motivate theorem proving. Instead, we can explain precisely what additional assumptions and reasoning connect the two.

## 4.5. Compare complementary testing strategies

The implementation already supports a richer comparison than we originally envisioned.

| Strategy | Evidence |
|---|---|
| Interactive exploration | Selected observable executions |
| JUnit examples | Specific regression scenarios |
| Exhaustive transition testing | All enumerated safe-state/event pairs |
| jqwik history generation | Properties over generated executions |
| Deliberately failing properties | Shrunk counterexamples |
| Black-box acceptance testing | Behavior through the application boundary |
| Terminal acceptance testing | User-interface behavior in a real terminal environment |

I would feature the first five in the main narrative and mention the last two as complementary engineering evidence.

The distinguishing question is:

> What layer of the system did this particular test exercise?

That question will return repeatedly throughout the book.

---

# 5. E3c — Align the formal representations

This is the highest-yield work that has become available because of `microwave-lean`.

It should require relatively little new implementation.

## 5.1. Establish one shared correspondence

The existing [Java correspondence document](/Users/laufer/Work/teaching/cs335/microwave-java/doc/correspondence.md) gives us much of the foundation.

The textbook should explain the relationship among representations explicitly.

| Concept | Java | Lean | TLA+ |
|---|---|---|---|
| Door | Concrete domain value | Abstract Boolean | Model variable |
| Heat | Command state | Abstract Boolean | Model variable |
| Remaining time | 0–99 | Omitted | Bounded timer |
| Events | Explicit input values | Transition constructors | Actions |
| Rejected request | Explicit outcome | May project to no state change | May require a stuttering interpretation |
| Safety | Tests and contracts | Inductive invariant | Invariant checking |
| Progress | Timer-dependent behavior | Outside this proof | Temporal property and fairness |

The differences are not defects to be eliminated. They are pedagogically useful.

In particular, the Java implementation selects a closed-door initial state and extends the timer bound from the TLA+ model's 60 to 99 seconds. The book should explain those choices rather than imply literal equivalence.

## 5.2. Chapter 3 — Introduce abstraction concretely

In [Foundations](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/20-foundations.md), make the microwave's abstraction function explicit:

\[
\alpha(d,h,t)=(d,h).
\]

Two concrete states with different remaining times can correspond to the same abstract state.

An operation that changes the timer may therefore leave the abstract state unchanged.

This gives us a concrete introduction to:

- Abstraction functions.
- Information loss.
- State projection.
- Stuttering under abstraction.
- Property preservation.
- The limits of an abstraction.

The central question:

> Can we safely forget the timer when investigating door safety? Can we safely forget it when investigating eventual shutdown?

That is more compelling than introducing abstraction purely as terminology.

## 5.3. Chapter 5 — Incorporate the completed Lean companion

The existing [Interactive Theorem Proving chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md) already contains the timer-free microwave proof.

I would retain the readable inline development and link it to the independently buildable [Lean companion](/Users/laufer/Work/teaching/cs335/microwave-lean/README.md).

There are two particularly valuable additions.

### A. Non-vacuity

The companion includes a witness that closed-door heating is reachable.

This lets us ask:

> Would a controller that never heats satisfy the safety theorem?

Yes.

Then:

> What other evidence do we need to establish that the system is useful?

The witness gives a concrete answer without pretending that one reachable useful state establishes the complete functional requirements.

### B. Refutation of the partial repair

The [partial-safety formalization](/Users/laufer/Work/teaching/cs335/microwave-lean/Microwave/PartiallySafe.lean) gives us an especially valuable complement to the positive proof.

It demonstrates both failure of single-step preservation and reachability of an unsafe state.

Those are logically different claims.

A failure of preservation from some arbitrarily chosen safe state does not, by itself, establish that the implementation can reach an unsafe state from its initial condition.

The companion lets us teach that distinction constructively.

This is an unusually good opportunity to connect a failed proof obligation with a genuine counterexample.

## 5.4. Chapter 7 — Strengthen the TLA+ correspondence

In [Model Checking](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md), I would concentrate on three things:

1. Replaying the two microwave counterexamples in Java.
2. Explaining the difference between rejected inputs and disabled model actions.
3. Connecting timer progress assumptions with the two Java timer modes.

The last is especially valuable.

| Experiment | Interpretation |
|---|---|
| Manual mode, no ticks | The environment need not provide progress. |
| Manual mode, sufficient ticks | Countdown proceeds under an explicit environmental assumption. |
| Autonomous mode | A scheduler attempts to provide ticks. |
| TLA+ model without appropriate fairness | A behavior may indefinitely postpone progress. |
| TLA+ model with appropriate fairness | Progress follows under the modeled assumptions, if the other obligations hold. |

We must avoid claiming that the Java scheduler implements a mathematical fairness condition merely because it normally delivers ticks.

That distinction is the lesson.

## 5.5. One counterexample across the book

I would make this the principal cross-method microwave investigation:

```text
Add time
Start
Open door
```

| Method | What students discover |
|---|---|
| Manual execution | The partially repaired controller keeps heating. |
| Example-based testing | A regression test exposes the defect. |
| Property-based testing | A generated history can expose the defect. |
| Lean | The partial repair fails preservation and permits an unsafe reachable state. |
| TLA+ | The corresponding model admits a counterexample behavior. |
| Java contracts | A committed transition violates the safety requirement. |
| Offline monitoring | The recorded execution contains the violation. |

This may be the single highest-yield editorial change available to us.

The implementation infrastructure and formal artifacts already exist. We need to bring their relationship into the narrative.

---

# 6. E3d — Modernize Chapter 8

This remains the largest individual E3 task and the most substantial manuscript revision.

I would preserve the chapter's conceptual structure, much of its explanatory prose, its mathematical specifications, and its evidence-centered perspective.

I would replace the implementation machinery where necessary.

## 6.1. Proposed chapter organization

| Section | Investigation | Technology |
|---|---|---|
| 8.1 | Check a withdrawal as it happens | Java / valid8j |
| 8.1.1 | Break the implementation | Java |
| 8.1.2 | A full queue is not a caller error | Shared Java queue |
| 8.1.3 | Replay an Alloy witness | Shared Java queue |
| 8.2 | Replay a resource lifecycle | Python / PyContract |
| 8.3 | A deadline makes waiting observable | Python |
| 8.4 | Return to the microwave | Java → JSON Lines → Python |
| 8.5 | Engineer the observation path | Language-independent |
| 8.6 | Practice | Java and Python |
| Synthesis | Compare the resulting evidence | All methods |

The resulting chapter has two natural halves:

```text
           ONLINE                         OFFLINE

    Check an operation              Check an execution

           Java                           Python

       Preconditions                   Observations
       Postconditions                  Event histories
       Invariants                      Obligations
       Old-state values                Deadlines
       Frame conditions                Trace completeness

                 ╲                     ╱
                  ╲                   ╱

                  Microwave controller

                   One implementation
                 Two checking strategies
                   Different evidence
```

## 6.2. Retire the Python application implementations

Remove:

- The Python withdrawal implementation.
- The Python bounded queue implementation.
- Their `icontract` dependencies.
- Python-specific explanations of decorators and snapshots where they are no longer relevant.

Retain:

- The account specification.
- The deliberate arithmetic defect.
- The queue rejection defect.
- The Alloy witness.
- The model-based testing discussion.
- The distinction between response-only and state-aware checking.

This is a change in implementation and presentation, not a change in the formal content.

## 6.3. Simplify the lifecycle example

I still favor the option proposed in the December 17 roadmap: replace the file-reading application with small, inspectable trace fixtures.

The lifecycle example has an important instructional role independent of the microwave.

It introduces obligations without requiring students to understand a richer application.

Useful fixtures would include:

| Fixture | Intended lesson |
|---|---|
| Open, read, close | Fulfilled obligation |
| Read without open | Immediate violation |
| Open, close, close | Invalid operation sequence |
| Open followed by an observation prefix ending | Outstanding obligation |
| Open followed by confirmed complete termination | Unfulfilled obligation, under the stated lifecycle policy |
| Missing observation | Limits on available evidence |

Students should be able to modify the observations directly and predict the monitor's verdict.

There is no need to introduce another Java application merely to produce these events.

## 6.4. Retain the deadline example

The current deadline monitor adds something neither the account nor the queue nor a simple microwave invariant provides.

Retain it.

It gives us a concrete transition from:

\[
\text{Every request eventually receives a response}
\]

to:

\[
\text{Every request receives a response within }D.
\]

This motivates why bounded timing properties may admit finite evidence of violation, while an unrestricted eventuality may remain pending after a finite prefix.

It also gives us a natural reason to discuss clocks, timestamps, observation cutoffs, and missing events.

## 6.5. Replace the simulated microwave controller traces

This is where the completed `microwave-java` repository pays off most directly.

The current [microwave section](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L533) should be reworked around the real application-generated traces and integrated replay tooling.

Retain synthetic fixtures only where synthesis is intentional and pedagogically necessary, especially independent command-versus-measurement observations.

### Experiment A — Correct execution

Run the safe controller with contracts and tracing enabled.

Investigate:

- Initial observation.
- Accepted events.
- Rejected requests.
- Consecutive state observations.
- Normal termination.
- Monitor verdicts.

### Experiment B — A faulty execution with online detection

Run the partially safe controller with contracts and tracing enabled using the unsafe-opening scenario.

The existing [trace documentation](/Users/laufer/Work/teaching/cs335/microwave-java/doc/traces.md) establishes the key behavior:

1. The controller commits the faulty transition.
2. The trace records the offending event.
3. Contract checking reports a violation.
4. The application exits with code `3`.
5. The trace contains an `ABNORMAL` termination record.

Then replay that trace offline.

This is better than our original proposal to require two executions with different checking modes.

> We can investigate exactly the same faulty execution using two different checking mechanisms.

A second unchecked execution remains useful for examining what happens if the application continues beyond the violation.

### Experiment C — A rejected request

Attempt to start the safe microwave with its door open.

Investigate MW9: rejection preserves the state.

Compare this with:

- The withdrawal precondition.
- The rejected offer to a full queue.

The distinction becomes explicit:

| Request | Contractual interpretation |
|---|---|
| Withdraw an amount outside the specified account domain | Caller contract violation |
| Offer to a full queue | Valid request with an unsuccessful outcome |
| Start with the microwave door open | Valid request that must be handled safely |

This is an important software engineering lesson, not just an API detail.

### Experiment D — An outstanding progress obligation

Use the existing nonprogress scenarios.

A trace that ends while heating remains active does not necessarily demonstrate a violation of the unbounded eventual-shutdown requirement.

It may demonstrate an outstanding obligation.

We can now connect:

- MW12.
- Finite observations.
- Manual ticks.
- Scheduler assumptions.
- TLA+ fairness.
- Monitor verdicts.

### Experiment E — Command versus measurement

Retain the independent measurement fixtures supplied by the companion.

This gives us three different statements:

1. The model never commands heat with the door open.
2. The observed implementation never commands heat with the door open.
3. The physical appliance never heats with the door open.

These statements require different evidence.

A controller-level trace cannot establish the third.

I would make this the intellectual culmination of the chapter.

## 6.6. Treat observation integrity as a first-class concern

The companion's trace schema gives us an opportunity to teach engineering issues that are frequently overlooked in introductory runtime verification.

Students should distinguish:

- A valid trace containing a violation.
- A valid trace containing no observed violation.
- A trace with an outstanding obligation.
- An abnormally terminated execution.
- A truncated observation.
- A malformed or inconsistent trace.
- A trace with missing events.
- A command trace without independent physical measurements.

The exact verdict vocabulary should follow the implemented replay tooling. Any additional distinctions not yet supported should be identified as exercises or targeted improvements, not presented as existing functionality.

The key question:

> Before trusting the monitor, what evidence do we have that it received the observations it needed?

---

# 7. E3e — Editorial and supporting-material consolidation

This is a relatively inexpensive but important sweep through the remainder of the manuscript.

## 7.1. File-by-file plan

| Manuscript location | Proposed change |
|---|---|
| [Preface](/Users/laufer/Work/writing/lucformalmethodscourse/preface.md) | State the implementation-versus-analysis convention and introduce the running examples. |
| [Chapter 1 — Overview](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md) | Introduce the executable microwave and update the course schedule and obsolete tool references. |
| [Chapter 2 — Software Engineering](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/15-softwareengineering.md) | Connect requirements, architecture, verification boundaries, and acceptance testing to the actual controller. |
| [Chapter 3 — Foundations](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/20-foundations.md) | Make abstraction and state projection concrete. |
| [Chapter 4 — Testing](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md) | Shared queue and microwave testing case study. |
| [Chapter 5 — Theorem Proving](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md) | Lean companion, non-vacuity witness, and partial-repair refutation. |
| [Chapter 6 — Specification](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md) | Strengthen the queue witness correspondence and retain the dependency-graph investigation. |
| [Chapter 7 — Model Checking](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md) | Replay counterexamples, compare abstractions, and align fairness terminology. |
| [Chapter 8 — Runtime Verification](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md) | Main modernization described above. |
| [Chapter 9 — Summary](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md) | Consolidated cross-method evidence matrix. |
| [Software appendix](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md) | Actual toolchains, setup commands, companion entry points, and removal of `icontract`. |
| [Resources](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/85-resources.md) | Companion repository directory and relevant documentation. |
| [Syllabus](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/90-syllabus.md) | Check consistency of technologies, activities, and expectations. |

Most of these should be small, targeted changes. I would not use E3 as an excuse to rewrite the entire book.

## 7.2. Revisit the software baseline

We now have a concrete discrepancy to resolve.

| Technology | Current manuscript | Microwave companion |
|---|---|---|
| Java | 21 minimum, 25 recommended | 25 |
| Python | 3.12 for Chapter 8 scripts | 3.13 for the RV workflow |
| Contracts | `icontract` | valid8j |
| Java build | Standalone Gradle setup | Gradle wrapper |
| Python execution | Independent `uv` scripts | Locked `uv` project |
| Terminal | Not previously required | JLine |
| Lean | Chapter-level examples | Companion with pinned Lean toolchain |

My recommendation for the 2027 course would be:

- **Adopt Java 25 as the course baseline**, subject to confirming compatibility of the remaining teaching examples.
- Standardize on Python 3.13 for the revised analysis examples if the retained scripts and dependencies pass verification.
- Prefer Gradle wrappers for companion repositories.
- Continue to use `uv` for Python.
- Keep Lean toolchains pinned per project.
- Remove `icontract` once the replacement examples are operational.

The appendix should distinguish software students must install from dependencies automatically resolved by the project.

Students should not have to install valid8j, jqwik, JLine, or logging providers individually.

## 7.3. A compact requirements and evidence matrix

The companion already has a [requirements document](/Users/laufer/Work/teaching/cs335/microwave-java/doc/requirements.md). The book should reuse its identifiers instead of introducing a competing numbering scheme.

Chapter 9 could present a selected matrix rather than reproducing every implementation detail.

| Requirement | Tests | Lean | TLA+ | Contracts | Trace monitoring |
|---|---|---|---|---|---|
| MW1 — Door safety | Executable states and histories | Abstract invariant | Modeled invariant | Checked states | Observed states |
| MW4 — Opening stops heat | Transition tests | Abstract transition | Modeled action | Operation postcondition | Observed transition |
| MW9 — Rejection preserves state | Generated and selected requests | Representation-dependent | Representation-dependent | Old/new-state comparison | Consecutive observations |
| MW12 — Heating eventually stops | Selected progress scenarios | Outside current model | Temporal property with assumptions | Not an ordinary operation contract | Obligations over observed prefixes |
| Physical heating matches command | Requires additional observation | Outside model | Outside controller-only model | Outside controller boundary | Requires independent measurements |

I would use this as a synthesis exercise, not merely a reference table.

Ask students to justify each entry.

---

# 8. E3f — Reproducibility and verification

I would make verification an explicit deliverable of E3 rather than a final editorial afterthought.

One risk of a textbook with substantial executable content is that the manuscript and companion repositories gradually drift apart.

We should establish a lightweight process for detecting that drift.

## 8.1. Verification checklist

| Artifact | Verification |
|---|---|
| Java examples | Clean build and passing tests |
| Deliberate Java defects | Expected failures and diagnostics |
| Queue witness | Correct replay and detection points |
| Microwave Java | Tests, installed launcher, scenarios, acceptance tests |
| Microwave RV | Locked environment and monitor tests |
| Microwave Lean | Clean `lake build`; inspect proof assumptions |
| Microwave TLA+ | Expected safety and liveness outcomes across configurations |
| Alloy | Expected witnesses and counterexamples |
| Standalone Python monitors | Run with their declared dependencies |
| Textbook | Reference checks, HTML and PDF builds |
| Student instructions | Reproduce commands from a clean checkout |

An important practical detail is to treat intentionally failing demonstrations as expected outcomes, not as broken builds.

## 8.2. Keep the manuscript maintainable

I would adopt the following policy:

- Include complete listings for sufficiently small, independently understandable examples.
- Use focused excerpts for larger companion implementations.
- Link directly to the authoritative implementation.
- Retain mathematical explanations in the textbook.
- Avoid duplicating entire trace readers, monitor suites, terminal implementations, or build configurations.
- Verify published commands and representative outputs against a known companion revision.

I would not introduce elaborate automatic source-transclusion infrastructure during E3. A small verification mechanism can be considered later if duplication becomes a maintenance problem.

---

# 9. Other remaining high-priority/high-yield work

Beyond E3, I see four worthwhile categories of work. They are not equally urgent.

## 9.1. Very high priority — Complete the microwave correspondence

This is largely covered by E3c, but I would also review the existing `microwave-tla` repository from the perspective of the completed Java and Lean examples.

Specifically:

- Consistent terminology for unsafe, partially safe, and safe configurations.
- Reproducible TLC counterexamples.
- A clear distinction between safety and progress experiments.
- Documentation of the timer bound and initial-state differences.
- Mapping between Java scenario names and TLA+ behaviors.
- Explicit fairness assumptions.
- A short three-repository reading guide.

The Java companion already does much of the correspondence work. The remaining objective is to ensure that students can enter the investigation from any of the three repositories.

**High yield, relatively low cost.**

## 9.2. High priority — Establish the second major example family: dependency graphs

Once E3 is complete, this is where I would spend substantial new implementation effort.

The microwave is excellent for state machines, sequential behavior, control logic, safety, progress, and observation.

It is less natural for teaching:

- Rich relational structure.
- Transitive closure.
- Graph reachability.
- Dependency constraints.
- Scheduling.
- Parallel execution.
- Resource allocation.

The existing [dependency-graph case study](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L171) already gives us an excellent starting point.

I would revive the earlier dependency-graph roadmap, renumbered to avoid ambiguity.

### E4a — `buildsystem-alloy`

Start by extracting and verifying the existing textbook investigation.

Core concepts:

- Tasks and dependencies.
- Direct and indirect dependencies.
- Cycles.
- Transitive closure.
- Incremental dependency addition.
- Insufficient local repairs.
- Preservation of acyclicity.
- Nontrivial witnesses.

This is the highest-yield new formal-model repository because it supports material already present in the book.

### E4b — `buildsystem-java`

Introduce a small executable dependency manager.

It should initially answer questions such as:

- Can a dependency be added?
- Can a task be removed?
- Which tasks are prerequisites?
- Which tasks are ready?
- Does a rejected addition preserve the graph?
- Does the resulting graph remain acyclic?

Use the established Java conventions and testing infrastructure.

Do not attempt to implement Gradle, Maven, or a production build system.

### E4c — `buildsystem-tla`

Extend the investigation to a two-worker scheduler.

Now we can ask genuinely new questions:

- Can a task execute before its dependencies finish?
- Can two workers execute the same task?
- Can independent tasks proceed concurrently?
- Can a ready task starve?
- Under what assumptions does the build finish?
- What happens when a task fails?

This gives us a natural concurrency and liveness counterpart to the relational dependency model.

### Why this example family is worthwhile

| Dimension | Microwave | Build system |
|---|---|---|
| Principal abstraction | State machine | Directed graph |
| Structural complexity | Low | High |
| Relational reasoning | Limited | Central |
| Main safety concern | Unsafe actuator command | Invalid dependency or execution order |
| Main progress concern | Eventual shutdown | Eventual completion |
| Concurrency | Timer and controller interaction | Multiple workers |
| Natural formal emphasis | Lean and TLA+ | Alloy and TLA+ |
| Engineering domain | Embedded control | Software infrastructure |

These two families would complement one another exceptionally well.

I would prefer two deeply integrated example families over five superficially connected ones.

## 9.3. High yield — A small set of cross-method investigations

I would develop four reusable investigations suitable for exercises, laboratories, assessment, or classroom demonstrations.

| Investigation | Methods connected |
|---|---|
| The microwave repair that is not a repair | Testing, Lean, TLA+, contracts, monitoring |
| A queue that lies when it rejects an offer | Testing, Alloy, contracts |
| A controller that never finishes heating | TLA+, fairness, runtime monitoring |
| A build graph that becomes cyclic | Relations, Alloy, Java property testing |

Each investigation should follow a consistent pattern:

1. State the requirement.
2. Predict the behavior.
3. Run the experiment.
4. Inspect the evidence.
5. Explain the discrepancy.
6. Repair the implementation or specification.
7. State what remains unestablished.

This is much more valuable than adding another dozen isolated exercises involving tool syntax.

## 9.4. High yield — Distinguish teaching dependencies from demonstration infrastructure

The completed microwave example makes this especially important.

| Students should understand | Students need not master |
|---|---|
| Properties and generators | jqwik internals |
| Preconditions and postconditions | The complete valid8j predicate vocabulary |
| State transitions | Terminal event processing |
| Observable outcomes | JLine configuration |
| Instrumentation boundaries | Logging-provider configuration |
| Structured events | JSON serialization internals |
| Monitoring obligations | Every PyContract feature |
| Proof obligations | Lean build-system internals |

This distinction belongs in the preface and the Software appendix, and should influence laboratory instructions throughout the course.

It will help prevent the richness of `microwave-java` from becoming an incidental learning burden.

---

# 10. What I would defer

The earlier roadmap contains several attractive ideas that I would deliberately demote.

| Potential work | Recommendation | Reason |
|---|---|---|
| Separate `microwave-rv` repository | Drop | Already integrated successfully |
| OpenJML investigation | Drop | No longer addresses an unmet need |
| Alternative Java contract libraries | Drop | valid8j is in use |
| TamboUI migration | Drop | The existing terminal application meets the teaching objective |
| Full `microwave-alloy` repository | Defer | Queue and dependency graph are more natural Alloy examples |
| Lean microwave countdown proof | Defer | Timer-free abstraction is pedagogically useful |
| Formal Java-to-Lean refinement proof | Advanced extension | Significant effort relative to introductory-course payoff |
| `buildsystem-lean` | Optional | Determine whether it fills a genuine curricular gap |
| `buildsystem-rv` | Defer | Build the scheduler and identify its observation needs first |
| Multiple additional Java application examples | Defer | Consolidate the existing ones |
| Another formal verification framework | Avoid | The existing tool mix is already substantial |

I would be especially disciplined about `microwave-alloy`.

There is no requirement that every running example have a representation in every formalism. In fact, choosing the appropriate formalism for the question is itself one of the most important intended learning outcomes.

---

# 11. Recommended final example portfolio

I think the book is converging on a very attractive hierarchy.

| Example | Role | Principal methods |
|---|---|---|
| **Microwave controller** | Primary longitudinal case study | Testing, Lean, TLA+, contracts, monitoring |
| **Build dependency system** | Secondary longitudinal case study | Relations, Alloy, testing, concurrency, TLA+ |
| **Bounded FIFO queue** | Cross-method ADT investigation | Stateful testing, Alloy, contracts |
| Withdrawal account | Introductory operation specification | Design by contract |
| Palindrome | Introductory property specification | Property-based testing |
| File lifecycle | Introductory temporal obligation | Runtime monitoring |
| Request deadline | Timed requirement | Runtime monitoring |

This is sufficient.

Every example has a distinct instructional purpose. The smaller examples prepare students for the larger investigations without competing with them.

---

# 12. Recommended execution order

Here is how I would proceed from our current position.

| Order | Deliverable | Priority |
|---:|---|---|
| 1 | **E3a — Small Java account and queue examples** | Essential |
| 2 | **E3b — Microwave testing case study and shared queue** | Essential |
| 3 | E3c — Java/Lean/TLA+ correspondence | Very high |
| 4 | **E3d — Chapter 8 modernization** | Essential |
| 5 | E3e — Supporting chapters, synthesis, and software appendix | Very high |
| 6 | E3f — End-to-end verification | Essential |
| 7 | Microwave TLA+ companion alignment, if outstanding | High |
| 8 | E4a — Build-system Alloy companion | High |
| 9 | E4b — Build-system Java companion | High |
| 10 | E4c — Build-system TLA+ scheduler | High |
| 11 | Advanced extensions | Optional |

E3b and E3c can proceed independently of most of E3a, but I would settle the queue architecture before completing the Chapter 4 revision.

---

# 13. My recommendation

I would make three strategic decisions now.

### 1. Declare the microwave implementation family substantially complete

Not permanently frozen, but complete enough to serve as the authoritative foundation for the textbook.

The next improvements should be driven by actual instructional needs discovered during manuscript integration.

### 2. Make E3 about the entire evidence story, not merely removing `icontract`

Removing `icontract` is necessary housekeeping.

The actual accomplishment is allowing a student to investigate the same behavior from requirements through:

- Implementation.
- Testing.
- Mathematical abstraction.
- Inductive proof.
- Model checking.
- Executable contracts.
- Runtime observations.
- Engineering interpretation.

That is the promise of *From Requirements to Evidence*.

### 3. Make the small Java contracts companion the next implementation task

It is the missing prerequisite for the most important remaining manuscript revisions. It should be much smaller and more straightforward than `microwave-java`, and we now have an established architecture, toolchain, and working contract technology to draw upon.

**After that, I would shift our primary attention back to the manuscript until E3 is complete.**

The book already contains a great deal of good material. The completed companions give us the opportunity to make it feel like one coherent software engineering investigation rather than a succession of chapters introducing different formal methods.

That is where I think the largest remaining pedagogical return lies.

---

*This is a planning assessment based on read-only inspection of the manuscript, planning notes, and local companion repositories. I have not modified any files or rerun the companion builds.*