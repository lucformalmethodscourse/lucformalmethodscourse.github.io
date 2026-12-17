Absolutely. I would separate the **textbook revision initiative** from the **companion example development initiative** that you're undertaking independently.

The textbook should establish the intellectual framework, explain the techniques, and connect the investigations. The companion repositories should provide the complete executable artifacts, experiments, and supporting infrastructure.

That distinction will help us avoid turning *Formal Methods for Software Engineers* into a collection of programming tutorials.

Having reviewed the current manuscripts against our recent decisions, I propose the following revision plan.

# 1. Summary of proposed revisions

| Component | Scope | Principal revision |
|---|---|---|
| Preface | Small | Establish implementation and analysis language conventions |
| Chapter 1 — Overview | Small | Introduce the running examples and revised technology choices |
| Chapter 2 — Software Engineering Context | Moderate | Introduce the common requirements and evidence lifecycle |
| Chapter 3 — Foundations | Small | Strengthen connections to executable state transitions and dependency graphs |
| Chapter 4 — Testing | **Substantial** | Introduce the Java microwave controller, TUI, and property-based investigations |
| Chapter 5 — Interactive Theorem Proving | Small | Connect Java testing to Lean proofs and explain abstraction |
| Chapter 6 — Relational Modeling | Moderate | Expand dependency graphs and introduce a short microwave investigation |
| Chapter 7 — Model Checking | Moderate | Connect TLC counterexamples to actual Java executions and tests |
| Chapter 8 — Runtime Verification | **Substantial** | Replace `icontract` with valid8j; monitor Java execution traces with PyContract |
| Chapter 9 — Summary | Moderate | Synthesize evidence across the running examples |
| References | Small | Update relevant supporting literature |
| Appendix — Course Software | Moderate | Revise installation and execution instructions |
| Appendix — Additional Resources | Small | Add companion repository navigation and selected resources |
| Appendix — Sample Syllabus | Small | Align activities, technology references, and assignments |

The existing chapter structure is sound. I would **not introduce additional chapters or substantially reorder the book**.

The largest investments should be Chapters 4 and 8.

# 2. Book-wide editorial conventions

Before considering individual chapters, I would establish six conventions that govern all subsequent revisions.

## 2.1. Separate implementation languages from analysis languages

Adopt the following division of responsibilities consistently throughout the manuscript.

| Purpose | Technology |
|---|---|
| Software implementation | Java |
| Example-based testing | JUnit Jupiter / jqwik |
| Property-based testing | jqwik |
| Executable operation contracts | valid8j |
| Interactive demonstration | TamboUI |
| Instrumentation | SLF4J |
| Execution trace interchange | JSON Lines |
| Interactive theorem proving | Lean |
| Relational modeling | Alloy |
| Temporal model checking | TLA+ / TLC |
| Trace analysis and monitoring | Python / PyContract |
| Python analysis tooling | uv |

Consequences:

- No new Python implementations of application-domain classes.
- Remove the existing Python application implementations once their Java replacements are available.
- Retain executable, testable Python analysis tools.
- Retain Python representations of observations, monitor states, and synthetic test fixtures.
- Do not introduce OpenJML or another Java specification compiler.
- Remove `icontract` from the required technology stack once the transition is complete.

## 2.2. Distinguish teaching dependencies from demonstration dependencies

This is our shared design principle.

| Category | Examples | Treatment in the textbook |
|---|---|---|
| **Teaching dependencies** | jqwik, valid8j, Lean, Alloy, TLA+, PyContract | Explain the relevant concepts and syntax |
| **Demonstration dependencies** | TamboUI, SLF4J, JSON serialization | Explain their architectural purpose |
| **Infrastructure dependencies** | Gradle, uv, terminal backend, logging provider, CI | Provide reproducible instructions without unnecessary exposition |

I would adopt the following acceptance criterion for every exercise:

> Can a student complete the formal methods exercise without modifying the demonstration or infrastructure code?

If not, we should reconsider the exercise's design.

## 2.3. Establish a hierarchy of running examples

| Example | Role |
|---|---|
| **Microwave controller** | Primary, end-to-end running example |
| **Build system and dependency graph** | Secondary, complementary running example |
| **Bounded FIFO queue** | Compact example connecting testing, specification, and contracts |
| **Withdrawal account** | Minimal introduction to design by contract |
| **Palindrome** | Minimal introduction to property-based testing |
| **File lifecycle** | Minimal introduction to event monitoring |
| **Response deadline** | Minimal introduction to timed monitoring |

Not every example needs to appear in every chapter.

The microwave and build system provide continuity. The smaller examples isolate individual concepts.

## 2.4. Reuse actual implementations rather than translating them

This is especially important for the bounded queue and microwave.

Instead of:

```text
Java queue ──▶ Alloy queue ──▶ Python queue
```

we want:

```text
                  Java queue
                  ╱        ╲
                 ╱          ╲
         jqwik tests     valid8j contracts
                 ╲          ╱
                  ╲        ╱
                  Alloy model
```

The Alloy model describes the relevant abstract behavior. The testing and contract investigations examine the same Java implementation.

## 2.5. Preserve self-contained textbook explanations

The manuscript should remain useful independently of GitHub availability.

Each substantive companion investigation should include:

1. The requirement.
2. The relevant abstraction.
3. A small illustrative fragment or diagram.
4. A prediction question.
5. An explanation of the expected result.
6. A link to the complete experiment.
7. An interpretation of the evidence obtained.
8. A discussion of what remains unestablished.

We should avoid reproducing entire companion repositories in the manuscript.

## 2.6. Standardize the instructional progression

Whenever practical, use this recurring investigation pattern:

```text
Understand the requirement
           │
           ▼
Predict the behavior
           │
           ▼
Run the investigation
           │
           ▼
Examine a counterexample
           │
           ▼
Repair the artifact
           │
           ▼
Interpret the evidence
```

This should become part of the book's recognizable pedagogical identity.

---

# 3. Preface

**Source:** [chapters/index.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/index.md)

**Scope:** Small.

## 3.1. Introduce our language conventions

Add a short subsection, perhaps **How we use programming languages and tools**.

Proposed wording:

> We use Java as our primary implementation language so that we can test, specify, instrument, and revisit the same statically typed programs throughout the book. We use Python for lightweight analysis tools, including monitors that examine recorded executions. Lean, Alloy, and TLA+ provide complementary languages for reasoning about mathematical abstractions of these systems.
>
> You don't need to master every library used by the companion examples. The user interfaces, logging infrastructure, and build configurations are provided so that you can concentrate on expressing properties, investigating behavior, and interpreting evidence.

## 3.2. Introduce the companion examples

Briefly identify the three recurring examples:

- A microwave controller.
- A build system and its dependency graph.
- A bounded FIFO queue.

Explain that the repositories present different perspectives on common engineering requirements rather than unrelated programming assignments.

## 3.3. Retain existing material

Preserve:

- The opening motivation.
- The multilingual welcome.
- The existing microwave demonstration.
- The Ignatian engineering perspective.
- The undergraduate research invitation.
- The DOI, citation, and licensing information.

No substantial rewrite is necessary.

---

# 4. Chapter 1 — Overview

**Source:** [10-overview.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md)

**Scope:** Small.

## 4.1. Introduce the running examples explicitly

Add a short **Three systems we will revisit** subsection.

| System | Initial question | Deeper question |
|---|---|---|
| Microwave | Can it heat with the door open? | What evidence connects controller behavior to physical safety? |
| Build system | Can dependencies contain cycles? | Does a valid dependency graph guarantee correct execution? |
| Bounded queue | Does it behave like a FIFO queue? | How do we establish that an implementation conforms to its abstract specification? |

This establishes expectations early without requiring students to understand all the eventual techniques.

## 4.2. Introduce the evidence progression

A compact diagram could show:

```text
Requirements
     │
     ├── Executable implementation
     │       ├── Tests
     │       ├── Contracts
     │       └── Observations
     │
     └── Mathematical abstractions
             ├── Proofs
             ├── Relational analysis
             └── Model checking
```

The important lesson is that evidence can come from both implementation artifacts and mathematical abstractions.

## 4.3. Update existing technology references

The current manuscript explicitly mentions `icontract` in two places:

- The chapter roadmap around [line 150](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md#L150).
- The semester schedule around [line 169](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/10-overview.md#L169).

Replace those references with:

- Java executable contracts using valid8j.
- Event-stream monitoring using PyContract.
- Optional TeSSLa investigation, retained.

TamboUI and SLF4J should not appear as independent learning objectives.

---

# 5. Chapter 2 — Software Engineering Context

**Source:** [15-softwareengineering.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/15-softwareengineering.md)

**Scope:** Moderate.

This is the natural intellectual home for the shared microwave requirements.

## 5.1. Introduce a small common requirements catalog

I would establish the following candidate identifiers, finalized in coordination with your examples.

| ID | Requirement | Classification |
|---|---|---|
| MW1 | An open door implies the heating command is off. | State invariant |
| MW2 | Heating requires positive remaining time. | State invariant |
| MW3 | Opening the door stops heating. | Transition property |
| MW4 | Closing the door does not restart heating. | Transition property |
| MW5 | Cancel stops heating and clears the countdown. | Postcondition |
| MW6 | Remaining time stays within bounds. | State invariant |
| MW7 | A valid start request initiates heating. | Functional property |
| MW8 | Heating eventually stops under stated assumptions. | Liveness |
| MW9 | A heating state is reachable. | Non-vacuity |
| MW10 | Measured heating is off whenever the door is observed open. | Observational safety |

Add one further requirement for our newly agreed rejection semantics:

| ID | Requirement | Classification |
|---|---|---|
| MW11 | A rejected request leaves the controller state unchanged. | Frame/transition property |

We should also explain that rejection must be justified; preserving the state is not enough if a valid request was incorrectly rejected.

## 5.2. Introduce the distinction between application behavior and checking behavior

Explain that:

- The implementation is responsible for safe behavior.
- A contract checks whether that responsibility has been fulfilled.
- A test investigates selected behavior.
- A monitor investigates observed behavior.

A controller must never rely on runtime contract checking being enabled to enforce its safety guards.

## 5.3. Introduce functional core, imperative shell

A short architectural diagram would be sufficient.

```text
                 Environment
                      │
                      ▼
                Input adapter
                      │
                      ▼
                Domain action
                      │
                      ▼
              Transition function
                      │
                      ▼
               State + outcome
                 ╱         ╲
                ▼           ▼
             Display     Execution log
```

No TamboUI or logging tutorial.

The instructional objective is to demonstrate why isolating domain logic makes it easier to test, model, and reason about.

## 5.4. Introduce the complementary build-system question

Establish the distinction between:

- Correct project structure.
- Correct execution of that structure.

For example:

> A build system may have an acyclic dependency graph and still execute a task before its prerequisites have finished.

This plants the seed for the later distinction between relational modeling and temporal verification.

---

# 6. Chapter 3 — Foundations

**Source:** [20-foundations.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/20-foundations.md)

**Scope:** Small.

## 6.1. Strengthen the connection between functions and implementations

Introduce the mathematical representation of the deterministic microwave controller:

\[
\operatorname{step}: S \times A \rightarrow S \times R
\]

where:

- \(S\) is the controller state space.
- \(A\) is the set of attempted actions.
- \(R\) is the set of operation outcomes.

Distinguish it from a transition relation:

\[
T \subseteq S \times S
\]

This provides a natural bridge to the nondeterministic relational and temporal models encountered later.

## 6.2. Introduce state projections

Use the microwave to explain that different representations may deliberately preserve different information.

| Representation | Information retained |
|---|---|
| Java controller | Door, heating command, countdown |
| Lean abstraction | Door, heating |
| TUI | Selected human-readable state |
| Execution trace | Selected recorded observations |
| Physical measurement | Independently observed behavior |

This is an opportunity to introduce the intuition behind abstraction functions without requiring a full treatment of refinement.

## 6.3. Strengthen dependency graph continuity

Use consistent vocabulary for:

- Direct prerequisites.
- Transitive prerequisites.
- Reachability.
- Cycles.
- Reflexive versus nonreflexive closure.

Explicitly distinguish dependency direction from execution order.

```text
Dependency direction:

Compile ──▶ Generate ──▶ ReadSchema


Required execution order:

ReadSchema ──▶ Generate ──▶ Compile
```

No major new mathematical topics are needed.

---

# 7. Chapter 4 — Testing

**Source:** [30-testing.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md)

**Scope:** Substantial.

This is the first major revision.

I would retain the existing palindrome and bounded queue developments and follow them with a substantial microwave investigation.

## 7.1. Preserve the existing foundational examples

- Example-based testing.
- Boundary and exceptional cases.
- Palindrome properties.
- Generated inputs.
- Shrinking.
- Stateful property-based testing.
- Bounded queue reference model.

Retain JUnit Jupiter and jqwik assertions.

Do not introduce valid8j here merely because it also supports assertions. Save its introduction for Chapter 8, where its purpose is executable operation contracts.

## 7.2. Make the bounded queue reusable

The current Java bounded queue is a private nested class inside `BoundedQueueTest`, around [line 354](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L354).

Revise the presentation so that students understand the distinction between:

- The implementation under investigation.
- The independent reference model.
- The test harness.

Once the companion implementation is available, use the same queue class that will subsequently receive valid8j contracts in Chapter 8.

Retain a self-contained excerpt sufficient to understand the tests.

## 7.3. Add a major section: *Testing a state machine: the microwave controller*

Proposed subsections:

### A. Explore the controller

Introduce the minimal TamboUI control panel.

- Door status.
- Heating command.
- Remaining time.
- Last action.
- Acceptance or rejection.
- Contract-checking status, explained later.
- Manual `Tick`.

Provide a small illustration of the interface.

The student should be able to operate it without studying TamboUI.

### B. State the transition rules

| Action | Intended result |
|---|---|
| OpenDoor | Open the door and stop heating |
| CloseDoor | Close the door without restarting heating |
| IncTime | Increase remaining time when permitted |
| Start | Initiate heating when permitted |
| Cancel | Stop heating and clear remaining time |
| Tick | Decrement remaining time while heating |

Explain the explicit rejection result and unchanged-state requirement for ordinary unsuccessful requests.

### C. Test individual scenarios

Use the established scenario catalog.

| Scenario | Investigation |
|---|---|
| S1 | Normal countdown |
| S2 | Start with an open door |
| S3 | Open the door during heating |
| S4 | Close the door after interruption |
| S5 | Cancel during heating |
| S6 | Increase time at maximum capacity |

Connect these directly to the existing boundary-testing discussion.

### D. Test transition preservation

Introduce the property:

\[
\operatorname{Valid}(s)\land\operatorname{Safe}(s)
\implies
\operatorname{Safe}(\operatorname{next}(s,a)).
\]

Discuss the importance of generating states that satisfy the required assumptions.

This provides a direct precursor to the Lean preservation proof.

### E. Test sequences of actions

Generate action histories from a known initial state.

Explain why the test must check relevant invariants after every transition, rather than only after the final action.

A controller can temporarily violate a safety invariant and subsequently return to a safe state.

### F. Investigate deliberately faulty variants

| Variant | Intended discovery |
|---|---|
| Unsafe Start | Missing door guard |
| Unsafe opening | Missing interruption behavior |
| Always rejects Start | Safety without required functionality |
| Correct implementation | Expected properties hold for tested cases |

Coordinate these variants with the TLA+ investigation.

### G. Record the execution

Introduce the idea that the application can record its execution for later investigation.

Show a short table of recorded events and provide a forward reference to Chapter 8.

Do not teach SLF4J configuration or JSON serialization here.

## 7.4. Add a smaller dependency-graph property-testing example

Once the build-system example exists, introduce a particularly instructive property:

> A valid topological ordering need not be unique.

Students should test that:

- Every task appears exactly once.
- Every prerequisite precedes its dependent.

They should not require one arbitrarily selected ordering when several are valid.

This could begin as a worked exercise rather than another extensive standalone section.

## 7.5. Add an explicit transition to Chapter 5

End the microwave investigation with a question such as:

> We generated thousands of transitions from safe states without finding a violation. What would it take to establish that every permitted transition preserves safety?

That gives Chapter 5 a compelling reason to exist.

---

# 8. Chapter 5 — Interactive Theorem Proving

**Source:** [32-theoremproving.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md)

**Scope:** Small.

The existing Lean investigation is already well suited to our plan.

## 8.1. Make the testing-to-proof bridge explicit

Introduce a comparison table.

| Chapter 4 — Java/jqwik | Chapter 5 — Lean |
|---|---|
| Generate a valid, safe state | Assume the required state conditions |
| Generate an action | Consider a permitted transition |
| Execute the transition | Analyze the transition constructor |
| Check successor safety | Prove successor safety |
| Repeat for generated cases | Establish the general modeled result |

Emphasize that the Lean proof concerns the Lean model, not automatically the Java implementation.

## 8.2. Explain the abstraction boundary

Compare the Java countdown model with the two-Boolean Lean model.

| Java concept | Lean representation |
|---|---|
| Door position | Preserved |
| Heating command | Preserved |
| Countdown | Abstracted away |
| TUI | Abstracted away |
| Logging | Abstracted away |
| Request acceptance | Not necessarily represented |

Introduce questions such as:

- What does `IncTime` look like under the abstraction?
- What does a rejected Start request look like?
- How might the final countdown tick be represented?

## 8.3. Reinforce non-vacuity

Connect the existing Lean heating witness with the faulty Java controller that never heats.

A safety proof is not a proof that the appliance satisfies all its functional requirements.

## 8.4. Optional graduate extension

Introduce a guided refinement or richer-state exercise involving time, without expanding the core Lean investigation into a complete countdown implementation.

A dependency-graph proof can remain an optional later extension.

---

# 9. Chapter 6 — Relational Modeling

**Source:** [35-specification.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md)

**Scope:** Moderate.

## 9.1. Expand the dependency graph as the principal relational example

Build upon the existing investigation rather than replace it.

Include:

- A chain of dependencies.
- Shared prerequisites.
- A diamond-shaped graph.
- Self-dependencies.
- Longer dependency cycles.
- Rejected graph updates.
- Acyclicity preservation.
- Witnesses that legitimate graph updates remain possible.

Explain the difference between imposing acyclicity as a fact and checking whether an update preserves it.

## 9.2. Introduce a small microwave relational investigation

I would add a short subsection, not a complete second state-machine development.

Ask Alloy to distinguish:

- Representable states.
- Permitted states.
- Safe states.
- Successor states.
- Reachable states, where the model explicitly defines reachability.

Suggested investigation:

1. Find a state with heating enabled.
2. Find an unsafe state.
3. Find a permitted transition from a safe state to an unsafe state.
4. Repair the transition constraint.
5. Request a nontrivial heating witness.

This reinforces the same intellectual progression as the Java tests and Lean proof.

## 9.3. Optional architectural investigation

For COMP 435, introduce the component-wiring example.

```text
Door A ──▶ Controller A ──▶ Heater B
Door B ──▶ Controller B ──▶ Heater A
```

Ask how individually correct components can be connected incorrectly.

This is an excellent relational problem and anticipates the observation-boundary discussion in Chapter 8.

## 9.4. Strengthen the bounded queue connection

Retain the existing Alloy FIFO history investigation.

Make explicit that its witness will be:

- Replayed against the Java implementation.
- Compared with the Chapter 4 reference model.
- Checked using executable contracts in Chapter 8.

No Python queue implementation should be necessary.

---

# 10. Chapter 7 — Model Checking

**Source:** [40-modelchecking.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md)

**Scope:** Moderate.

The existing microwave investigation remains the centerpiece of this chapter. I would preserve its structure and configuration progression.

## 10.1. Relate the Java controller to the TLA+ specification

Add a small correspondence table.

| Java concept | TLA+ concept |
|---|---|
| Immutable controller state | Valuation of state variables |
| Domain action | Action predicate |
| Transition result | Successor state and implementation outcome |
| Initial controller state | `Init` |
| Permitted behavior | `Next` and the temporal specification |
| Door safety | `DoorSafety` |
| Manual timer event | `Tick` |

Explain the deliberate abstraction differences.

## 10.2. Explain rejected requests and stuttering

This deserves its own worked example.

A rejected Java Start request may leave the controller state unchanged.

In the TLA+ model, an unavailable Start action does not become a permitted Start transition merely because the Java request was rejected.

Under a suitable state abstraction, the rejection may correspond to a stuttering step.

However:

> An unchanged abstract state does not establish that the implementation returned the correct rejection result.

This is an important introduction to the difference between state correspondence and observable operation semantics.

## 10.3. Connect TLC counterexamples to the TUI and regression tests

Add a repeatable exercise:

1. Obtain a TLC counterexample.
2. Identify its sequence of domain actions.
3. Reproduce the sequence using the faulty Java controller.
4. Turn the sequence into a Java regression test.
5. Repair the defect.
6. Revisit the corresponding model.

Include both unsafe Start and unsafe opening.

## 10.4. Connect fairness to the manual timer

Explain why the microwave demonstration does not automatically generate timer events.

Ask students to:

- Start heating.
- Supply no further timer ticks.
- Observe the resulting state.
- Compare the finite observation with TLC's infinite stuttering counterexample.

Distinguish:

- Safety.
- Progress.
- Fairness assumptions.
- Timing guarantees.
- Finite evidence of an outstanding obligation.

## 10.5. Add a complementary build-system investigation

Once the companion model is available, introduce a fixed acyclic dependency graph and a small concurrent scheduler.

Core questions:

- Can a task start prematurely?
- Can two workers claim the same task?
- Can the worker limit be exceeded?
- Can ready tasks starve?
- Under what assumptions does the build complete?

This develops the distinction established in Chapter 2:

> Structural correctness does not imply behavioral correctness.

Depending on final chapter length, this could be a guided investigation or an extended practice section rather than a new major case study.

---

# 11. Chapter 8 — Runtime Verification

**Source:** [50-rtverification.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md)

**Scope:** Substantial.

This is the second major revision and the chapter most directly affected by our technology decisions.

I recommend retaining its existing overall progression.

| Existing section | Proposed revision |
|---|---|
| Introduction | Distinguish Java contracts from language-independent event monitoring |
| 8.1 Withdrawal | Replace Python/`icontract` with Java/valid8j |
| 8.1 Bounded queue | Reuse Chapter 4 Java implementation |
| 8.1 Model-derived replay | Replay Alloy witnesses against Java |
| 8.2 File lifecycle | Retain Python monitor; use recorded fixtures |
| 8.3 Response deadlines | Retain Python monitoring investigation |
| 8.4 Microwave | Consume actual Java-generated observations |
| 8.5 Observation path | Expand instrumentation and observation-boundary discussion |
| Practice | Revise exercises for the new implementation conventions |
| Synthesis | Compare the different kinds of evidence |

## 11.1. Revise the chapter introduction

Replace the existing `icontract` comparison with:

| Approach | Where the check runs | Evidence obtained |
|---|---|---|
| Executable operation contracts with valid8j | Inside the Java application | Whether checked invocations satisfy their contracts |
| Event-stream monitoring with PyContract | In a separate analysis tool | Whether observed histories satisfy the monitored properties |

Retain the important explanation that online versus offline is a deployment choice, not an intrinsic property of Java or Python.

## 11.2. Replace the withdrawal implementation

Current location: [lines 16–89](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L16).

Preserve:

- The account example.
- The existing mathematical specification.
- Preconditions.
- Postconditions.
- Class invariants.
- Partial correctness.
- The deliberate incorrect subtraction.
- The **dollars of monies** terminology!

Replace:

- Python class implementation.
- `icontract` decorators.
- `@snapshot`.
- `OLD`.
- Python execution instructions.

Introduce:

- Ordinary Java implementation.
- valid8j contract predicates, using the verified subset of its API.
- Explicit capture of the old balance.
- Explicit checking boundaries.
- Enabled and disabled contract-checking modes.
- Interpretation of contract diagnostics.

## 11.3. Add a short subsection: *What happens when contract checking is disabled?*

This is a new pedagogical contribution arising from our valid8j discussion.

Explain that:

- Functional safety guards must remain active.
- Expected user rejection is application behavior.
- External input validation must not depend on optional debugging assertions.
- Contract predicates should be free of functional side effects.
- Logging must remain available independently of optional checking.
- Students must know whether contract checks are active.

Use the checked and observation-only microwave configurations once their precise behavior is established.

## 11.4. Replace the Python bounded queue

Current location: [lines 91–188](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L91).

Reuse the Chapter 4 Java queue.

Preserve the existing central lesson:

> Offering an item to a full queue is a legitimate operation, not a violation of the caller's responsibilities.

Introduce explicit old-state snapshots.

Discuss:

- Aliases versus snapshots.
- Copying observable contents.
- The abstraction function from implementation state to FIFO sequence.
- Preservation of state after rejected operations.
- Frame conditions.

This is an excellent place to connect Java mutability with mathematical reasoning about pre-states.

## 11.5. Strengthen the Alloy-to-Java replay

Current location: [lines 189–215](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L189).

Replace Python-specific references with Java results.

Retain the capacity-three history involving `7`, `9`, `2`, and `4`.

Emphasize the difference in detection time:

| Investigation | First opportunity to detect the faulty replacement |
|---|---|
| Fourth operation's Boolean result | No mismatch |
| Queue capacity invariant | No mismatch |
| Contents-preservation postcondition | Step 4 |
| Response-only regression test | Step 5 |

The difference comes from the available observations, not from the programming language.

This should become one of the chapter's strongest worked examples.

## 11.6. Simplify the file lifecycle investigation

Current location: [lines 216–427](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L216).

Remove the application-like Python file reader and recording demonstration.

Retain:

- JSON Lines fixtures.
- Python trace reader.
- PyContract monitor.
- Resource acquisition and release.
- Outstanding obligations.
- Completed sessions versus incomplete prefixes.
- Explicit end-of-observation semantics.

Students can inspect and modify small, intentionally constructed fixtures.

The microwave investigation will subsequently demonstrate trace generation by an actual application.

This also creates an opportunity to shorten the chapter.

## 11.7. Retain the response-deadline investigation

Current location: [line 428 onward](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L428).

Only minor editorial changes are necessary.

Retain:

- Existing timed event monitor.
- Scaled timeline.
- Timely responses.
- Late responses.
- Pending obligations.
- Missed deadlines.
- Out-of-order observation considerations.

This is precisely the kind of executable Python analysis tool we want to keep.

## 11.8. Expand the microwave investigation substantially

Current location: [line 533 onward](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L533).

This should become the culmination of the implementation-to-observation narrative.

### A. Produce a trace

Revisit the Java microwave application introduced in Chapter 4.

Show how to record a named scenario using either:

- The interactive TUI.
- A deterministic, noninteractive scenario runner.

### B. Understand the observation schema

Candidate vocabulary, subject to your implementation:

| Field | Interpretation |
|---|---|
| `step` | Logical observation order |
| `action` | Attempted domain action |
| `outcome` | Initialization, acceptance, or rejection |
| `door_open` | Door state |
| `command_on` | Heating command |
| `remaining` | Remaining countdown |
| `measured_on` | Optional independent or simulated measurement |

Explain that an initial snapshot is followed by coherent post-state observations.

### C. Replay the execution

Use PyContract to check:

- Door-command safety.
- Countdown consistency.
- Rejection semantics, where sufficient observations are available.
- Pending heating obligations.

### D. Compare online and offline detection

Run the same deliberately faulty controller in two experimental modes.

| Mode | Expected investigation |
|---|---|
| Contracts enabled | Discover the defect during operation checking |
| Contracts disabled, tracing enabled | Discover the defect during trace replay |

Explain that a contract failure may interrupt execution before a proposed state is committed or recorded.

Do not represent an uncommitted transition as a completed operation.

### E. Retain the independent measurement investigation

This is already one of the strongest conceptual features of Chapter 8.

Preserve the distinction among:

- Controller state.
- Heating command.
- Physical heating.
- Observed physical heating.

Use explicitly identified simulated measurement fixtures.

Never manufacture an independent measurement by copying the controller's command.

A missing measurement means unavailable evidence, not a negative reading.

## 11.9. Add the TUI as an additional observer

Expand *Engineering the observation path* around [line 654](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L654).

Introduce the following illustration:

```text
                    Controller state
                      ╱          ╲
                     ╱            ╲
                    ▼              ▼
              Display adapter   Logging adapter
                    │              │
                    ▼              ▼
                  TUI          Execution trace
                    │              │
                    ▼              ▼
                  User           Monitor
```

Ask:

- Can the display conceal an unsafe internal state?
- Can a logger accidentally record what should have happened instead of what did happen?
- Can a monitor establish physical behavior from a command log?
- Can an event disappear because a contract failure interrupts the operation?

This gives the TUI genuine formal methods relevance without requiring students to learn its API.

## 11.10. Add trace integrity and completeness

Introduce a small example containing a missing sequence number.

Distinguish:

| Verdict | Meaning |
|---|---|
| Violation | An observed event establishes a violation |
| No observed violation | The available observations have not exposed a violation |
| Pending | An obligation remains unresolved |
| Incomplete | Required observations are missing |
| Invalid trace | The recorded data violates the observation protocol |

Explain when a definitive verdict is still possible despite incomplete evidence.

## 11.11. Revise practice exercises

Retain the existing exercises wherever possible, especially the withdrawal fee, lifecycle, deadline, and observation-boundary exercises.

Revise the model-derived replay exercise around [line 670](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L670) to refer to a fresh Java queue rather than a Java or Python queue.

Add exercises such as:

- Detecting incorrect rejection by a microwave controller.
- Comparing enabled and disabled contracts.
- Investigating a missing trace event.
- Distinguishing a faulty display from a faulty controller.
- Monitoring a build-system execution against its dependency graph.

---

# 12. Chapter 9 — Summary

**Source:** [70-summary.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md)

**Scope:** Moderate.

This chapter should deliver the payoff from our running-example strategy.

## 12.1. Update existing references

The comparison table around [line 31](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md#L31) currently identifies `icontract` and PyContract.

Replace with valid8j and PyContract.

The bounded queue discussion around [line 76](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/70-summary.md#L76) currently refers to the Python implementation.

Revise it to emphasize that testing and contract checking examine the same Java implementation.

## 12.2. Add the common evidence matrix

I regard this as one of the most important proposed additions to the entire book.

An illustrative version:

| Requirement | Testing | Lean | Alloy | TLC | Runtime verification |
|---|---|---|---|---|---|
| Door safety | Sample transitions | Prove modeled invariant | Check within scope | Check configured model | Check observations |
| Opening stops heating | Sample actions | Prove modeled preservation | Explore transitions | Check transitions | Check recorded outcomes |
| Countdown bounds | Generate cases | Abstracted away | Optional | Check finite model | Check observed values |
| Valid Start initiates heating | Test response | Partial abstraction | Request witnesses | Investigate reachability | Check observed calls |
| Eventual shutdown | Bounded scenarios | Abstracted away | Optional | Check under fairness | Track obligations |
| Heating is possible | Exhibit | Prove existence | Obtain witness | Find reachable state | Observe witness |
| Physical heating safety | Simulated cases | Not represented | Optional architecture | Not established | Requires relevant measurements |

The final matrix must reflect what the completed examples actually establish, not what we hope they will establish.

## 12.3. Add a cross-method counterexample investigation

Trace one defect through the entire engineering workflow.

For example:

```text
Missing interruption guard
             │
             ▼
       jqwik failure
             │
             ▼
    Mathematical requirement
             │
             ▼
     Modeled counterexample
             │
             ▼
     Java regression test
             │
             ▼
     Operation contract
             │
             ▼
     Recorded observation
             │
             ▼
       Monitor verdict
```

This need not imply that every tool necessarily discovers the defect independently. Students should identify which representations include enough information to expose it.

## 12.4. Contrast our two major running examples

| Microwave | Build system |
|---|---|
| Controller correctness | Dependency graph correctness |
| Physical appliance behavior | Scheduler behavior |
| Door safety | Prerequisite safety |
| Eventual shutdown | Eventual completion |
| Sensor and command observations | Task lifecycle observations |
| Missing timer progress | Scheduling starvation |

The concluding lesson:

> Correctness of one representation or component does not automatically establish correctness of the complete system.

This brings us back to the book's subtitle.

---

# 13. References and appendices

## 13.1. References

**Sources:** [75-references.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/75-references.md) and [references.bib](/Users/laufer/Work/writing/lucformalmethodscourse/references.bib)

Review the Chapter 8 reading selections.

- Retain the foundational runtime verification literature.
- Retain the Java runtime verification reading.
- Consider adding an authoritative design-by-contract reference if the existing bibliography does not already cover it adequately.
- Add scholarly works only when they serve a genuine instructional purpose.
- Keep ordinary library documentation links in the relevant chapters or software appendix.

I would not automatically turn every new demonstration dependency into a bibliography entry.

## 13.2. Appendix: Course Software

**Source:** [80-software.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md)

This requires a substantive update.

The current Module 4 row around [line 16](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md#L16) and setup instructions around [lines 96–101](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md#L96) explicitly require `icontract` and `withdrawal.py`.

Revise the setup matrix to distinguish:

| Module | Required student environment | Supplied dependencies |
|---|---|---|
| Testing | JDK 21+, preferably 25 | jqwik, JUnit Jupiter |
| Interactive theorem proving | Lean environment | Project dependencies |
| Relational modeling | Alloy | — |
| Temporal model checking | TLA+ tools | — |
| Runtime contracts | Existing Java environment | valid8j |
| Runtime monitoring | uv, supported Python environment | PyContract |
| Microwave demonstration | Existing Java environment and suitable terminal | TamboUI, SLF4J, supporting dependencies |

Add:

- How to launch the microwave demonstration.
- How to run noninteractive scenarios.
- How to verify that contract checking is enabled.
- How to produce a trace.
- How to replay a trace.
- A headless alternative for students who cannot use the interactive terminal.

Use exact commands only after the companion repositories have been tested.

## 13.3. Appendix: Additional Resources

**Source:** [85-resources.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/85-resources.md)

Introduce a **Companion example repositories** section.

The eventual organization could be:

| Example | Java | Lean | Alloy | TLA+ | Runtime verification |
|---|---|---|---|---|---|
| Microwave | Repository | Repository | Repository | Repository | Repository |
| Build system | Repository | Optional | Repository | Repository | Optional |
| Bounded queue | Java examples | — | Chapter investigation | — | Java contracts |

Only publish links to repositories that actually exist and have been verified.

Consider short supporting links for valid8j, TamboUI, SLF4J, and PyContract, without turning this appendix into a comprehensive library catalog.

## 13.4. Appendix: Sample Syllabus

**Source:** [90-syllabus.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/90-syllabus.md)

Review for consistency with:

- Revised technology choices.
- Companion investigations.
- Java versus Python expectations.
- Module activities.
- Graduate extensions.

I would not change the overall course schedule, assessment structure, or workload merely because we have changed the demonstration infrastructure.

Ideally, the richer companion examples replace existing exercises of comparable scope rather than adding more work.

---

# 14. New and revised illustrations

Given our recent diagram work, I would identify these explicitly as part of the editorial plan.

| Proposed illustration | Chapter | Priority |
|---|---:|---|
| Implementation and mathematical evidence paths | 1 | Medium |
| Functional core and imperative shell | 2 | High |
| Minimal microwave control panel | 4 | High |
| Java transition testing versus Lean preservation | 5 | High |
| Dependency direction versus execution order | 6 | High |
| Microwave component wiring | 6 | Optional |
| Java rejection versus abstract stuttering | 7 | High |
| Parallel build execution | 7 | Medium |
| Online contracts versus offline monitoring | 8 | High |
| Controller, TUI, logger, and observer projections | 8 | High |
| Cross-method evidence workflow | 9 | Medium |

I would continue using editable inline text artwork under the current publication conventions. Any future Svgbob enhancement remains independent of this initiative.

Where a table communicates the relationship more clearly than a diagram, use the table.

---

# 15. New and revised exercises

I would organize the exercises around recurring investigations rather than around library features.

| Investigation | Chapter | Level |
|---|---:|---|
| Identify the requirement missing from a safety-only specification | 2 | Core |
| Describe the abstraction of the countdown controller | 3 | Core |
| Generate actions that expose unsafe starting | 4 | Core |
| Discover a transient safety violation | 4 | Core |
| Test a nonunique topological ordering | 4 | Core |
| Relate generated preservation tests to universal proofs | 5 | Core |
| Extend the Lean model with a countdown | 5 | Graduate |
| Discover insufficient wiring constraints | 6 | Graduate |
| Investigate cycle-creating dependency updates | 6 | Core |
| Reproduce a TLC counterexample in Java | 7 | Core |
| Explain why manual ticks matter to liveness | 7 | Core |
| Investigate scheduler starvation | 7 | Graduate |
| Detect a faulty full-queue rejection immediately | 8 | Core |
| Compare checked and observation-only execution | 8 | Core |
| Diagnose a missing observation | 8 | Core |
| Distinguish display, command, and measurement faults | 8 | Core |
| Monitor a concurrent build execution | 8 | Graduate |
| Construct and defend an evidence matrix | 9 | Core |

The design principle remains that none of the core exercises requires students to learn how to build a terminal interface or configure a logging framework.

---

# 16. Coordination with your independent example development

Since you will be developing the examples outside this agent session, I would establish a lightweight **editorial interface** between the repositories and the textbook.

We do not need the implementation details immediately. We need agreement on the following items as the examples mature.

| Information | Why the textbook needs it |
|---|---|
| Repository names and URLs | Stable companion links |
| Requirement identifiers | Cross-chapter consistency |
| State vocabulary | Correspondence among representations |
| Actions and rejection semantics | Accurate worked examples |
| Named scenarios | Reproducible investigations |
| Faulty variants | Consistent counterexamples |
| Actual valid8j usage | Correct executable contract excerpts |
| Checking modes | Accurate online/offline comparisons |
| Trace schema | Correct Python replay examples |
| Terminal interface | Accurate operating instructions and illustration |
| Execution commands | Reproducible student instructions |
| Expected outputs | Verified predictions and interpretations |
| Tested tool versions | Accurate Software appendix |

In particular, I would avoid prematurely writing Java code excerpts, inventing Gradle task names, or promising specific library diagnostics.

The repositories will establish those facts; the textbook will explain their significance.

---

# 17. Suggested textbook revision roadmap

I propose a separate **ER — Example-driven revisions** initiative alongside your independent E-series development work.

## ER1 — Editorial foundations

**Can proceed independently of repository implementation.**

- Preface language conventions.
- Running-example hierarchy.
- Teaching versus demonstration dependencies.
- Shared requirements vocabulary.
- Functional core and imperative shell.
- Abstraction and observation concepts.
- Identification of existing cross-reference locations.

## ER2 — Java testing integration

**Depends on `microwave-java` and the reusable Java queue.**

- Chapter 4 microwave investigation.
- TUI presentation.
- Example-based and property-based scenarios.
- Faulty variants.
- Trace introduction.
- Revised queue presentation.

## ER3 — Formal model alignment

**Depends on the relevant completed formal models.**

- Java-to-Lean abstraction correspondence.
- Alloy microwave investigation.
- Expanded dependency graph.
- Java/TLA+ transition correspondence.
- Counterexample replay.
- Fairness and manual timing.
- Build-system scheduling investigation when available.

## ER4 — Runtime verification modernization

**Depends on the tested valid8j examples and `microwave-rv`.**

- Java withdrawal contracts.
- Java queue contracts.
- Removal of `icontract`.
- Simplified Python lifecycle fixtures.
- Java-generated microwave trace replay.
- Online/offline comparison.
- Observation integrity and completeness.
- Revised practice exercises.

## ER5 — Synthesis and supporting materials

- Chapter 9 evidence matrix.
- Cross-method investigations.
- Software appendix.
- Companion repository directory.
- References.
- Sample syllabus alignment.
- Remaining technology references.

## ER6 — Integrated validation

- Execute every runnable manuscript example.
- Compare excerpts against companion implementations.
- Verify all documented commands.
- Validate scenario names and expected results.
- Verify cross-repository links.
- Confirm that the same requirements have consistent meanings.
- Confirm that no unsupported claims about proofs or physical behavior have been introduced.
- Validate strict HTML and PDF publication.
- Check references, captions, pagination, and printed code layout.

Then resume **Phase G — Whole-book editorial review**.

---

# 18. What I would explicitly leave unchanged

To guard against unnecessary scope expansion:

- Existing chapter numbering and overall organization.
- The mathematical foundations of the book.
- The fundamental Lean proof development.
- The established TLA+ microwave investigation.
- The palindrome example.
- The existing timed response-deadline investigation.
- The distinction between commanded and measured heating.
- The existing licensing and academic attribution.
- The established publication infrastructure.
- The limited role of additional demonstration libraries.
- The humorous monetary terminology.

# Final assessment

I see **three principal intellectual improvements** resulting from these revisions:

1. **Implementation continuity.** Students test, instrument, and monitor the same software instead of encountering a new implementation whenever the verification technique changes.

2. **Evidence continuity.** A requirement introduced early in the book can be investigated through testing, proof, relational analysis, model checking, contracts, and runtime observations.

3. **Pedagogical economy.** Students encounter sophisticated engineering artifacts without having to master every library and infrastructure component that supports them.

The result should feel less like a survey of five formal methods and more like a continuous investigation into a single engineering question:

> **What evidence do we have that our software satisfies its requirements, and what have we yet to establish?**

That is precisely the book we have chosen to call *Formal Methods for Software Engineers: From Requirements to Evidence*.

This is a proposed manuscript revision plan only. No files or companion repositories have been modified.