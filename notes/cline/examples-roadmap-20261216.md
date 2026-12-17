I think this is an excellent next step. In fact, I would prioritize developing these companion examples over Phase G. They will give us a much stronger basis for evaluating the textbook's pedagogical coherence.

Having revisited the relevant chapters, I think we have an opportunity to do something particularly distinctive with this course: **teach the same system through several different formal perspectives, progressively increasing the sophistication of the questions we ask about it.**

My recommendation is to develop **two complementary running examples**, with different primary purposes, while retaining the bounded queue as a smaller instructional example.

# 1. Executive recommendation

| Example | Primary instructional purpose | Role |
|---|---|---|
| **Microwave controller** | State, behavior, safety, liveness, observation, and abstraction | Primary running example |
| **Build system and dependency graph** | Relations, structural constraints, scheduling, concurrency, and progress | Secondary running example |
| **Bounded FIFO queue** | Operation contracts, sequential correctness, and model-to-code correspondence | Compact foundational example |

The microwave and dependency graph are more complementary than they might initially appear.

In particular:

- **Alloy is a better fit for the microwave than you might think.**
- **TLA+ is an excellent fit for a dependency graph once we introduce execution and scheduling.**
- **We do not need another Java library to connect Java testing with Python runtime verification.**

I would resist the temptation to make all three examples equally comprehensive.

---

# 2. How naturally does each example fit each method?

My assessment:

| Technique | Microwave | Dependency graph / build system | Bounded queue |
|---|:---:|:---:|:---:|
| Requirements engineering | ★★★★★ | ★★★★★ | ★★★★★ |
| Discrete structures | ★★★★☆ | ★★★★★ | ★★★★☆ |
| Example-based testing | ★★★★★ | ★★★★★ | ★★★★★ |
| Stateless property-based testing | ★★★☆☆ | ★★★★★ | ★★★★☆ |
| Stateful property-based testing | ★★★★★ | ★★★★★ | ★★★★★ |
| Interactive theorem proving | ★★★★★ | ★★★★★ | ★★★★☆ |
| Relational modeling | ★★★☆☆ | ★★★★★ | ★★★★☆ |
| Temporal model checking | ★★★★★ | ★★★★★ | ★★★★☆ |
| Concurrent systems | ★★★★☆ | ★★★★★ | ★★★★★ |
| Design by contract | ★★★★★ | ★★★★★ | ★★★★★ |
| Event-stream monitoring | ★★★★★ | ★★★★★ | ★★★★☆ |
| Cyber-physical abstraction | ★★★★★ | ★☆☆☆☆ | ★★☆☆☆ |
| Software engineering relevance | ★★★★★ | ★★★★★ | ★★★★★ |

The stars indicate my assessment of instructional suitability, not a technical limitation of any tool.

The microwave's distinctive contribution is its connection to physical systems. The build system's distinctive contribution is its connection to software development itself.

Together, they span much of what we want COMP 335/435 students to encounter.

---

# 3. The microwave as the primary running example

We have already done much of the intellectual groundwork.

| Chapter | Existing microwave treatment | Opportunity |
|---|---|---|
| 1. Overview | Motivating scenario and evidence | Establish common requirements |
| 2. Software Engineering Context | Development lifecycle and evidence | Produce a small requirements document |
| 3. Foundations | Reachability, invariants, induction | Formalize the abstract state space |
| 4. Testing | Not yet a substantial example | **Add Java implementation and property testing** |
| 5. Interactive Theorem Proving | Working Lean model and safety proof | Extract into executable repository |
| 6. Relational Modeling | Mostly a cross-reference | **Introduce a short Alloy investigation** |
| 7. Model Checking | Extensive existing investigation | Retain existing TLA+ repository |
| 8. Runtime Verification | Working Python monitor and sample fixtures | **Consume actual Java execution logs** |
| 9. Summary | Cross-method synthesis | Demonstrate complete engineering workflow |

The main missing pieces are Java, Alloy, and the connection between Java and RV.

## 3.1. Proposed repository organization

I strongly support your separate-repository approach.

```text
lucformalmethodscourse/
│
├── microwave-java
│   ├── Java implementation
│   ├── Example-based tests
│   ├── Property-based tests
│   ├── Faulty implementations
│   └── Execution trace generation
│
├── microwave-lean
│   ├── Abstract state model
│   ├── Transition relation
│   ├── Safety preservation
│   ├── Reachability proof
│   └── Non-vacuity witnesses
│
├── microwave-alloy
│   ├── State constraints
│   ├── Transition constraints
│   ├── Instance generation
│   └── Counterexample analysis
│
├── microwave-tla                [existing]
│   ├── State-machine specification
│   ├── Unsafe configurations
│   ├── Safety repairs
│   └── Liveness and fairness
│
└── microwave-rv
    ├── Trace reader
    ├── PyContract monitors
    ├── Recorded example traces
    ├── Fault-injection fixtures
    └── Monitor tests
```

Each repository should be:

- Independently usable.
- Small enough to understand in one sitting.
- Runnable without cloning the other repositories.
- Equipped with a consistent README structure.
- Explicit about its abstraction and assumptions.
- Equipped with reproducible successful and deliberately failing examples.
- Linked to its corresponding textbook chapter.
- Linked to the other representations of the same system.

I would avoid Git submodules, shared build infrastructure across repositories, and generated cross-language source code.

The examples should share **concepts, requirements, and observable scenarios**, not implementation machinery.

---

# 4. Establish a common microwave specification

Before implementing any new repository, I would establish a small, stable requirements vocabulary.

This need not become another repository. The textbook can remain authoritative, with each example README summarizing the relevant portion.

## 4.1. Common state vocabulary

| Concept | Java | Lean | Alloy | TLA+ | RV |
|---|---|---|---|---|---|
| Door position | `doorOpen` | `doorOpen` | `door` | `door` | `door_open` |
| Heating command | `heating` | `heating` | `heating` | `radiation` | `command_on` |
| Remaining time | `remaining` | Abstracted away | Optional | Countdown variable | Optional |
| Measured heating | Not required by controller | Abstracted away | Optional | Abstracted away | `measured_on` |

I would preserve the existing TLA+ terminology rather than rename published models solely for consistency.

The important point is to document the correspondence.

## 4.2. Common actions

Build on the existing events in [Chapter 7](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md#L168).

| Action | Intended behavior |
|---|---|
| `OpenDoor` | Open the door and stop heating |
| `CloseDoor` | Close the door without restarting heating |
| `IncTime` | Increase remaining time while idle, subject to the bound |
| `Start` | Start heating if the door is closed and time is positive |
| `Cancel` | Stop heating and clear remaining time |
| `Tick` | Decrement the countdown while heating; stop at zero |

We should make one additional decision for the Java implementation: what happens when an attempted action is not enabled?

For example, should `Start` with an open door:

- Throw an exception?
- Return a rejection result?
- Have no observable effect?

My preference is an **explicit rejection result with unchanged state** for ordinary unsuccessful user requests.

That distinction will become valuable when comparing Java executions with the TLA+ model, in which an unavailable action does not constitute a permitted transition.

A rejected Java request can correspond to an unchanged abstract state, while retaining its identity as an attempted request in the execution log. The abstract state correspondence alone does not establish that the rejection result was correct.

## 4.3. Common requirement identifiers

I would introduce lightweight requirement identifiers across the repositories.

| ID | Requirement | Classification |
|---|---|---|
| MW1 | An open door implies heating is off. | Safety invariant |
| MW2 | Heating requires positive remaining time. | Safety invariant |
| MW3 | Opening the door stops heating. | Transition property |
| MW4 | Closing the door does not automatically start heating. | Transition property |
| MW5 | Cancel stops heating and clears remaining time. | Postcondition |
| MW6 | Remaining time stays within the configured bounds. | State invariant |
| MW7 | A valid start request initiates heating. | Functional correctness |
| MW8 | Once heating starts, it eventually stops under the stated assumptions. | Liveness |
| MW9 | A closed-door heating state is reachable. | Non-vacuity witness |
| MW10 | Measured heating must be off whenever the door is observed open. | Observational safety |

These are proposed identifiers, not a requirement to formalize all ten properties in every repository.

For instance, the current Lean model deliberately omits time. It can establish MW1 and MW9 without saying anything about MW2, MW6, or MW8.

That is a feature, not a deficiency.

## 4.4. A common evidence matrix

Each repository could document the subset it addresses.

| Requirement | Java tests | Lean | Alloy | TLC | RV |
|---|---|---|---|---|---|
| MW1 — Door safety | Sample | Prove | Check | Check | Observe command |
| MW2 — Positive time | Sample | — | Optional | Check | Observe |
| MW3 — Opening stops heat | Sample | Prove | Check | Check | Observe |
| MW4 — No automatic restart | Sample | Prove | Check | Check | Observe |
| MW5 — Cancel | Sample | Partial | Optional | Check | Observe |
| MW6 — Time bounds | Sample | — | Optional | Check | Observe |
| MW7 — Valid start | Sample | Partial | Check | Check | Observe |
| MW8 — Eventual shutdown | Bounded scenarios | — | Optional | Check with assumptions | Pending or fulfilled; violation requires additional conditions |
| MW9 — Heating possible | Exhibit | Exhibit | Exhibit | Exhibit | Witness |
| MW10 — Physical heating | Simulate | — | — | — | Independent observations required |

This could become one of the most useful synthesis artifacts in the entire course.

Students would see immediately why we use several different methods.

---

# 5. `microwave-java` — Where I would start

**This is the highest-priority new repository.**

It gives the remaining repositories something concrete to reason about, compare against, and observe.

## 5.1. Architectural recommendation

Use a functional core with an imperative shell.

```text
                  User or environment
                           │
                           ▼
                         Action
                           │
                           ▼
        Current state ──▶ Transition function
                           │
                           ▼
                   Result + next state
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
      Update controller            Record trace
```

Make the state immutable and the transition function deterministic.

The Java representation could use familiar modern Java constructs:

- A record for the state.
- An enum for actions.
- A record for a transition result.
- A pure transition function.
- A thin stateful controller wrapper.
- A separate trace-writing adapter.

This fits our existing Java 21 minimum, Java 25 recommendation, Gradle Kotlin DSL, jqwik, and JUnit approach.

No GUI, real timer thread, physical simulation, or networking is needed initially.

The timer is simply another source of events.

## 5.2. Progressive teaching sequence

### Stage 1 — Conventional testing

Begin with a successful purchase-like interaction with the appliance:

```text
                     Door       Heat       Time

Initial              Closed     Off          0
IncTime              Closed     Off          1
Start                Closed     On           1
Tick                 Closed     Off          0
```

Introduce individual jqwik `@Example` tests and table-driven cases.

### Stage 2 — Boundary and error behavior

Test:

- Starting with no remaining time.
- Starting with an open door.
- Opening the door while heating.
- Closing the door after an interruption.
- Cancelling while idle.
- Adding time at maximum capacity.
- Repeated requests.

This is a natural continuation of the ZOMBIES testing discussion.

### Stage 3 — Stateless property-based testing

Generate valid states and actions independently.

Ask:

> If a transition starts from a safe state, does it end in a safe state?

Mathematically:

\[
\forall s,a.\quad
\operatorname{Safe}(s)
\implies
\operatorname{Safe}(\operatorname{next}(s,a)).
\]

For the full implementation, we should clarify which additional state-validity assumptions the generator and transition function require.

This is a beautiful precursor to the existing Lean theorem `stepPreservesSafety`.

### Stage 4 — Stateful property-based testing

Generate sequences of actions from an initial state.

```text
Initial
   │
   ├── IncTime
   ├── Start
   ├── OpenDoor
   ├── CloseDoor
   ├── Start
   ├── Cancel
   └── ...
```

Check the invariant after every transition, not just at the end.

This motivates the distinction between a transition-preservation property and an invariant over reachable states.

### Stage 5 — Deliberate mutations

I would provide exactly the same major defects as those investigated in the TLA+ repository.

| Variant | Deliberate defect |
|---|---|
| Unsafe start | Omits the closed-door guard |
| Partially safe | Guards Start but fails to stop heating when the door opens |
| Safe | Repairs both defects |
| Nonprogressing | Permits a heating execution without timer progress under an environment that supplies no ticks |

The last case is particularly instructive because it is not necessarily a Java implementation defect. It may expose an environmental assumption.

### Stage 6 — Trace generation

Run the same scenarios against each candidate implementation and save the observations for the RV repository.

This creates an unusually strong connection between Chapters 4, 7, and 8.

---

# 6. `microwave-lean` — Make the testing-to-proof bridge explicit

The existing [Lean development](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md#L150) is an excellent starting point.

I would resist immediately extending Lean to the complete countdown model.

The existing two-Boolean abstraction is pedagogically elegant.

```text
              Door open?      Heating?

                  false         false
                  false         true
                  true          false
                  true          true    ← unsafe
```

Students have already tested preservation in Java.

They now encounter essentially the same question in Lean.

```text
JAVA / JQWIK                         LEAN

Generate a safe state                Assume a safe state

Generate an action                   Consider a permitted step

Execute the transition               Analyze the step constructor

Check successor safety               Prove successor safety

Repeat for many examples             Establish the general result
```

The repository should build progressively through:

1. The definition of `State`.
2. The definition of `Safe`.
3. The transition relation.
4. A safety proof for one transition.
5. A preservation theorem for all transitions.
6. Reachability by induction.
7. A witness that heating can occur.
8. An explicit discussion of the abstraction boundary.

## A particularly valuable additional exercise

> The Java controller has a countdown, but the Lean state does not. How can an `IncTime` transition in Java be represented in the Lean model?

One answer is an unchanged abstract state, corresponding to `stay`.

A final `Tick` that stops heating also requires a corresponding permitted abstract transition. The present Lean `cancel` constructor can have the same abstract state effect, although that does not make a timer expiration semantically identical to a cancellation.

That distinction introduces refinement and action abstraction naturally, without requiring a full formal refinement proof.

For COMP 435, an optional extension could introduce the countdown and prove that the richer model preserves the two-Boolean door-safety abstraction.

---

# 7. `microwave-alloy` — Is it worth doing?

**Yes, but I would keep it small and deliberately different from the TLA+ investigation.**

Alloy 6 supports mutable relations, temporal logic, and analysis of transition systems, so a temporal microwave model is entirely legitimate. ([alloytools.org](https://alloytools.org/alloy6.html))

The question is whether it teaches something sufficiently different.

Simply translating the existing TLA+ model into Alloy would provide diminishing returns in a 15-week course.

I see two much more interesting options.

## Option A — Discover the missing constraints

Start with the set of possible microwave states.

```text
                REPRESENTABLE STATES

                 Heat off      Heat on

Door closed         A             B

Door open           C             D
                                  ↑
                                Unsafe
```

Ask Alloy to find:

1. Any microwave state.
2. A state with heating on.
3. An open-door state with heating on.
4. A valid transition from a safe state to an unsafe state.
5. A closed-door heating state after the repair.

This gives students a concrete distinction among:

- Representable states.
- Permitted states.
- Reachable states.
- Safe states.

It also reinforces the need to distinguish an imposed constraint from a property we expect the transition relation to preserve.

For example, simply declaring every state safe as a fact would prevent Alloy from exposing unsafe transitions.

This connects very nicely to both the Lean preservation proof and the TLA+ model-checking investigation.

## Option B — Model the observations and architecture

This is the more interesting relational use of Alloy, in my opinion.

Instead of focusing exclusively on one controller's transitions, model the relationships among:

- Controllers.
- Doors.
- Heating mechanisms.
- Sensors.
- Actuators.
- Observers.

Begin with a small system containing more than one appliance.

```text
        Microwave A                    Microwave B

         Door A                          Door B
            │                               │
         Sensor A                        Sensor B
            │                               │
       Controller A                    Controller B
            │                               │
         Heater A                        Heater B
```

Then ask:

- Can two controllers accidentally observe the same door sensor?
- Can a controller be connected to the wrong heater?
- Can an apparently safe command be based on the wrong appliance's door?
- Can two distinct physical situations produce indistinguishable controller observations?

For example:

```text
                Intended wiring

    Door A ──▶ Controller A ──▶ Heater A
    Door B ──▶ Controller B ──▶ Heater B


                Faulty wiring

    Door A ──▶ Controller A ──▶ Heater B
    Door B ──▶ Controller B ──▶ Heater A
```

Alloy can investigate whether the wiring constraints actually establish the required correspondence.

This would be an excellent illustration of how software components can be individually correct while their composition violates a system requirement.

It would also anticipate the observation-boundary problem in Chapter 8.

### My recommendation

| Investigation | Priority |
|---|---|
| A. State and transition constraints | Core, short |
| B. Component and observation relationships | Optional, particularly good for COMP 435 |
| Complete temporal reimplementation of the TLA+ specification | Defer |

The full relational-modeling chapter should still use the dependency graph as its strongest native Alloy example.

---

# 8. `microwave-tla` — Retain the existing investigation

I would make the existing [microwave model-checking investigation](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md#L132) the behavioral centerpiece of the example family.

We already have a compelling progression:

1. Type correctness.
2. Unsafe start.
3. Inadequate partial repair.
4. Door safety.
5. Failure of progress because of stuttering.
6. Progress under weak fairness of `Tick`.

There is little reason to redesign this.

Instead, add explicit connections to the other repositories:

- Reproduce a jqwik counterexample as a modeled trace.
- Turn a TLC counterexample into a Java regression test.
- Identify which part of the safety argument Lean establishes.
- Compare safety counterexamples with runtime monitor reports.
- Explain why the liveness counterexample cannot necessarily be reproduced by a finite runtime trace.

That last distinction is exceptionally valuable.

```text
                    TLC

        Heating remains on forever
                    │
                    ▼
          Liveness counterexample


               Runtime monitor

        Heating remains on so far
                    │
                    ▼
             Pending obligation
```

A finite observation does not establish an infinite failure to progress merely because shutdown has not occurred yet. A deadline would create a different, finitely monitorable requirement.

Similarly, weak fairness is a restriction on the behaviors considered, not a timing guarantee. ([lamport.azurewebsites.net](https://lamport.azurewebsites.net/tla/tutorial/session11-2.html))

---

# 9. `microwave-rv` — Do we need a Java DbC library?

**No. I would not introduce one initially.**

In fact, I think the Java-to-Python language boundary is an instructional opportunity.

A central lesson of runtime verification is that the monitor need not be implemented in the same language as the system it observes.

## 9.1. Recommended architecture

```text
           microwave-java
       ┌─────────────────────┐
       │                     │
       │  Java controller    │
       │                     │
       │  Execute actions    │
       │  Record outcomes    │
       │                     │
       └──────────┬──────────┘
                  │
                  ▼
          JSON Lines trace
                  │
       ┌──────────┴──────────┐
       │                     │
       │  Python reader      │
       │         │           │
       │         ▼           │
       │  PyContract monitor │
       │         │           │
       │         ▼           │
       │  Verdict + evidence │
       │                     │
       └─────────────────────┘
             microwave-rv
```

The Java program need not know anything about Python or PyContract.

The Python monitor need not know anything about Java classes, internal implementation details, or the Gradle project.

The shared interface is an execution trace.

PyContract is already the event-monitoring framework used by the textbook; the project provides a natural basis for this exercise. ([github.com](https://github.com/pyrv/pycontract))

## 9.2. Use JSON Lines as the interchange format

This is consistent with the existing file-lifecycle investigation in [Chapter 8](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L224).

I recommend a minimal trace vocabulary.

| Field | Purpose |
|---|---|
| `step` | Logical observation order |
| `action` | Attempted action, including initialization |
| `outcome` | Initialization, acceptance, or rejection |
| `door_open` | Observed door state |
| `command_on` | Controller's requested heating state |
| `remaining` | Remaining countdown value |
| `measured_on` | Optional independent or simulated measurement |

Example trace, presented in tabular form:

| Step | Action | Outcome | Door open | Command on | Remaining |
|---:|---|---|:---:|:---:|---:|
| 0 | Init | Initial | No | No | 0 |
| 1 | IncTime | Accepted | No | No | 1 |
| 2 | Start | Accepted | No | Yes | 1 |
| 3 | OpenDoor | Accepted | Yes | **Yes** | 1 |

The monitor should report the first observed door-safety violation at step 3.

We should define whether each record represents a pre-state or post-state. My recommendation is to record an initial snapshot followed by one coherent post-state per attempted action.

### Particularly important distinction

The Java controller should **not** invent an independent measurement by copying `command_on` into `measured_on`.

The existing [runtime verification chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L554) already distinguishes these observations.

The RV repository can have two complementary sources of traces:

1. Actual Java controller executions containing command observations.
2. Explicitly identified simulation fixtures containing independent measurement scenarios.

A missing measurement should mean *unavailable*, not *off*.

That distinction protects one of the strongest engineering lessons of the current textbook.

## 9.3. Online checking without another Java framework

I would distinguish three levels of checking.

| Technique | Where | Suggested implementation |
|---|---|---|
| Online invariant checking | Java | Explicit checks around controller transitions |
| Executable design by contract | Python | Existing `icontract` teaching examples |
| Offline trace monitoring | Python | PyContract consuming Java-generated logs |

The Java controller can expose an explicit checked wrapper that:

- Validates legitimate input assumptions.
- Calls the transition function.
- Checks the resulting state.
- Checks relevant operation-specific postconditions.
- Reports violations.

There is no need for annotation processing, bytecode instrumentation, or another contract framework to demonstrate the idea.

I would avoid relying on Java's language-level `assert` statements as the only mechanism for these required demonstrations, because students should not have to understand assertion enablement just to obtain the expected result.

## 9.4. Do we retain `icontract`?

Absolutely.

I would retain the existing Python queue and withdrawal examples because they illustrate:

- Preconditions.
- Postconditions.
- Old-state snapshots.
- Differences between ordinary rejection and contract violation.

Those concepts deserve direct treatment.

There is no requirement that every single technique be implemented against the same production-language artifact.

The resulting division of labor is quite clean:

```text
Java implementation
    ├── jqwik testing
    ├── Explicit online checks
    └── Execution logging
                 │
                 ▼
Python runtime verification
    ├── icontract: operation-level examples
    └── PyContract: Java execution histories
```

A dedicated Java DbC framework could become a future extension if there is a compelling reason to teach Java-specific specification languages. I would not make it part of the initial course toolchain.

---

# 10. A shared microwave scenario catalog

This is probably the most important recommendation in this entire proposal.

I would establish a small set of **named scenarios shared across the example repositories**.

| Scenario | Description | Expected observation |
|---|---|---|
| S1 | Normal countdown | Heating starts and stops normally |
| S2 | Start with door open | Rejection or unsafe start in faulty variant |
| S3 | Open door during heating | Immediate command shutoff or door-safety violation |
| S4 | Close door after interruption | No automatic restart |
| S5 | Cancel while heating | Heating off; remaining time zero |
| S6 | Add time at maximum | No overflow |
| S7 | No further timer events | Pending progress obligation |
| S8 | Command and measurement disagree | Observation-dependent verdict |
| S9 | Heating permanently disabled | Safety may hold despite inadequate functionality |

S9 is particularly important because it unifies the non-vacuity lessons throughout the course.

| Method | How would we expose a microwave that never heats? |
|---|---|
| Java examples | Test a legitimate request to start heating |
| jqwik | Generate valid starts and check their required effect |
| Lean | Prove the existence of a reachable heating state |
| Alloy | Request a witness containing heating |
| TLC | Investigate whether heating is reachable in the configured model |
| Runtime verification | Check an observed valid start and its response; distinguish absent evidence from a violation |

This is a much stronger organizing principle than simply giving all five repositories similar names.

Students would understand that they are repeatedly investigating the same engineering questions, while obtaining different kinds of evidence.

---

# 11. The dependency graph as a second running example

You asked whether the dependency graph would be less suitable for TLA+.

For a **static graph**, yes.

For a **build system operating over a dependency graph**, emphatically no.

In fact, I think this could be an exceptionally good second running example, particularly for students with a software engineering background.

## 11.1. Start with the existing example

The current [Alloy chapter](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L173) already introduces:

```text
Compile ──▶ GenerateSources ──▶ ReadSchema
```

Here the arrow means *depends on*.

This gives us an immediate connection to:

- Relations.
- Transitive closure.
- Reachability.
- Directed acyclic graphs.
- Structural integrity.
- Incremental construction of a specification.

Now distinguish the dependency graph from the order of execution.

```text
Dependency direction

Compile ──────▶ GenerateSources ──────▶ ReadSchema


Execution order

ReadSchema ───▶ GenerateSources ──────▶ Compile
```

Even that elementary distinction is a useful teaching opportunity.

## 11.2. Extend the graph to a parallel build

Introduce a small diamond-shaped dependency graph.

```text
                     Package
                     ╱     ╲
                    ▼       ▼
               Compile     Docs
                    ╲       ╱
                     ▼     ▼
                    Generate
                        │
                        ▼
                    ReadSchema
```

The arrows still point toward prerequisites.

A corresponding execution might be:

```text
Time ───────────────────────────────────────────▶

Worker 1   ReadSchema    Generate    Compile    Package
Worker 2                            Docs
```

Here we suddenly have a genuine concurrent system.

- `Compile` and `Docs` may proceed concurrently.
- Both depend on `Generate`.
- `Package` must wait for both.
- Worker availability affects scheduling.
- Unfair scheduling may prevent completion.
- A worker may fail.
- A retry may accidentally execute a task twice.

Alloy and TLA+ now have very different contributions.

## 11.3. The methods become exceptionally complementary

| Method | Central question |
|---|---|
| Java testing | Does the dependency manager correctly accept and reject proposed edges? |
| Lean | Why does a reachability-based insertion guard preserve acyclicity? |
| Alloy | Can a graph satisfying the structural constraints exist? Can an allowed update create a cycle? |
| TLA+ | Can a scheduler execute a task before its prerequisites finish? Can ready work starve? |
| Runtime verification | Did an actual build execution respect dependency and lifecycle constraints? |

The key distinction is:

> **A valid dependency graph does not imply a correct scheduler.**

This mirrors the microwave lesson:

> **A correct controller model does not imply a correctly behaving physical appliance.**

These are excellent complementary systems-engineering examples.

---

# 12. Proposed dependency graph repositories

For consistency, I would choose a common domain name rather than differentiate repositories as graph and scheduler examples.

Possibilities:

| Prefix | Assessment |
|---|---|
| `dependencygraph-` | Mathematically clear, but undersells scheduling |
| `dependencies-` | Concise, somewhat ambiguous |
| `buildgraph-` | Good compromise |
| `buildsystem-` | Best for the complete example family |
| `scheduler-` | Overemphasizes the temporal part |

My preference is **`buildsystem-`**.

```text
lucformalmethodscourse/
│
├── buildsystem-java
├── buildsystem-lean
├── buildsystem-alloy
├── buildsystem-tla
└── buildsystem-rv
```

However, I would not create all five immediately.

## 12.1. `buildsystem-java`

Begin with a small dependency manager.

Operations:

- Add a task.
- Add a dependency.
- Reject cycle-creating dependencies.
- Obtain direct prerequisites.
- Compute transitive prerequisites.
- Determine which tasks are ready.
- Produce a valid execution order.

Interesting test properties include:

- Every task appears exactly once in a successful topological ordering.
- Every prerequisite precedes its dependent.
- Adding an existing dependency is idempotent if that is the chosen contract.
- Rejected additions leave the graph unchanged.
- Adding an edge in one disconnected component does not affect another component.

A particularly valuable testing lesson is that **a valid topological order need not be unique**.

Students must test the defining property of a correct result rather than compare the result with a single arbitrarily chosen ordering.

That makes this an outstanding property-based testing example.

## 12.2. `buildsystem-lean`

Start with the existing elementary reachability and transitivity material, then build toward a graph-update theorem.

The interesting mathematical claim is:

> Given an acyclic graph, adding an edge from \(u\) to \(v\) preserves acyclicity if there is no existing path from \(v\) back to \(u\), including the zero-length path.

The inclusion of zero-length paths is significant because it also excludes self-dependencies.

Students encounter essentially the same condition as in the Alloy solution.

However, proving the complete graph-update theorem is materially more demanding than proving the microwave's two-Boolean safety invariant.

I would therefore distinguish:

- **COMP 335:** elementary reachability lemmas and consequences.
- **COMP 435:** acyclicity-preservation theorem or a guided proof of it.

## 12.3. `buildsystem-alloy`

This should be the strongest repository in the dependency graph family.

We can extract and expand the current investigation:

1. Define the dependency relation.
2. Request a chain.
3. Request shared prerequisites.
4. Discover a self-cycle.
5. Reject direct self-dependencies.
6. Discover a two-task cycle.
7. Discover a longer cycle.
8. Introduce the reachability-based guard.
9. Check preservation within scope.
10. Demonstrate that an overconstrained model passes the check but fails the witness requests.

Possible extensions:

- Multiple build targets.
- Optional tasks.
- Mutually exclusive configurations.
- Shared artifacts.
- Resource compatibility.

This is a much more natural opportunity to introduce rich relational modeling than the basic microwave controller.

## 12.4. `buildsystem-tla`

Begin with a fixed, small, valid dependency graph.

Do not immediately model graph modification and execution simultaneously.

Use task states such as:

```text
                 prerequisites satisfied
        Pending ─────────────────────────▶ Running
                                               │
                                               │ Finish
                                               ▼
                                              Done
```

Then add a two-worker scheduling environment.

### Safety questions

- Can a task begin before all its prerequisites finish?
- Can a completed task start again?
- Can two workers claim the same task?
- Can the number of running tasks exceed the worker bound?

### Liveness questions

- Does every ready task eventually begin?
- Does every running task eventually finish?
- Does the build eventually complete?

Under appropriate assumptions about the graph, execution, failures, and scheduling.

### Progressive counterexamples

| Variant | Intended discovery |
|---|---|
| Scheduler without dependency guard | Premature execution |
| Scheduler without exclusive claiming | Duplicate execution |
| Correct safety guards without fairness | Indefinite stuttering or starvation |
| Fair scheduler with eventual successful completion | Progress under explicit assumptions |
| Worker failures without recovery | Incomplete build |
| Retry semantics | Distinguish duplicate attempts from duplicate successful effects |

This is an excellent TLA+ investigation precisely because Alloy has already addressed structural correctness.

## 12.5. `buildsystem-rv`

A build system produces meaningful execution traces almost by definition.

```text
Event    Task              Worker

Start    ReadSchema           1
Finish   ReadSchema           1
Start    Generate             1
Finish   Generate             1
Start    Compile              1
Start    Docs                 2
Finish   Compile              1
Start    Package              1   ← violation
Finish   Docs                 2
```

The violation occurs because `Package` starts before `Docs` has finished.

PyContract can monitor for:

- Premature starts.
- Missing prerequisites.
- Duplicate starts.
- Completion without a preceding start.
- Inconsistent worker ownership.
- Pending tasks at build termination.
- Deadline violations.

The monitor would need access to the dependency graph and an explicit interpretation of build-session boundaries.

This could become an exceptionally good graduate-level project, with the additional question of what happens when events from multiple workers arrive out of order.

---

# 13. Which example is actually simpler?

It depends on where we stop.

| Dimension | Microwave | Dependency graph / build system |
|---|---|---|
| Basic state | Two Booleans and a bounded integer | Finite set and binary relation |
| Initial Java implementation | Very simple | Simple to moderate |
| Property-based testing | Straightforward | Exceptionally rich |
| Elementary Lean proof | Very simple | Moderate |
| Alloy modeling | Simple | Excellent |
| Basic TLA+ modeling | Excellent | Moderate |
| Concurrent TLA+ modeling | Requires expansion | Very natural |
| Runtime monitoring | Straightforward | Moderate |
| Physical observation concerns | Significant | Minimal |
| Full-model complexity | Manageable | Can grow quickly |

The microwave is simpler as a complete end-to-end example.

The dependency graph is simpler as a purely discrete mathematical example.

**I would not replace one with the other.** I would give them different roles.

---

# 14. Recommended development roadmap

To keep this manageable, I would introduce a separate example-development initiative.

## E1 — Microwave implementation and observations

| Repository | Deliverable | Priority |
|---|---|---|
| `microwave-java` | Controller, jqwik tests, mutations, execution logs | Very high |
| `microwave-rv` | Replay Java traces and verify monitor verdicts | Very high |

Start here because these two repositories establish concrete implementation-to-observation continuity.

They also address the largest remaining separation between the textbook's examples and an actual engineering workflow.

## E2 — Microwave formal models

| Repository | Deliverable | Priority |
|---|---|---|
| `microwave-lean` | Extract and extend the existing safety proof | Very high |
| `microwave-tla` | Align existing scenarios and documentation | High |
| `microwave-alloy` | Small state-and-transition investigation | Moderate |

The existing Lean and TLA+ content means this should be comparatively straightforward.

I would verify early that the same counterexample scenarios and terminology can be interpreted consistently across repositories.

## E3 — Dependency graph core

| Repository | Deliverable | Priority |
|---|---|---|
| `buildsystem-alloy` | Existing dependency manager and progressive repairs | Very high |
| `buildsystem-java` | Dependency manager and property-based tests | High |
| `buildsystem-tla` | Two-worker scheduling investigation | High |

These three repositories would already constitute a meaningful and complementary second example family.

## E4 — Optional advanced extensions

| Repository | Deliverable | Priority |
|---|---|---|
| `buildsystem-lean` | Reachability and acyclicity-preservation proofs | Optional |
| `buildsystem-rv` | Monitor parallel build histories | Optional |
| `microwave-alloy` | Component wiring and observation architecture | Optional |
| `microwave-lean` | Countdown and abstraction correspondence | Optional |
| `microwave-java` | Dedicated Java contract framework | Defer unless justified |

## E5 — Textbook integration

Once the examples exist and have been executed:

- Link the repositories from the relevant chapters.
- Update the Software and Additional Resources appendices.
- Align naming and scenarios.
- Introduce short cross-method exercises.
- Preserve self-contained textbook examples.
- Avoid duplicating entire repositories in the manuscript.
- Verify links, commands, and tool versions.
- Resume Phase G.

I would aim for **five microwave repositories and three core build-system repositories**, with the remaining two as optional eventual extensions.

---

# 15. A shared README convention

I would also establish this before creating the repositories.

Every example README should answer the same questions:

1. **What system are we studying?**
2. **Which requirement are we investigating?**
3. **What does this representation include or omit?**
4. **How do I run it?**
5. **What result should I expect?**
6. **How can I deliberately break it?**
7. **What does the result establish?**
8. **What does it leave unestablished?**
9. **How does this relate to the other course examples?**

A small compatibility table could identify the corresponding textbook chapter and related repository.

I would also give each repository a consistent progression:

```text
Understand the requirement
          │
          ▼
Predict the outcome
          │
          ▼
Run the example
          │
          ▼
Investigate a counterexample
          │
          ▼
Repair the artifact
          │
          ▼
Explain the resulting evidence
```

This is more important pedagogically than making the internal project structure look identical across languages.

---

# 16. One incidental finding for Phase G

While reviewing the examples, I noticed that the [stateful testing section](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L333) still says:

> Java 17 or newer

The adjacent Java exception example also links to the Java 17 API documentation.

Our established course policy is Java 21 minimum, Java 25 recommended. I would include this in the future editorial consistency pass.

No immediate manuscript changes are necessary.

---

# Final recommendation

I would make the **microwave the primary through-course example** and the **build system the complementary software-engineering example**.

Their respective narratives are exceptionally strong:

### Microwave

> We tested the controller. We proved an invariant. We explored possible executions. We monitored actual observations. Do we have sufficient evidence that the appliance behaves as intended?

### Build system

> We established that the dependency graph is structurally valid. We investigated the scheduler. We observed an actual execution. Does structural correctness imply correct and timely execution?

And the bounded queue remains our compact laboratory for investigating individual operations and their contracts.

For the immediate next step, **I recommend designing `microwave-java` first, including its trace format and deliberate mutations, while treating `microwave-rv` as its first external consumer.** We should use the existing TLA+ model as the behavioral reference and the existing Lean model as the deliberately simplified safety abstraction.

No new Java DbC library is needed. No new student-facing software dependency is needed solely to establish the Java-to-Python connection.

This gives us a genuinely end-to-end formal methods curriculum without increasing the number of required techniques or introducing a separate implementation language.

We remain in Plan mode. No files or repositories have been modified.