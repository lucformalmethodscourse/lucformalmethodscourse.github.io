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

The important differences are what each method examines and what a result lets you conclude.

| Method | What you examine | Evidence and its limits | Course tools |
| --- | --- | --- | --- |
| Example-based testing | An implementation on selected inputs or operation sequences | Pass or fail for those cases. Useful for boundaries and known regressions; silent about untested cases. | jqwik `@Example` |
| Property-based testing | An implementation on generated inputs or operation sequences | A failing case, often shrunk to a smaller one, or a pass for the samples tried. | jqwik `@Property` |
| Interactive theorem proving | Definitions, assumptions, and a stated proposition | A machine-checked proof that the claim follows from the assumptions. The claim is about the artifact formalized. | Lean |
| Relational modeling and analysis | Structures or histories described by relations and constraints | A permitted instance, a counterexample, or no counterexample within the chosen scope. | Alloy Analyzer |
| State-machine model checking | Initial states, transitions, and selected properties | A counterexample trace or a successful exhaustive check of the configured finite model. The result depends on which properties and assumptions were included. | TLA+ and TLC |
| Runtime verification | Executing calls or event traces, live or recorded | Contract violations and monitor results for observed behavior. Some obligations can still be pending. | `icontract` and PyContract |

An exhaustive check covers more than a sample **of the same search space**. It does not necessarily say more about the implementation: an exhaustive check of a design model may find an ordering bug that tests miss, while a single test of the deployed code may catch a mismatch that the model cannot express.

## Choosing the most suitable methods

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

For **door safety**, use TLC to find whether a permitted execution can reach a state with the door open and heating on. In the smaller, timer-free Lean model, prove that every permitted step preserves door safety, which gives a result for reachable states after any finite number of steps in that model. In particular, that proof treats opening the door and stopping heat as one modeled step. To check that assumption on the appliance, you need observations of the physical door and heating, not just the controller's record that it commanded heating to stop.

For **eventual shutoff**, check a separate temporal property. A behavior can keep repeating a safe state without advancing the timer. The TLA+ model lets you examine the progress assumption about timer ticks; a runtime monitor observing only a finite prefix may have to report that shutoff is still pending. If the real requirement is shutoff *by a deadline*, specify the deadline and how the monitor will observe time. That is a different property, not a stronger verdict about the same log.

### Bounded FIFO queue: from the operation rule to the code

Offering an item to a full queue is a valid operation. It must report rejection and leave the sequence unchanged. In Alloy, explore whether the relational specification permits a different outcome within scope. In the Java tests, compare the implementation with a reference model over generated operation histories and keep a specific failing case as a regression test. In the Python example, check that the postcondition holds for each observed full-queue call. These checks reinforce one another, but a contract that simply forbids calling `offer` on a full queue would remove the very case they are meant to investigate.

## Cross-cutting themes

**Abstraction and validation.** Omit details that do not matter to the claim, not details that might refute it. The queue needs a sequence rather than a set because order and repeated elements matter. Use the distinction between [verification and validation](#def-verification-validation) to ask whether a result answers the question people actually need answered.

**Invariants and reachability.** A state may be representable without being reachable. In the [door-safety proof](#prop-microwave-door-safety), induction rules out violations along every permitted history of the model. Model checking explores reachable states of a configured model, while stateful tests execute sampled histories against code. All three involve sequences of steps, but they cover different sets of sequences.

**Safety, liveness, and assumptions.** Use the [safety–liveness distinction](#def-safety-liveness) to decide what a finite trace can establish. State any [fairness assumptions](#def-weak-fairness) needed for progress, and check for vacuity: a microwave that never starts can satisfy both door safety and the conditional claim that heating eventually stops.

**Counterexamples as feedback.** Follow the failing test or trace back to the first step that matters. Is it a bug in the implementation, a behavior the model wrongly allows, or an expectation the [test oracle](#def-test-oracle) should not impose? Reproduce valid failures as focused regressions. When a check passes, ask what falls [outside the search scope](#rem-alloy-check-scope) or [outside the monitor's observations](#prop-monitor-observations).

## Further directions

- **Refinement and verified systems.** Revisit seL4 and CompCert in the {ref}`chapter-overview`. Ask what connects each abstract specification to the code it covers and what assumptions remain outside the proof.
- **Automated reasoning.** Study how SAT and SMT solvers search for satisfying assignments and how a tool translates a modeling question into a solver query. Start by varying an Alloy scope or constraint and predicting which instances will become possible.
- **Concurrent and distributed systems.** Extend a small TLA+ model with a failure or retry. Decide which safety properties should still hold and what assumptions a progress guarantee would need.
- **Timed monitoring.** Extend the deadline exercise in {ref}`chapter-rtverification`, or try the optional TeSSLa material. Specify how an observer knows that all events up to a deadline have arrived.
- **Course examples.** Use {ref}`appendix-resources` to find the example repositories. Pick one requirement, introduce a deliberate fault, and compare what a test, a model check, or a monitor can tell you about it.

When reporting a result, say **which property was established, for which artifact, under which assumptions, and with what evidence**. That account is more useful than saying only that the system was verified.
