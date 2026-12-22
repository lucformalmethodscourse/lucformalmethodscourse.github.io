(chapter-summary)=

# Summary

This chapter brings together the major themes of the course and reflects on the relationships among the methods studied. We began by asking whether a microwave can heat with its door open. By now we can ask a more useful question: what evidence about the design, the controller code, and the physical appliance would justify confidence in that safety rule?

## Revisiting the learning outcomes

The {ref}`chapter-overview` introduced six outcomes. Here is where we practiced each one and what to carry forward.

| Learning outcome | Primary chapters | Key takeaway |
| --- | --- | --- |
| Translate informal requirements into predicates, contracts, invariants, and temporal properties. | {ref}`chapter-softwareengineering`, {ref}`chapter-logic` | Decide whether the requirement concerns a state, a change from one state to another, or an entire execution. |
| Construct machine-checked proofs in Lean and explain their assumptions. | {ref}`chapter-theoremproving` | To prove an invariant of reachable states, show it holds initially and that each permitted step preserves it. |
| Build relational models in Alloy and interpret instances and counterexamples within a chosen scope. | {ref}`chapter-specification` | Inspect what the constraints allow. An unexpected instance may expose a missing constraint; a check with no counterexample is limited to its scope. |
| Model sequential and concurrent systems in TLA+ and use TLC to check safety and liveness. | {ref}`chapter-modelchecking` | A trace can explain how a bad state is reached or why progress fails, even when every state in the trace is safe. |
| Write executable contracts and monitor event traces, distinguishing violations from pending obligations. | {ref}`chapter-rtverification` | A missing event is not necessarily a violation: the obligation may still be pending, or the observation may be incomplete. |
| Use property-based tests to investigate specifications, and select and combine techniques based on the evidence needed. | {ref}`chapter-testing` and the four modules | Generated tests probe an implementation. Proofs, model checks, and monitors answer different questions about it or its design. |

## Method comparison

```{index}
single: evidence; method comparison
```

The important differences are what each method examines and what a result lets you conclude.

| Method | What you examine | Evidence and its limits | Course tools |
| --- | --- | --- | --- |
| Example-based testing | An implementation on selected inputs or operation sequences | Pass or fail for those cases. Useful for boundaries and known regressions; silent about untested cases. | jqwik `@Example` |
| Property-based testing | An implementation on generated inputs or operation sequences | A failing case, often shrunk to a smaller one, or a pass for the samples tried. | jqwik `@Property` |
| Interactive theorem proving | Definitions, assumptions, and a stated proposition | A machine-checked proof that the claim follows from the assumptions. The claim is about the artifact formalized. | Lean |
| Relational modeling and analysis | Structures or histories described by relations and constraints | A permitted instance, a counterexample, or no counterexample within the chosen scope. | Alloy Analyzer |
| State-machine model checking | Initial states, transitions, and selected properties | A counterexample trace or a successful exhaustive check of the configured finite model. The result depends on which properties and assumptions were included. | TLA+ and TLC |
| Runtime verification | Executing calls or event traces, live or recorded | Contract violations and monitor results for observed behavior. Some obligations can still be pending. | Java/valid8j and PyContract |

```{index}
single: evidence; limitations
```

An exhaustive check covers more than a sample **of the same search space**. It does not necessarily say more about the implementation: an exhaustive check of a design model may find an ordering bug that tests miss, while a single test of the deployed code may catch a mismatch that the model cannot express.

## Choosing the most suitable methods

```{index}
single: formal methods; method selection
```

Start with the claim you need to support, the artifact you can examine, and the evidence you would accept. Then ask what that evidence would leave open. Combine methods where one can answer a question another cannot.

```{code} text
:label: fig-method-selection
:caption: Choose and combine evidence

                    What is the claim?
                            │
                    What can we examine?
                            │
       ┌────────────────────┴───────────────────┐
       ▼                                        ▼
Formal description                     Running implementation
  Lean     → proof                       Tests    → sampled runs
  Alloy    → instances or                Monitors → observations
             counterexamples
  TLA+/TLC → check result or trace
       │                                        │
       └────────────────────┬───────────────────┘
                            ▼
             What does each result establish?
             What remains unchecked?
                            │
                            ▼
             Gather complementary evidence as needed.
```

Turn the two evidence paths from the {ref}`opening diagram <fig-requirement-to-evidence>` into an audit. For each result, record the claim, the artifact and version, the assumptions or bounds, the evidence obtained, and what remains unchecked. Use the next question to choose complementary evidence, not to rank methods.

Before reading the microwave example, predict what you would measure next if a model proof and controller tests both pass, but the tests check only the command to stop heating.

### Microwave controller: from reachable states to measured behavior

```{index}
single: microwave controller
```

Follow the same partial repair across methods: add time, start with the door closed, then open it. A Java regression can exercise that sequence; Lean drops the timer and shows the unsafe state is reachable in the partial model; TLC finds the modeled counterexample. The online contract and offline replay find the unsafe command in the same recorded Java run. None of these checks observes the physical appliance.

```{index}
single: microwave controller; command versus measurement
```

For **door safety**, use TLC to find whether a permitted execution can reach a state with the door open and heating on. In the smaller, timer-free Lean model, prove that every permitted step preserves door safety. The theorem `reachableIsSafe` gives a result for reachable states after any finite number of steps in that model. In particular, that proof treats opening the door and stopping heat as one modeled step. To check that assumption on the appliance, you need observations of the physical door and heating, not just the controller's record that it commanded heating to stop.

```{index}
single: liveness
single: fairness
```

For **eventual shutoff (MW12)**, check a separate temporal property. A behavior can keep repeating a safe state without advancing the timer. The TLA+ model lets you examine the progress assumption about timer ticks; a runtime monitor observing only a finite prefix may have to report that shutoff is still pending. If the real requirement is shutoff *by a deadline*, specify the deadline and how the monitor will observe time. That is a different property, not a stronger verdict about the same log.

| Requirement | Testing (`microwave-java`) | Lean (`microwave-lean`) | TLA+ (`microwave-tla`) | Runtime verification (`microwave-java`) |
| --- | --- | --- | --- | --- |
| **MW1** — Door safety | Regressions, jqwik histories, and 1,794 safe-state/event pairs | Abstract inductive invariant (see prose) | Configured invariant check (`DoorSafety`) | Online state invariant and offline trace replay |
| **MW4** — Opening stops heat | Transition tests across all three modes | Abstract `openDoor` transition and `PartiallySafe` refutation | Modeled `OpenDoor` action | Online postcondition and transition replay |
| **MW9** — Rejection preserves state | Response and state comparisons | Outside timer-free abstraction | Representation-dependent (disabled actions) | Online old/new-state comparison and trace replay |
| **MW12** — Eventual shutoff | Selected countdown and nonprogress scenarios | Outside timer-free model | `HeatLiveness` under weak fairness for `Tick` | Fulfilled or pending obligation over observed prefix |
| Physical heating matches command | Requires physical observations | Outside controller model | Outside controller model | Requires independent measurements (not command logs) |

### Bounded FIFO queue: from the operation rule to the code

Offering an item to a full queue is a valid operation. It must report rejection and leave the sequence unchanged. In Alloy, explore whether the relational specification permits a different outcome within scope. In the Java tests, compare the implementation with a reference model over generated operation histories and keep a specific failing case as a regression test. The checked wrapper uses the same Java queue and compares snapshots before and after each observed full-queue call. A contract that simply forbids calling `offer` on a full queue would remove the very case these checks investigate. The positive Alloy witnesses `showFullHistory` and `showDuplicate` show that the specification permits a full queue to reject an extra offer and drain in order, and that the same item can occupy two positions, so the model isn't trivially empty.

```{index}
single: model; implementation correspondence
```

The {ref}`model-derived replay <queue-model-to-test>` connects those checks: use the Alloy witness to select calls and predict both their results and their effects. The contract detects corruption on the rejected offer; a caller who sees only results needs a later poll to expose it. Agreement on this history is not a proof of general conformance.

### Build dependency graph: from relation closures to admission rules

```{index}
single: build dependency graph
single: bounded analysis; interpretation of results
```

In {ref}`chapter-specification` and [buildsystem-alloy](https://github.com/lucformalmethodscourse/buildsystem-alloy), a local check that only forbids self-edges still permits two-task cycles. Using the reflexive transitive closure (`*needs`) in the admission guard prevents any added edge from closing a path within the checked scope, while positive witnesses (`showSharing` and `showChain`) confirm that the model still admits non-trivial graphs. As with the microwave and the queue, a well-formed graph model is necessary but not sufficient: it does not by itself establish that a concrete implementation preserves the graph on rejection or that concurrent workers schedule tasks in dependency order.

## Cross-cutting themes

```{index}
single: abstraction; validation
```

**Abstraction and validation.** Omit details that do not matter to the claim, not details that might refute it. The queue needs a sequence rather than a set because order and repeated elements matter. Use the distinction between [verification and validation](#def-verification-validation) to ask whether a result answers the question people actually need answered.

**Invariants and reachability.** A state may be representable without being reachable. In the [door-safety proof](#prop-microwave-door-safety), induction rules out violations along every permitted history of the model. Model checking explores reachable states of a configured model, while stateful tests execute sampled histories against code. All three involve sequences of steps, but they cover different sets of sequences.

```{index}
single: safety; liveness distinction
```

**Safety, liveness, and assumptions.** Use the [safety–liveness distinction](#def-safety-liveness) to decide what a finite trace can establish. State any [fairness assumptions](#def-weak-fairness) needed for progress, and check for vacuity: a microwave that never starts can satisfy both door safety and the conditional claim that heating eventually stops.

```{index}
single: counterexample; feedback
```

**Counterexamples as feedback.** Follow the failing test or trace back to the first step that matters. Is it a bug in the implementation, a behavior the model wrongly allows, or an expectation the [test oracle](#def-test-oracle) should not impose? Reproduce valid failures as focused regressions. When a check passes, ask what falls [outside the search scope](#rem-alloy-check-scope) or [outside the monitor's observations](#prop-monitor-observations).

(ai-assisted-engineering)=
## Formal methods in AI-assisted engineering

```{index}
single: AI-assisted engineering
single: AI-assisted engineering; specification review
```

An AI assistant can draft code, tests, specifications, or proofs. Suppose it proposes a queue that discards the oldest item when full, a passing test that expects replacement, and an Alloy specification that allows it. The artifacts agree, but they describe a different queue from the one the caller requested. The {ref}`reviewed rejection rule <req-prose-to-rule>` gives us a reason to reject all three.

```{index}
single: ! AI-assisted engineering; independent evidence
single: test oracle; independence
```

**Independence doesn't require a different tool or assistant. It requires a reason to trust the expected behavior other than its agreement with the proposed solution.** A stakeholder-approved scenario or a boundary case derived from a reviewed requirement can expose a mistake shared by several artifacts.

1. **Clarify the requirement.** Ask what must happen in normal, boundary, and failure cases. State the environmental assumptions.
2. **Review the specification.** Check that it admits behavior the system must support and forbids behavior it must prevent.
3. **Draft a candidate.** A person, an assistant, or both can propose a change. Don't silently change the requirement to make the candidate pass.
4. **Challenge the candidate.** Choose a check suited to the claim and use expectations justified independently of the proposal.
5. **Investigate disagreements.** Check the candidate, oracle, assumptions, and observations before deciding what to change.
6. **Record the limits and decide.** Name the artifact and version, claim, assumptions, result, and what remains unchecked. The engineer is responsible for deciding whether that evidence is sufficient.

| Proposed artifact | First audit question |
|---|---|
| Implementation and tests | Can an independently justified case distinguish correct behavior from a plausible bug? |
| Lean theorem and proof | Is this the right statement, and on which definitions and axioms does the proof depend? |
| Alloy specification | Can the model produce the scenarios the system must support, within the chosen scope? |
| TLA+ design | Which behaviors do the assumptions exclude, and is that exclusion justified? |
| Runtime contract or monitor | Can it detect a known violation with the observations it actually receives? |

**Synthesis workshop:** You receive a bounded queue implementation, passing tests, and an Alloy check that found no counterexample. Write a short review that names one requirement to confirm, one model instance to request, one implementation test to run, and one limit to report. Explain what finding would make you withhold acceptance. The exercise uses the artifacts in these notes; no AI account is needed.

## Further directions

- **Refinement and verified systems.** Revisit seL4 and CompCert in the {ref}`chapter-overview`. Ask what connects each abstract specification to the code it covers and what assumptions remain outside the proof.
- **Automated reasoning.** Study how SAT and SMT solvers search for satisfying assignments and how a tool translates a modeling question into a solver query. Start by varying an Alloy scope or constraint and predicting which instances will become possible.
- **Concurrent and distributed systems.** Extend a small TLA+ model with a failure or retry. Decide which safety properties should still hold and what assumptions a progress guarantee would need.
- **Timed monitoring.** Extend the deadline exercise in {ref}`chapter-rtverification`, or try the optional TeSSLa material. Specify how an observer knows that all events up to a deadline have arrived.
- **Course examples.** Use {ref}`appendix-resources` to find the example repositories. Pick one requirement, introduce a deliberate fault, and compare what a test, a model check, or a monitor can tell you about it.

When reporting a result, say **which property was established, for which artifact, under which assumptions, and with what evidence**. That account is more useful than saying only that the system was verified.
