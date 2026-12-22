(chapter-overview)=

# Overview

What exactly must be true about a system, and how do we know it is? This course studies how to turn an informal requirement into a precise statement and how to choose evidence that answers the question you actually care about.

## A microwave that passes the wrong check

```{index}
single: microwave controller
```

The first configuration of our [microwave model](https://github.com/lucformalmethodscourse/microwave-tla) checks that the door and heating states have valid values and that the timer is a natural number. It doesn't check how those values relate to each other. “Door open” and “heating on” are both valid values, but we don't want them in the same state. The checker reports no errors because the rule forbidding that combination wasn't selected for checking.

```{index}
single: requirement
single: ! specification
single: ! model
single: ! implementation
```

A **requirement** says what we need: the microwave must not heat with the door open. A **specification** states that requirement precisely enough to check. A **model** represents the parts of the system we need to reason about: the door, the heating state, the time remaining, and the actions that change them. None of these is the **implementation**: the actual controller, sensors, and hardware that heat the food.

Before reading the figure, predict which evidence could reveal that the sensor reports the wrong door position even though the model satisfies door safety.

```{code} text
:label: fig-requirement-to-evidence
:caption: From a requirement to two kinds of evidence

                   Stakeholder need
                           │
                           ▼
                      Requirement
             Do not heat with the door open
                           │
                     Make precise
                           ▼
                     Specification
                Door open ⇒ Heating off
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
            Model                 Implementation
       States and actions       Controller and device
              │                         │
              ▼                         ▼
       Proof or model check       Tests and monitoring
              │                         │
              ▼                         ▼
        Evidence about              Evidence about
           the model                actual executions
```

One requirement can call for evidence about different artifacts. A result about the model does not establish that the controller and appliance behave as the model assumes.

```{index}
single: verification
```

A model of door position and timer values can help us examine controller behavior; without temperatures or heat transfer, it cannot tell us whether dinner is warm enough. That distinction between [verification and validation](#def-verification-validation) matters when we decide what evidence to gather.

## States, actions, and behaviors

```{index}
single: state
single: action
single: behavior
```

A property can describe a state, a relationship between successive states, or a whole execution. These distinctions help us decide how to check it.

- **State (MW1):** If the door is open, heating is off. To establish this as [an invariant](#def-invariant), we must show it holds in every reachable state.
- **Action (MW4):** If the door is opened while heating, heating is off in the resulting state. This relates what was true before the action to what must be true afterward.
- **Behavior (MW12):** Whenever heating is on, it eventually turns off. “Eventually” cannot be decided from the current state alone.

Predict which questions in the figure can be answered from the prefix shown. Would seeing this one heating episode end settle the behavior question?

```{code} text
:label: fig-state-action-behavior
:caption: One execution, three kinds of question

     S₀ ─── Start ───▶ S₁ ── Open door ──▶ S₂ ──▶ …
 Closed / Off      Closed / On         Open / Off

 State      S₁ alone: Is the state safe?
 Action     S₁ to S₂: Did opening the door stop heat?
 Behavior   Along the run: Does every heating episode end?
```

An illustrative prefix showing only the door and heating. It shows that opening the door stopped heating in this step, but it does not settle whether every heating episode ends.

```{index}
single: ! safety
single: ! liveness
single: safety; liveness distinction
```

:::{proof:definition} Safety and liveness
:label: def-safety-liveness

For a **safety property**, every violating behavior has a finite prefix that no extension can repair. For a **liveness property**, every finite prefix can be extended to a behavior satisfying the property.
:::

The door rule is safety: a finite sequence ending with the door open and heating on is enough to refute it. Eventual shutoff is liveness: if the oven is still heating in every state we've seen, it might yet stop. In our model, checking eventual shutoff depends on a progress assumption about the timer. We'll examine that assumption in the model-checking module.

```{index}
single: ! vacuous satisfaction
single: microwave controller; vacuous satisfaction
```

Would a microwave that never turns on satisfy both rules? Yes. It never heats with the door open, and whenever it heats, it eventually stops—because it never heats in the first place. That's **vacuous satisfaction**. If we also want the model to guarantee that a valid request leads to heating, we need a separate requirement that says when a request is valid and what must happen next.

## Four complementary approaches

| Module | Question | Evidence and its limits |
|---|---|---|
| **Interactive theorem proving — Lean** | Does the property follow from the definitions and assumptions? | A machine-checked proof of the stated proposition, not a guarantee that we chose the right proposition. |
| **Relational modeling and analysis — Alloy** | What structures or behaviors do the constraints permit? | An instance or counterexample, or none found within the scope of the analysis. |
| **State-machine modeling and model checking — TLA+ and TLC** | Can a permitted execution of the model violate the property? | A counterexample trace or a successful check of the selected properties for the configured finite model. |
| **Runtime verification — executable contracts and event monitors** | Does an observed execution respect the property? | Check results for the calls or events actually observed; some obligations may still be pending. |

```{index}
single: interactive theorem proving
```

**Prove it.** To prove door safety for every reachable state, we can show that each initial state is safe and that every permitted action preserves safety. Induction then gives us a result for any finite number of actions, without checking sequences one by one. Lean checks that the argument follows from the action definitions and hypotheses. A proof about those definitions does not, by itself, verify the controller code.

```{index}
single: relational modeling
```

**Model it.** Suppose two processes both appear to own a resource that should have only one owner. In Alloy, we can describe processes, resources, and an ownership relation, then ask whether our constraints permit that configuration. An unexpected instance can reveal a missing constraint. If we want to know whether an allocation operation *preserves* exclusive ownership, we check that claim rather than assuming it for every state. Alloy can describe behavior as well as structure; the scope matters in either case.

```{index}
single: state machine
single: model checking
```

**Explore its behavior.** TLA+ describes initial states, permitted actions, and properties; TLC is the model checker. When the door invariant is included in the check, the unsafe model allows the following counterexample. Each row shows the state after the listed action.

| Step | Action | Door | Heating | Time left |
|---:|---|---|---|---:|
| 0 | Initial state | Open | Off | 0 s |
| 1 | Add one second | Open | Off | 1 s |
| 2 | Start | Open | On | 1 s |

The last state violates door safety. Disallowing Start while the door is open rules out this trace. Is that enough? Try writing another trace that begins with the door closed.

```{index}
single: runtime verification
```

**Watch it run.** An executable contract could check that a call to Cancel leaves the controller's heating flag off. An event monitor could instead follow door and heating events across many calls. Neither can report a physical condition it cannot observe. If the instrumented controller reports “off” but the hardware is still on, a monitor that only sees controller events won't detect the discrepancy. And reporting a violation is not the same as preventing or correcting it.

## Where testing fits

```{index}
single: testing
single: formal methods; relationship to testing
```

Suppose we want the timer never to become negative. An example-based test might check what a tick does when one second remains. A property-based test could generate timer values or sequences of actions and look for a violation, often reducing a failure to a simpler example. A model checker can examine the reachable states of a bounded timer model; a proof can establish nonnegativity for every reachable state under stated rules; a runtime check can catch a negative value during an observed run. These are complementary forms of evidence. In particular, tests can exercise the implementation and its hardware interfaces even when we've proved a property of the model.

```{important} Read the result before trusting the conclusion
Ask what was analyzed, which property was checked, and under what assumptions or bounds. Then ask what the result establishes and what remains unchecked. The first microwave run didn't establish door safety: it wasn't asked to check it.
```

## Formal methods in practice

Formal methods are used in production systems where the cost of failure is high, not only in academic exercises. The table below shows representative applications of each technique across conventional computing and embedded or cyber-physical systems. These rows describe plausible uses of the techniques; they are not claims about any particular deployed system.

| Technique | Computer and operating systems | Embedded and cyber-physical systems |
|---|---|---|
| Executable contracts | Library preconditions and object invariants | Sensor input validation |
| Property-based testing | Collection and serialization libraries | Sensor-data transformations |
| Relational modeling and analysis | Access-control policies | Network and component configuration |
| State-machine modeling and model checking | Locking and concurrent queues | Controller coordination and failover |
| Interactive theorem proving | Data structure and algorithm correctness | Numerical error bounds |
| Runtime verification | Resource lifecycles | Sensor timing and actuator-command sequences |

```{index}
single: formal methods; industrial application
single: seL4
single: CompCert
```

Documented applications show what formal methods can achieve when applied with care:

- **seL4 microkernel:** [Klein et al. (2009)](https://isabelle.in.tum.de/~kleing/papers/sosp09.html) used Isabelle/HOL to prove that the seL4 kernel's C implementation refines its abstract specification.

- **CompCert C compiler:** CompCert is a C compiler whose correctness was mechanically verified in Coq. The proof establishes that the generated assembly preserves the semantics of the source program, ruling out entire classes of compiler-introduced bugs.

- **AWS distributed systems:** Amazon Web Services uses TLA+ to model distributed systems such as DynamoDB and S3 before implementation. Model checking with TLC has found design bugs early, when they are inexpensive to fix.

These examples use different tools (Isabelle/HOL, Coq, and TLA+) and establish different properties under different assumptions. They illustrate the range of formal methods rather than endorsing any single tool as the answer to every problem.

## What you'll learn

By the end of the course, you should be able to:

- Translate informal requirements into predicates, contracts, invariants, and temporal properties.
- Construct machine-checked proofs of selected properties in Lean and explain their assumptions.
- Build relational models in Alloy and interpret instances and counterexamples within a chosen scope.
- Model sequential and concurrent systems in TLA+ and use TLC to check safety and liveness.
- Write executable contracts and monitor event traces, distinguishing detected violations from pending obligations.
- Use property-based tests to investigate specifications, and select and combine techniques based on the evidence a system needs.

## How the course fits together

The **microwave controller** is our main running example: what can evidence about the controller tell us about safety, and what still needs to be checked on the appliance? A **build system** gives us a complementary question: even if its dependency graph has no cycles, can the scheduler start a task too early? The **bounded FIFO queue** is a smaller example that links tests, a relational specification, and operation contracts: when a full queue rejects an offer, how do we know it kept the original items in order?

The {ref}`chapter-softwareengineering` chapter situates verification in the development process, {ref}`chapter-logic` supplies the language of predicates and logical reasoning, and {ref}`chapter-testing` connects precise properties to executable tests. You'll use Lean to build on the logic foundations in the chapter on {ref}`chapter-theoremproving`. The {ref}`chapter-specification` chapter introduces Alloy through resource sharing and exclusive ownership, continues with dependency-graph histories, and develops a bounded FIFO queue as an extended case study. The chapter on {ref}`chapter-modelchecking` develops the microwave example and moves on to transactional and concurrent systems. The {ref}`chapter-rtverification` chapter covers executable contracts with valid8j and offline event-stream monitoring with PyContract, with TeSSLa available as optional timed-stream exploration. See {ref}`appendix-software` for setup resources.

The {ref}`chapter-summary` revisits the learning outcomes and shows how to choose and combine methods based on the evidence you need.

### Course Pacing and Activities

Because you enter this course with discrete mathematics and core computer science foundations, the opening chapters on software engineering context, discrete structures, and example-based unit testing move quickly to establish shared terminology before shifting to property-based testing and inductive proofs. 

The bulk of the semester is then devoted to the four formal verification modules and seven collaborative group activities, culminating in a synthesis workshop where you audit which kinds of evidence each method provides. 

The pacing plan covers 14 instructional weeks (Weeks 1–7 and 9–15), with 2,000 contact minutes (40 periods of 50 minutes each). All of Week 8 is break, and Week 16 is finals week; neither contributes contact minutes. See the course syllabus appendix for your section's exact dates, exams, and project deadlines.

| Week | Contact minutes | Chapters / Topics | Group Activities (1h each) &amp; Assessments |
| --- | ---: | --- | --- |
| 1 | 100 | **Preface &amp; Ch. 1–2:** Overview and Software Engineering Context | Project 0a |
| 2 | 150 | **Ch. 2–3:** Software Engineering Context and Discrete Structures | **Activity 1:** `leftpad` formal specification; Project 0b |
| 3 | 150 | **Ch. 4: Software Testing** (JUnit/JaCoCo recap and `jqwik` stateful testing) | Projects 1a, 1b |
| 4 | 150 | **Ch. 5: Lean 4** (interactive theorem proving) | **Quiz 1** |
| 5 | 150 | **Ch. 5: Lean 4** (100 min); **Ch. 6: Alloy 6** (50 min) | **Activity 2:** Inductive invariant and step-preservation proof |
| 6 | 150 | **Ch. 6: Alloy 6** (relational modeling and analysis) | **Activity 3:** Formal software design with Alloy; Group Project 2 |
| 7 | 150 | **Ch. 6: Alloy 6** | **Test 1** |
| **8** | **0** | **Spring break** | No classes |
| 9 | 100 | **Ch. 7: TLA+ / TLC** (state-machine modeling) | |
| 10 | 150 | **Ch. 7: TLA+ / TLC** | **Quiz 2**; **Activity 4:** Behavioral modeling; Project 3 |
| 11 | 150 | **Ch. 7: TLA+ / TLC** | **Activity 5:** Concurrency; Project 4 |
| 12 | 150 | **Ch. 7: TLA+ / TLC** (model checking, 100 min); **Ch. 8: Runtime Verification** (executable contracts, 50 min) | |
| 13 | 150 | **Ch. 8: Runtime Verification** (`valid8j`, `PyContract`, optional `TeSSLa`) | **Test 2**; **Activity 6:** Executable contracts and offline trace monitoring |
| 14 | 150 | **Ch. 8: Runtime Verification** (trace monitoring, 100 min); **Ch. 9: Summary** (50 min) | |
| 15 | 150 | **Ch. 9: Summary and Presentations** | **Activity 7:** Method-selection and evidence-audit workshop; Presentations; **Quiz 3** |
| **16** | **0** | **Finals week** | No final exam or class session |
| **Total** | **2,000** | **14 instructional weeks** | **7 activities, 3 quizzes, 2 tests** |

## Practice

1. What would you add to the microwave model if you needed to check a deadline for shutting off, rather than just eventual shutoff?
2. Suppose we verify door safety in the model. What would you test on the real microwave, and why?

## Where we go next

In {ref}`chapter-softwareengineering`, we'll look at when different kinds of evidence become available during development and what to recheck when a requirement, dependency, or implementation changes.

## Further reading

- **Flemming Nielson and Hanne Riis Nielson, [*Formal Methods: An Appetizer*](https://link.springer.com/book/10.1007/978-3-030-05156-3) (Springer, 2019).** Start with Chapter 1, *Program Graphs*. Compare how it represents control flow and state changes with the state machines in these notes.
- **Klein et al., [*seL4: Formal Verification of an OS Kernel*](https://isabelle.in.tum.de/~kleing/papers/sosp09.html).** Start with the abstract and note where the proof stops: which artifacts are verified and which are assumed to work?
- **Xavier Leroy, [*Formal Verification of a Realistic Compiler*](https://xavierleroy.org/publi/compcert-CACM.pdf).** Read the introduction for the CompCert case study. Ask why proving a property of source code isn't enough if the compiler can change its meaning.
- **Newcombe et al., [*How Amazon Web Services Uses Formal Methods*](https://www.amazon.science/publications/how-amazon-web-services-uses-formal-methods).** Read this engineering account for examples of how checking a design can uncover problems before implementation.
