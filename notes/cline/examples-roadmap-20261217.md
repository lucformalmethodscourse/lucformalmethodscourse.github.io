## Status update — December 18, 2026

- E1 and E2 shipped together in [microwave-java](https://github.com/lucformalmethodscourse/microwave-java). Its `rv/` directory is the trace consumer; there is no separate `microwave-rv` project. The companion uses JDK 25, a JLine console, and explicit valid8j checks.
- [microwave-lean](https://github.com/lucformalmethodscourse/microwave-lean) is a separate, completed companion. Keep the existing [microwave-tla](https://github.com/lucformalmethodscourse/microwave-tla) model for the safety and fairness investigations.
- E3 here means textbook consolidation, not the dependency-graph work in the previous roadmap. The account and shared FIFO queue live in `examples/contracts-java` in the textbook tree. Chapter 8 now uses the companion's Java traces and retains Python for analysis. The checked queue detects the rejection defect at step 4; a response-only run detects it at step 5.
- Next major example: extract the existing Alloy dependency-graph investigation as `buildsystem-alloy`; then consider the Java dependency manager and the two-worker TLA+ scheduler. Defer additional microwave implementations unless they fill a specific teaching gap.

The rest of this file records the original proposals.

---

I think you're articulating an important architectural principle for the textbook, and I would revise our earlier examples roadmap accordingly.

In particular, I would reconsider my previous recommendation to retain `icontract` for the withdrawal and bounded queue examples. I was optimizing for the convenience of demonstrating individual techniques; you're thinking about the coherence of the entire engineering workflow.

**I think the latter is more important.**

# 1. Establish a clear division of labor

I would adopt the following convention throughout the book and companion repositories:

> We implement the software under investigation in a statically typed, compiled programming language. We use appropriate modeling, specification, verification, and scripting languages to investigate its properties.

In our case:

| Role | Language or tool |
|---|---|
| Application implementation | Java |
| Interactive demonstrations | Java |
| Example-based testing | Java / JUnit |
| Property-based testing | Java / jqwik |
| Executable design by contract | Java |
| Execution instrumentation | Java / SLF4J |
| Interactive theorem proving | Lean |
| Relational modeling | Alloy |
| Temporal model checking | TLA+ / TLC |
| Trace analysis | Python |
| Runtime event monitoring | Python / PyContract |
| Analysis automation | Python |
| Monitor testing | Python |

I would make this an explicit pedagogical convention rather than a universal claim that dynamically typed languages are unsuitable for production software.

The important distinction for us is between **the system under investigation and the tools investigating it**.

```text
                 SOFTWARE ENGINEERING
              ┌────────────────────────┐
              │                        │
              │    Java application    │
              │                        │
              │    Java tests          │
              │    Java contracts      │
              │    Instrumentation     │
              │                        │
              └────────────┬───────────┘
                           │
                      Observations
                           │
                           ▼
                 VERIFICATION TOOLING
              ┌────────────────────────┐
              │                        │
              │    Python analysis     │
              │    PyContract monitors │
              │    Trace validation    │
              │    Verdict reporting   │
              │                        │
              └────────────────────────┘
```

Students never need to learn a second general-purpose application language merely because we've reached a different formal method.

There is also an immediate payoff: we can revisit **the same executable artifact** in multiple chapters.

# 2. What this means for our existing textbook

I revisited both the testing and runtime verification chapters.

## Chapter 4 — Testing

[30-testing.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md)

We already have the desired separation:

- Java palindrome implementation and properties.
- Java bounded FIFO queue.
- Java example-based tests.
- Java stateful property-based tests.
- Java exception testing.
- No Python application implementations.

I would preserve this convention.

## Chapter 8 — Runtime verification

[50-rtverification.md](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md)

Here we currently have five executable Python examples, but they do not all play the same architectural role.

| Existing example | Current role | Proposed disposition |
|---|---|---|
| `withdrawal.py` | Application implementation and contracts | **Replace with Java** |
| `checked_queue.py` | Application implementation and contracts | **Replace with Java** |
| `file_lifecycle.py` — record | Small application producing observations | Reconsider or separate |
| `file_lifecycle.py` — replay | Trace analysis tool | Retain Python |
| Response deadline monitor | Analysis tool and test fixtures | Retain Python |
| `microwave_replay.py` | Analysis tool and simulated observations | Retain and extend Python |

This is a relatively localized change.

We would not be throwing away Chapter 8. Its conceptual development, examples, reasoning, mathematical properties, and most of its monitoring code remain useful.

We would primarily replace the mechanism used to teach executable operation contracts.

# 3. Yes, we should build the tiny Java microwave TUI

Absolutely.

I would make this a central deliverable of `microwave-java`, rather than merely an optional demonstration added after the tests.

And I would keep it delightfully small.

## 3.1. Proposed interaction

```text
Microwave Controller
--------------------

Door: Closed
Heat: Off
Time: 0

Commands:
  i   Increase time
  s   Start
  o   Open door
  c   Close door
  x   Cancel
  t   Tick
  q   Quit

> i

Door: Closed    Heat: Off    Time: 1

> s

Door: Closed    Heat: On     Time: 1

> o

Door: Open      Heat: Off    Time: 1

> s

Rejected: the door is open.

Door: Open      Heat: Off    Time: 1
```

No graphical framework. No terminal UI library. No real-time countdown required.

A conventional line-oriented console application is sufficient.

In fact, I strongly prefer making `Tick` an explicit user command initially. That gives us deterministic, reproducible executions and allows students to reproduce the exact scenarios they investigate in TLC.

A real timer can be an optional extension, introducing concurrency and scheduling assumptions.

## 3.2. Architecture

```text
                     microwave-java

                ┌─────────────────────┐
                │   Interactive TUI   │
                └──────────┬──────────┘
                           │
                           │ Action
                           ▼
                ┌─────────────────────┐
                │     Controller      │
                │                     │
                │   Contract checks   │
                │   State management  │
                └──────────┬──────────┘
                           │
                           ▼
                ┌─────────────────────┐
                │  Transition logic   │
                │                     │
                │  Immutable state    │
                │  Pure computation   │
                └──────────┬──────────┘
                           │
                    Transition result
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
       Display to user            Record event
                                        │
                                        ▼
                                 Execution trace
```

The transition logic should remain independent of:

- Terminal input.
- Display formatting.
- Logging.
- Python.
- PyContract.
- Filesystem access.
- Actual clock time.

The tests, scripted demonstrations, and interactive TUI should all exercise the same underlying implementation.

## 3.3. Multiple ways to exercise the same implementation

| Entry point | Purpose |
|---|---|
| Interactive TUI | Explore behavior manually |
| Named scenarios | Reproduce textbook investigations |
| JUnit/jqwik examples | Regression testing |
| jqwik properties | Generated testing |
| Trace recording | Produce observations for Chapter 8 |
| Contract-checked execution | Discover violations during execution |

This is where the companion repository becomes much more than a programming assignment.

It becomes a small experimental laboratory.

# 4. Logging: SLF4J is appropriate, with one qualification

I agree that we don't need a Java runtime verification framework merely to produce execution logs.

SLF4J is perfectly reasonable for the instrumentation side.

The qualification is that SLF4J is a logging facade. It requires a provider to produce output, and the provider's configuration determines how structured information is rendered. SLF4J's fluent API supports structured key-value information, but does not itself guarantee a particular JSON representation. ([slf4j.org](https://www.slf4j.org/manual.html))

I would distinguish two kinds of output.

| Output | Intended consumer | Purpose |
|---|---|---|
| TUI | Human operator | Interact with the microwave |
| Diagnostic log | Developer | Understand execution and failures |
| Execution trace | Verification tool | Reconstruct observations and check properties |

The last two may share infrastructure, but they have different requirements.

A diagnostic message such as:

```text
INFO  Controller - Door opened; heating stopped.
```

is perfectly useful to a developer.

For runtime verification, however, I want a structured, stable record that does not depend on English wording.

## 4.1. Proposed execution trace

| Step | Action | Outcome | Door open | Command on | Remaining |
|---:|---|---|:---:|:---:|---:|
| 0 | Init | Initial | No | No | 0 |
| 1 | IncTime | Accepted | No | No | 1 |
| 2 | Start | Accepted | No | Yes | 1 |
| 3 | OpenDoor | Accepted | Yes | No | 1 |
| 4 | Start | Rejected | Yes | No | 1 |
| 5 | CloseDoor | Accepted | No | No | 1 |
| 6 | Start | Accepted | No | Yes | 1 |
| 7 | Tick | Accepted | No | No | 0 |

I would retain JSON Lines as the interchange format proposed in our roadmap.

We have two reasonable implementation choices:

| Approach | Advantages | Disadvantages |
|---|---|---|
| SLF4J with a configured structured logging provider | Realistic application instrumentation | Additional configuration; filtering and formatting can affect evidence |
| Dedicated trace writer | Explicit schema, deterministic results, easy testing | Separate from conventional application logging |

My inclination is to expose a small trace-recording abstraction and decide during the prototype whether its implementation should use SLF4J or a dedicated writer.

I would avoid introducing a substantial logging configuration exercise into a formal methods course.

## 4.2. Logging itself introduces an excellent formal methods lesson

Suppose an application emits the following observations:

```text
Step 1    IncTime
Step 2    Start
Step 4    CloseDoor
```

What happened at step 3?

Did the user open the door? Was heating stopped? Was the event lost? Was logging temporarily disabled?

A monitor that simply reports success because none of the available observations violates the property may be giving a misleading impression.

This lets us distinguish:

- No observed violation.
- A complete execution satisfying a property.
- An incomplete observation.
- An invalid trace.
- An outstanding obligation.

That is precisely the kind of evidence-centered engineering judgment we want the book to develop.

# 5. The more interesting question: Java design by contract

This is where I would revise my previous answer most substantially.

You are right that if we want to illustrate **declarative, executable design by contract**, rather than merely demonstrate defensive programming, we should investigate the Java equivalent of `icontract`.

However, there are two distinct pedagogical objectives here.

### Objective A — Teach design by contract

Students should understand:

- Preconditions.
- Postconditions.
- Class invariants.
- Old-state snapshots.
- Frame conditions.
- Caller versus implementer responsibilities.
- Contract violations versus expected unsuccessful operations.

### Objective B — Teach a contract specification and instrumentation technology

Students should understand:

- Declarative specifications.
- Automatic instrumentation.
- Runtime assertion checking.
- Potentially, static deductive verification of those same specifications.

We can accomplish Objective A entirely in Java without another dependency.

Objective B is where a Java contract tool becomes particularly compelling.

And for Objective B, I think we should seriously consider **JML and OpenJML**.

# 6. JML may be a better curricular fit than a Java clone of `icontract`

JML — the Java Modeling Language — is particularly interesting for this *specific* textbook because it gives us a direct bridge between mathematical specifications, executable contracts, and deductive verification.

OpenJML supports runtime assertion checking through its `--rac` compilation mode. The resulting instrumented Java program checks executable JML conditions during actual executions. OpenJML explicitly distinguishes this from static deductive verification. ([openjml.org](https://www.openjml.org/tutorial/RACCompilation))

Consider the withdrawal example we already have.

> An account starts at 100 dollars of monies. Withdrawing 30 should leave 70 monies.

(Yes, the joke stays.)

The specification is independent of the implementation language.

| Contract | Mathematical meaning |
|---|---|
| Precondition | \(0 < a \le b\) |
| Postcondition | \(b' = b-a\) |
| Invariant | \(b \ge 0\) |
| Frame condition | Only the balance may change |

JML gives us vocabulary for expressing these concepts directly.

| Concept | Python `icontract` | JML |
|---|---|---|
| Precondition | `@require` | `requires` |
| Postcondition | `@ensure` | `ensures` |
| Class invariant | `@invariant` | `invariant` |
| Previous value | `@snapshot` and `OLD` | `\old` |
| Return value | `result` | `\result` |
| Frame condition | Explicit comparison as needed | `assignable` |

The most attractive aspect is not merely that we could replace Python with Java.

It is that students could encounter the same specification from several perspectives:

```text
                    Requirement
                         │
                         ▼
                Mathematical property
                         │
                         ▼
                  Java specification
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
       Runtime checking       Deductive checking
             │                       │
             ▼                       ▼
       Particular calls       General obligations
```

This would fit extraordinarily well with the subtitle *From Requirements to Evidence*.

## 6.1. But I would not adopt OpenJML unconditionally

The disadvantage is that OpenJML is not simply a lightweight library added to a Gradle dependency declaration.

Its runtime assertion checker uses a separate compilation step and runtime support. Not every JML specification construct is executable, either. ([openjml.org](https://www.openjml.org/tutorial/RACCompilation))

We would need to establish:

- Compatibility with our Java 21 baseline and Java 25 recommendation.
- Availability on students' operating systems and architectures.
- Integration with our existing Gradle approach.
- Quality of error messages.
- Whether the relevant standard library specifications support our examples.
- Whether old-state snapshots of mutable collections are sufficiently teachable.
- How much additional setup and instructional time it requires.

I would not commit the whole course to it without a small feasibility pilot.

# 7. Three possible Java DbC strategies

| Criterion | Explicit Java contracts | Annotation-based Java library | JML / OpenJML |
|---|---|---|---|
| Statically typed application | Yes | Yes | Yes |
| Same Java implementation | Yes | Yes | Yes |
| Additional tooling | None | Library-dependent | Substantial |
| Declarative specifications | Limited | Library-dependent | Strong |
| Old-state reasoning | Explicit | Library-dependent | Native notation |
| Frame conditions | Manual | Library-dependent | Native notation |
| Runtime checking | Yes | Potentially | Yes |
| Deductive verification | Not inherent | Not inherent | Available |
| Initial student effort | Low | Variable | Higher |
| Formal methods integration | Good | Good | Excellent |

My recommendation would be to investigate **explicit Java contracts and OpenJML**, rather than spending considerable effort searching for a Java library that happens to resemble Python decorators.

The former establishes the concepts with essentially zero infrastructure. The latter potentially adds genuine formal methods value.

An intermediate annotation library would need to justify its existence against those alternatives.

# 8. There is an even stronger reason to return to Java: the bounded queue

I think this is the most compelling consequence of your proposal.

Our current bounded queue story progresses through the following stages:

```text
Chapter 4          Java bounded queue
                       │
                       ▼
Chapter 6          Alloy queue model
                       │
                       ▼
Chapter 8          Python bounded queue
```

Although the abstractions correspond, the student is examining a **different implementation** in Chapter 8.

That introduces an unnecessary discontinuity.

Instead:

```text
Chapter 4          Java bounded queue
                   Example-based testing
                   Stateful property testing
                       │
                       ▼
Chapter 6          Alloy queue model
                   Permitted histories
                   Witness generation
                       │
                       ▼
Chapter 8          SAME Java bounded queue
                   Executable contracts
                   Model-derived replay
```

This is much more powerful.

Consider our existing queue defect:

> An offer to a full queue returns `false` but replaces the oldest element with the new element.

The existing Chapter 4 test detects this by subsequently draining the queue. The Chapter 8 Python implementation detects the mutation through an old-state postcondition.

Using the same Java artifact would allow us to demonstrate something particularly elegant.

| Observation | Result |
|---|---|
| Return value of rejected offer | Correct |
| Queue size following rejection | Correct |
| Capacity invariant | Satisfied |
| Queue contents following rejection | Incorrect |
| Immediate operation postcondition | **Violation at step 4** |
| Subsequent response-only test | **Violation at step 5** |

The difference in detection time arises from the evidence available to each checker, not from a change of programming language or implementation.

**That is a genuinely excellent runtime verification lesson.**

One small architectural adjustment would be necessary: the current Java queue is a private nested class inside `BoundedQueueTest`. In the companion example, I would promote it to an independently reusable application class so that both tests and contract instrumentation can exercise it.

# 9. Apply the same distinction to the microwave

For the microwave, we have an even richer collection of possible properties.

| Requirement | Java contract | Python trace monitor |
|---|---|---|
| Door open implies command off | State invariant | Check every observed state |
| Heating requires positive time | State invariant | Check observed countdown |
| Opening stops heating | Postcondition | Check corresponding transition |
| Closing does not restart heating | Old/new-state relationship | Compare consecutive observations |
| Cancel clears remaining time | Postcondition | Check recorded outcome |
| Rejection preserves state | Old/new-state relationship | Compare consecutive observations |
| Heating eventually stops | Not an ordinary method contract | Track pending obligations |
| Heating stops within a deadline | Requires timing context | Timed trace monitor |
| Physical heating agrees with command | Requires independent observation | Compare command and measurement |

This gives students a clear reason to study both operation contracts and event monitoring.

Neither is simply a more sophisticated version of the other.

## A particularly important distinction: rejection versus precondition violation

Suppose someone presses Start with the door open.

Is that a precondition violation?

For the public microwave controller interface, **I would argue that it is not**.

A user is entitled to press Start with the door open. The controller is required to respond safely.

| Situation | Classification |
|---|---|
| User presses Start with door open | Valid request |
| Controller rejects Start without changing state | Correct behavior |
| Controller starts heating | Implementation defect |
| Controller silently changes remaining time | Potential implementation defect |
| Internal transition function receives a structurally invalid state | Potential caller contract violation |

This parallels the current Chapter 8 discussion of the full queue.

Declaring a closed door to be a precondition of the publicly accessible Start request would risk specifying away precisely the behavior we need to investigate.

The contrast with the withdrawal example is instructive:

- In the simplified withdrawal API, an invalid amount is outside the declared caller contract.
- In the microwave API, an unsuccessful user request is explicitly within the contract.
- In the queue API, attempting to insert into a full queue is explicitly within the contract.

These are deliberate API design choices, not consequences of the programming language.

# 10. One subtle interaction between contracts and logging

There is a design issue we should resolve before implementing `microwave-java`.

Suppose we deliberately run the faulty controller that fails to stop heating when the door opens.

```text
Step 1    IncTime
Step 2    Start
Step 3    OpenDoor     ← faulty transition
```

An enabled online contract might immediately detect the violation and interrupt execution.

But if our trace writer runs only after successful contract checking, the offline monitor may never receive the faulty observation!

This gives us two complementary experimental configurations:

| Configuration | Purpose |
|---|---|
| Faulty implementation, contract checking enabled | Demonstrate immediate online detection |
| Faulty implementation, contract checking disabled, trace recording enabled | Demonstrate offline detection |
| Correct implementation, both enabled | Demonstrate agreement on observed behavior |
| Correct controller, faulty simulated actuator | Demonstrate the limits of controller-level checking |

I would explicitly distinguish a failed proposed transition from a committed transition, rather than accidentally log one as the other.

For a teaching application, it is entirely reasonable to provide controlled experimental variants that reproduce the deliberately faulty behaviors without changing the underlying requirement.

# 11. What about the Python file lifecycle example?

This is the one slightly ambiguous case.

Our existing [file lifecycle example](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L216) combines a small Python file reader with a Python monitor.

I see three possibilities.

| Option | Description | Assessment |
|---|---|---|
| A | Keep the Python file reader as a demonstration embedded in the analysis tool | Defensible, but blurs our convention |
| B | Replace the file reader with a small Java trace producer | Consistent, but introduces another application |
| C | Supply recorded fixture files and retain only the Python replay tool | **My preference** |

The educational purpose of this example is not to teach file reading.

It is to teach:

- Resource acquisition and release.
- Outstanding obligations.
- Prefixes versus completed executions.
- Explicit end-of-observation semantics.
- The difference between missing observations and missing operations.

A handful of deliberately constructed JSON Lines fixtures is sufficient.

Students can inspect and modify them directly.

The microwave will subsequently demonstrate where genuine application-generated execution traces come from.

This also gives Chapter 8 a very natural progression from controlled fixtures to actual observations.

# 12. Proposed revised Chapter 8

I would preserve the existing chapter's overall organization.

| Section | Proposed treatment | Language |
|---|---|---|
| 8.1 Online: Check a withdrawal as it happens | Executable operation contracts | Java |
| 8.1.1 Run the contract, then break the implementation | Correct and deliberately faulty variants | Java |
| 8.1.2 A full queue is not a caller error | Reuse Chapter 4 implementation | Java |
| 8.1.3 Replay an Alloy witness | Reuse Java queue and model-derived history | Java |
| 8.2 Offline: Replay a resource lifecycle | Recorded fixtures and event monitoring | Python |
| 8.3 A deadline makes waiting observable | Timed monitoring | Python |
| 8.4 Return to the microwave | Consume actual Java traces and measurement fixtures | Java → Python |
| 8.5 Engineering the observation path | Instrumentation and evidence boundaries | Language-independent |
| 8.6 Practice | Extend contracts and monitors | Java and Python |
| Synthesis | Compare the resulting evidence | Language-independent |

This gives Chapter 8 two complementary halves:

```text
       PART I                          PART II

   Check the program                Check its history
   as it executes                   from observations

         Java                            Python

   Preconditions                   Event sequencing
   Postconditions                  Temporal obligations
   Invariants                      Deadlines
   Old-state values                Trace completeness

            ╲                         ╱
             ╲                       ╱
              ▼                     ▼

                 Microwave controller

               One implementation
               Two checking strategies
               Different evidence
```

This separation is considerably cleaner than our current arrangement.

# 13. Revised companion repository strategy

I would retain the existing proposed repository families but clarify their responsibilities.

| Repository | Contents |
|---|---|
| `microwave-java` | Controller, TUI, Java tests, contracts, instrumentation, trace generation |
| `microwave-lean` | Abstract safety proofs |
| `microwave-alloy` | Structural and transition constraints |
| `microwave-tla` | State-machine safety and liveness |
| `microwave-rv` | Python trace reader, PyContract monitors, fixtures, monitor tests |
| `buildsystem-java` | Dependency manager, scheduling implementation, tests, contracts, instrumentation |
| `buildsystem-lean` | Optional graph proofs |
| `buildsystem-alloy` | Dependency constraints |
| `buildsystem-tla` | Concurrent scheduling |
| `buildsystem-rv` | Python analysis and scheduling monitors |

For the smaller examples, we could eventually have a compact Java examples repository containing the palindrome, account, and bounded queue, rather than create a separate repository for each.

There would be **no Python counterpart implementing the application domain**.

The Python analysis repositories should still contain executable, testable code. Indeed, testing our monitors against known-good and known-bad traces is essential: a faulty checker can be every bit as misleading as a faulty implementation.

What we are avoiding is duplicating the *system under investigation* in Python.

# 14. Revised development roadmap

I would insert a small research and design step before the first implementation.

## E0 — Java design-by-contract feasibility

Investigate three representative requirements:

1. Withdrawal with an old-balance postcondition.
2. Rejected queue insertion with unchanged contents.
3. Microwave cancellation with a state invariant and postcondition.

Compare:

- Ordinary explicit Java contract checking.
- OpenJML runtime assertion checking.
- A lightweight Java contract library, only if a credible candidate emerges.

Evaluate against our established toolchain, setup burden, instructional clarity, reproducibility, and quality of counterexamples.

**No textbook migration until this evaluation succeeds.**

## E1 — Microwave Java implementation

- Immutable state.
- Pure transition logic.
- Explicit accepted and rejected actions.
- Tiny interactive TUI.
- Deterministic manual ticks.
- Example-based and property-based tests.
- Deliberate faulty variants.
- Structured execution logging.
- Selected contract-checking mechanism.

## E2 — Microwave runtime verification

- Consume actual Java-produced traces.
- Retain simulated independent measurement fixtures.
- Detect safety violations.
- Track outstanding progress obligations.
- Handle missing and incomplete observations.
- Test monitor verdicts independently.

## E3 — Chapter 8 consolidation

- Replace Python withdrawal implementation.
- Replace Python bounded queue implementation.
- Revisit the resource lifecycle producer.
- Retain Python analysis tools.
- Update the Software appendix.
- Remove `icontract` from the required toolchain if no longer needed.

Then resume the remaining formal models and dependency graph investigations in the existing roadmap.

# 15. My recommendation

I would adopt your proposed separation as an explicit convention of the textbook.

I would even state it in the preface or Software appendix:

> **Implementation and analysis languages.** We use Java as our primary implementation language so that we can test, specify, instrument, and revisit the same statically typed programs throughout the book. We use Python for lightweight analysis tools, including monitors that examine recorded executions. Lean, Alloy, and TLA+ provide complementary languages for reasoning about mathematical abstractions of these systems.

This explains our choices without turning the textbook into an argument about programming language preferences.

And I would make three concrete decisions now:

1. **Java is the application implementation language.** This includes the microwave TUI, bounded queue, withdrawal account, and eventual build system.
2. **Python is an analysis tooling language.** This includes PyContract monitors, trace readers, fixture manipulation, and their tests.
3. **Investigate JML/OpenJML before adopting a Java contract framework.** Keep explicit Java contracts as the low-dependency alternative.

I am particularly interested in the OpenJML possibility. It could give us a connection between runtime verification and deductive verification that we did not originally anticipate, while allowing students to reason about the very same Java implementation they tested in Chapter 4.

That is a potentially significant improvement to the intellectual coherence of the book, not merely a change of programming language.

No files or repositories have been modified.I like this combination considerably better than my OpenJML proposal. **Let's take OpenJML off the table.**

Having looked at both valid8j and TamboUI, I think you've identified two libraries that could give us a remarkably attractive teaching application without turning the course into an exercise in specialized Java tooling.

There are a couple of subtleties worth discussing, especially with valid8j, but I suspect we can turn both into pedagogical advantages.

# 1. The proposed technology stack

I would be quite happy with this as our target architecture for the companion examples.

| Responsibility | Technology |
|---|---|
| Implementation language | Java 21 minimum, Java 25 recommended |
| Build system | Gradle Kotlin DSL |
| Example-based testing | JUnit Jupiter / jqwik |
| Property-based testing | jqwik |
| Design by contract | **valid8j** |
| Terminal user interface | **TamboUI** |
| Logging abstraction | SLF4J |
| Logging implementation | To be selected |
| Execution trace format | JSON Lines |
| Offline runtime verification | Python / PyContract |
| Python tooling management | uv |

The essential advantage is that the Java application remains an ordinary Java application.

No alternative compiler. No specialized specification language embedded in comments. No bytecode weaving required by our proposed approach. No browser. No application server. No graphical desktop environment.

And students can concentrate on the actual engineering questions.

# 2. valid8j — A very good candidate for our purposes

I looked at the author's documentation and repository for `com.github.dakusui:valid8j`, specifically, rather than the similarly named valid4j.

The library is designed to provide a consistent vocabulary across three related activities:

- Design by contract.
- Value validation.
- Test assertions.

It also provides detailed diagnostic information when expectations fail, which is especially attractive for a teaching environment. ([github.com](https://github.com/valid8j/valid8j))

## 2.1. Why I like it for this textbook

We are not trying to teach students how to formally verify arbitrary Java programs.

We are teaching them how to:

1. Identify a requirement.
2. Express it precisely.
3. Turn it into an executable check.
4. Run the implementation.
5. Investigate a violation.
6. Explain what the check establishes and what it does not.

We already have Lean for deductive verification. We already have Alloy and TLA+ for model analysis.

We don't need to duplicate those capabilities in Java.

We need a lightweight mechanism for bringing specifications into the running program.

That is precisely the niche I would like valid8j to occupy.

| Criterion | OpenJML | valid8j |
|---|---|---|
| Ordinary Java source | Java with additional specification language | Yes |
| Ordinary Java compilation | Additional tooling for contract checking | Yes |
| Gradle dependency rather than separate installation | Not sufficient by itself | Yes |
| Preconditions | Yes | Yes |
| Postconditions | Yes | Yes |
| Invariants | Yes | Yes, explicitly checked |
| Old-state reasoning | Native specification notation | Explicit Java snapshots |
| Frame conditions | Native specification notation | Explicit Java comparisons |
| Deductive verification | Yes | No |
| Intended instructional overhead | High | Low |

For our purposes, the missing features are mostly features we do not need.

In fact, I think explicit old-state snapshots may be pedagogically preferable.

## 2.2. Explicit old-state reasoning is a feature

Recall our withdrawal example.

The interesting mathematical statement is:

\[
b' = b-a
\]

where \(b\) is the balance before withdrawal, \(a\) is the amount withdrawn, and \(b'\) is the resulting balance.

Students should understand that checking this property requires access to both the old and new values.

In Python, `icontract` handles that through its snapshot mechanism.

In JML, we would use `\old`.

With valid8j, I would deliberately make students identify and capture the old value in ordinary Java.

That naturally introduces a deeper question when we revisit the bounded queue:

> Does retaining a reference to the old queue preserve its old contents?

Of course not, if the queue is mutable.

Students must distinguish:

- An alias to a mutable object.
- A snapshot of its observable contents.
- A shallow copy.
- An immutable representation of its abstract state.

This gives us a very natural connection between design by contract, abstraction functions, immutability, and the meaning of a mathematical pre-state.

For the microwave, immutable Java state records make the distinction particularly elegant.

```text
             Before the operation
                       │
                       ▼
                Immutable state
                       │
                       │ Action
                       ▼
                Transition logic
                       │
                       ▼
              New immutable state
                       │
                       ▼
             Compare old and new
```

No special language construct is needed to retain the old state.

# 3. The important valid8j subtlety: Java assertions

This is the one issue I would want to resolve deliberately before adopting valid8j.

The library's own documentation distinguishes between:

- Methods such as `requireArguments` for production value checking.
- Preconditions, postconditions, and invariants used in conjunction with Java's `assert` statement.
- Test-specific assertion methods. ([github.com](https://github.com/valid8j/valid8j))

Java language assertions are disabled by default unless enabled through the appropriate JVM options, such as `-ea`. ([docs.oracle.com](https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html?utm_source=openai))

Initially, I considered this a disadvantage.

For our course, however, it might be an exceptionally useful feature.

## 3.1. Two experimental modes

Imagine being able to run the same microwave application in two modes:

| Mode | Contract checking | Trace recording |
|---|---|---|
| Checked | Enabled | Enabled |
| Observation only | Disabled | Enabled |

Now take our deliberately faulty implementation that fails to stop heating when the door opens.

### Experiment A — Online checking

```text
IncTime
Start
OpenDoor

CONTRACT VIOLATION

Expected:
    An open door implies heating is off.

Observed:
    Door: Open
    Heat: On
    Time: 1
```

### Experiment B — Offline checking

```text
IncTime
Start
OpenDoor
CloseDoor
Cancel
Quit
```

The application completes its demonstration run and produces the execution trace.

PyContract subsequently reports something conceptually like:

```text
MW1 — Door safety

VIOLATION at step 3

    Action:    OpenDoor
    Door:      Open
    Command:   On
    Remaining: 1
```

Same implementation. Same defect. Same requirement. Different observation and detection mechanisms.

That is an excellent Chapter 8 experiment.

## 3.2. But we must preserve the distinction between contracts and application behavior

I would establish the following rule:

> Enabling or disabling contract checking must not change the intended functional behavior of a correct implementation.

In particular:

| Responsibility | Must remain active without assertions? |
|---|:---:|
| Validate external input | Yes |
| Reject an invalid user request | Yes |
| Enforce application safety guards | Yes |
| Update controller state | Yes |
| Record execution events | Yes |
| Check redundant internal consistency conditions | Optional |
| Check operation postconditions | Optional |
| Check preservation of invariants | Optional |

The controller must never rely on assertion enablement to prevent unsafe heating.

The contract checks whether the implementation fulfilled its responsibilities. It does not perform those responsibilities for the implementation.

This is also why we should keep every contract predicate free of functional side effects.

## 3.3. Make assertion status visible

One thing I would insist on is that students should never have to guess whether contracts are being evaluated.

The application should indicate its effective checking mode visibly.

```text
Contracts: ON       Trace: session.jsonl
```

or:

```text
Contracts: OFF      Trace: session.jsonl
```

The Gradle entry points should select the intended mode explicitly, and the checked demonstration should fail early if its assertions are unexpectedly disabled.

This prevents the classic instructional disaster of demonstrating a deliberately broken implementation that appears to pass because the checks were never executed.

# 4. I would use a deliberately small subset of valid8j

One potential drawback of valid8j is that its fluent predicate vocabulary can become rather elaborate.

We should resist the temptation to teach the entire library.

Students already have enough syntax to learn.

I would restrict our use to the following concepts:

| Construct | Instructional purpose |
|---|---|
| Argument validation | Distinguish unacceptable input from implementation defects |
| Precondition | Establish the caller's responsibilities |
| Postcondition | Establish the implementer's responsibilities |
| Invariant | Characterize valid states at designated boundaries |
| Equality | Compare expected and actual results |
| Simple predicates | Express domain-specific requirements |
| Diagnostic reports | Explain the failed expectation |

For more complicated properties, I would prefer ordinary, clearly named Java predicates rather than long compositions of library-specific fluent expressions.

For example, the conceptual predicate names might be:

- `doorSafe`
- `timeWithinBounds`
- `heatingRequiresTime`
- `rejectionPreservesState`
- `openingStopsHeating`
- `closingDoesNotRestartHeating`

These names should correspond directly to the mathematical and English requirements.

And I would **retain JUnit Jupiter's assertion API for the testing chapter**.

Although valid8j also provides test assertions, introducing it there would unnecessarily blur our developing distinction between testing a program from outside and checking contracts inside its execution.

| Chapter | Mechanism |
|---|---|
| Chapter 4 | jqwik and JUnit assertions |
| Chapter 8 | valid8j operation contracts |
| Chapter 8 | PyContract event monitors |

The contrast is instructional.

# 5. TamboUI — I love the idea of a real, tiny microwave control panel

I originally proposed a conventional line-oriented console application primarily to minimize infrastructure.

But I agree that a small full-screen TUI could provide a substantially better classroom experience.

The microwave is a particularly good candidate because the entire observable state fits into a tiny rectangular panel.

TamboUI offers three principal API levels:

| API | Purpose | My assessment |
|---|---|---|
| Immediate mode | Direct control over terminal rendering and lifecycle | More plumbing than we need |
| `TuiRunner` | Managed event loop with event and rendering callbacks | **My preference** |
| Toolkit DSL | Declarative UI components and application structure | Attractive alternative |

The documentation describes `TuiRunner` as handling event-loop boilerplate, while the Toolkit DSL provides higher-level components and focus management. The project also identifies itself as experimental, so I would pin a tested release and isolate its use. ([tamboui.dev](https://tamboui.dev/docs/main/?utm_source=openai))

## 5.1. How stripped down?

Something like this:

```text
┌─────────────────────────────────────────────────────┐
│                 Microwave Controller                │
├─────────────────────────────────────────────────────┤
│                                                     │
│         Door          Heat          Time            │
│                                                     │
│        CLOSED          ON            03             │
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│   [I] Increase time       [S] Start                │
│   [O] Open door           [C] Close door           │
│   [X] Cancel              [T] Tick                 │
│                                                     │
├─────────────────────────────────────────────────────┤
│ Last action: Start                         Accepted │
├─────────────────────────────────────────────────────┤
│ Contracts: ON       Step: 04              [Q] Quit │
└─────────────────────────────────────────────────────┘
```

After opening the door:

```text
┌─────────────────────────────────────────────────────┐
│                 Microwave Controller                │
├─────────────────────────────────────────────────────┤
│                                                     │
│         Door          Heat          Time            │
│                                                     │
│         OPEN          OFF            03             │
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│   [I] Increase time       [S] Start                │
│   [O] Open door           [C] Close door           │
│   [X] Cancel              [T] Tick                 │
│                                                     │
├─────────────────────────────────────────────────────┤
│ Last action: OpenDoor                      Accepted │
├─────────────────────────────────────────────────────┤
│ Contracts: ON       Step: 05              [Q] Quit │
└─────────────────────────────────────────────────────┘
```

If the user attempts to restart heating:

```text
Last action: Start          Rejected — door is open
```

That's it.

I would not introduce:

- Mouse interaction.
- Menus.
- Multiple screens.
- Dialog boxes.
- CSS stylesheets.
- Animations.
- Progress bars.
- Text input fields.
- Custom widgets.
- Real-time scheduling.
- A general-purpose MVC framework.

A single screen, a handful of keys, and a small amount of state.

We could use restrained color as redundant information, but the panel should remain completely understandable in monochrome.

## 5.2. Why I lean toward `TuiRunner`

For a formal methods textbook, I especially like the direct connection between an event-driven TUI and a state-transition system.

Conceptually, the application has three responsibilities:

| Responsibility | Interpretation |
|---|---|
| Handle a key event | Identify the requested action |
| Execute a transition | Compute the next state and outcome |
| Render the screen | Project the current state into a human-readable representation |

That corresponds very naturally to the mathematical structure we are already teaching:

\[
\operatorname{step}: S \times A \rightarrow S \times R
\]

and

\[
\operatorname{render}: S \rightarrow V
\]

where:

- \(S\) is the controller state.
- \(A\) is the set of attempted actions.
- \(R\) is the result of the attempt.
- \(V\) is the displayed view.

The TUI becomes an example of a projection of the underlying state.

Later, in Chapter 8, the execution trace becomes another projection.

This gives us a particularly nice connection between user interfaces and runtime verification.

## 5.3. One subtlety: two different kinds of ticks

This is important enough that I would make it an explicit architectural rule.

TamboUI supports tick events for periodic UI processing, and its configuration also supports disabling them. ([tamboui.dev](https://tamboui.dev/docs/main/api/index-all.html?utm_source=openai))

Our microwave has a domain action called `Tick`.

**These must not be confused.**

| Event | Effect on microwave state |
|---|---|
| Terminal resize | None |
| Screen redraw | None |
| UI refresh | None |
| Unrecognized key | None |
| Microwave `Tick` request | Attempt countdown transition |
| Microwave `OpenDoor` request | Attempt door transition |

Initially, only an explicit press of **T** should generate a microwave `Tick`.

Otherwise, the UI framework could accidentally introduce a progress assumption that the TLA+ chapter deliberately makes us investigate.

This is a surprisingly consequential distinction. If the TUI automatically supplies timer events, we make it harder to demonstrate the nonprogressing behavior arising from an environment that never supplies another tick.

## 5.4. Terminal backend

I would start with the JLine 3 backend rather than the Panama backend.

The TamboUI documentation identifies JLine 3 as the broadly compatible default, and this avoids making a newer Java foreign-function interface part of our Java 21 baseline. ([tamboui.dev](https://tamboui.dev/docs/main/backends.html?utm_source=openai))

We should test the demonstration in:

- macOS Terminal.
- Windows Terminal.
- A Linux terminal.
- VS Code's integrated terminal.
- IntelliJ's terminal.
- A headless CI environment for noninteractive scenarios.

The interactive demonstration should never be a prerequisite for running the automated tests.

# 6. The resulting architecture is particularly appealing

I would structure `microwave-java` around a functional core and a small imperative shell.

```text
                         INPUTS

           ┌───────────┬───────────┐
           │           │           │
        TamboUI     Scenarios    jqwik
           │           │           │
           └───────────┴───────────┘
                       │
                     Action
                       │
                       ▼
             ┌───────────────────┐
             │    Controller     │
             │                   │
             │ valid8j contracts │
             │                   │
             │ ┌───────────────┐ │
             │ │ Pure state    │ │
             │ │ transition    │ │
             │ └───────────────┘ │
             │                   │
             └─────────┬─────────┘
                       │
                Transition result
                       │
             ┌─────────┴─────────┐
             │                   │
             ▼                   ▼
         TamboUI               SLF4J
         Display            Trace output
                                 │
                                 ▼
                             JSON Lines
                                 │
                                 ▼
                         Python / PyContract
```

One critical design constraint:

> Neither TamboUI nor SLF4J belongs in the state-transition logic.

I would also isolate valid8j from the pure transition calculation where practical, checking the properties at the operation boundary.

## Proposed package organization

| Package | Responsibility | External dependencies |
|---|---|---|
| `domain` | State, action, outcome, transition rules | None |
| `controller` | State management and executable contracts | valid8j |
| `tui` | Display and keyboard interaction | TamboUI |
| `trace` | Structured execution recording | SLF4J and selected provider |
| `scenarios` | Deterministic textbook demonstrations | None beyond application code |
| Test sources | Examples, properties, negative tests | jqwik, JUnit |

I would keep this as a single Gradle project initially.

No multi-module build. No dependency injection container. No separate architecture framework.

Packages are sufficient to communicate the distinction.

# 7. What should we actually demonstrate?

I think this combination allows us to develop a particularly effective sequence of experiments using just one small application.

| Experiment | Implementation | Contracts | Observation |
|---|---|---|---|
| 1. Normal operation | Correct | On | Successful countdown |
| 2. Legitimate rejection | Correct | On | Start with open door rejected |
| 3. Unsafe start | Faulty | On | Immediate contract violation |
| 4. Unsafe opening | Faulty | On | Immediate contract violation |
| 5. Unsafe opening revisited | Faulty | Off | Offline monitor finds violation |
| 6. Missing timer progress | Correct | On | Outstanding temporal obligation |
| 7. Heating permanently disabled | Faulty | On | Functional postcondition fails despite preserved safety |
| 8. Faulty physical actuator | Correct | On | Independent simulated measurement contradicts command |

The students repeatedly use the same interface.

They see the same domain vocabulary.

They encounter the same faulty behaviors.

But the nature of the evidence changes.

## Experiment 7 deserves special attention

Imagine a microwave implementation that always refuses to heat.

The TUI looks entirely innocuous:

```text
Door: Closed       Heat: Off       Time: 03

Last action: Start                 Rejected
```

All of the following invariants may hold:

- An open door implies heating is off.
- Heating implies positive remaining time.
- The countdown remains within bounds.

Nevertheless, the microwave is useless.

A valid8j postcondition requiring a legitimate Start request to initiate heating exposes the defect.

That gives us exactly the non-vacuity connection we want among jqwik, Lean, Alloy, TLC, and runtime verification.

# 8. Another instructional opportunity: the TUI is itself an observer

This may be my favorite consequence of your TamboUI proposal.

Suppose our microwave transition logic produces:

```text
doorOpen = true
heating  = true
```

But someone makes a mistake in the display logic and derives the displayed heating status from both the door position and heating command.

The user sees:

```text
Door: Open       Heat: Off
```

The underlying controller state is unsafe, but the view falsely suggests everything is fine.

Similarly, an incorrectly implemented logging adapter might record the desired heating status instead of the actual commanded status.

We now have three potentially different things:

```text
                 Controller state
                   ╱          ╲
                  ╱            ╲
                 ▼              ▼
             TUI display    Execution trace
                 │              │
                 ▼              ▼
              Student        PyContract
```

And eventually a fourth:

```text
             Physical measurement
```

This illustrates the central question of the current runtime verification chapter:

**What did we actually measure?**

The TUI is not just decorative. It gives us another concrete example of the distinction between an implementation state and its observable representations.

# 9. I would slightly revise our development roadmap

We can eliminate the proposed OpenJML investigation entirely.

## E0 — Lightweight library feasibility

A small technical pilot, not another extensive research phase.

| Investigation | Acceptance criterion |
|---|---|
| valid8j withdrawal contract | Clear precondition and postcondition diagnostics |
| valid8j queue snapshot | Detect mutation on rejected insertion |
| valid8j assertion configuration | Predictable checked and unchecked execution |
| TamboUI single-screen demo | Minimal Java code and terminal setup |
| TamboUI with Java 21 and 25 | Compatible with our stated course policy |
| TamboUI with SLF4J | Diagnostic output does not corrupt the display |
| Headless scenario execution | No interactive terminal required |
| Structured trace recording | Deterministic, machine-readable records |

I would use stable published artifacts rather than snapshot dependencies and pin the versions demonstrated to work.

## E1 — `microwave-java`

1. Define common requirements and state vocabulary.
2. Implement immutable state and deterministic transitions.
3. Add example-based tests.
4. Add jqwik properties.
5. Introduce deliberate faulty variants.
6. Add valid8j contracts.
7. Add the minimal TamboUI control panel.
8. Add structured execution recording.
9. Provide reproducible demonstration scenarios.

## E2 — `microwave-rv`

1. Read Java-produced JSON Lines traces.
2. Check controller-level properties.
3. Introduce temporal obligations.
4. Compare online and offline detection.
5. Introduce independent measurement fixtures.
6. Test the monitors themselves.

## E3 — Textbook consolidation

- Replace the Python withdrawal implementation with Java and valid8j.
- Reuse the Chapter 4 Java bounded queue for contract checking.
- Retain Python for trace analysis.
- Introduce the microwave TUI in Chapter 4.
- Revisit its contracts and execution logs in Chapter 8.
- Update the software appendix.
- Remove `icontract` from the required course toolchain when its examples have been successfully replaced.

# 10. One final principle: minimize the student's required knowledge of these libraries

I would make a distinction between a **teaching dependency** and a **demonstration dependency**.

| Library | Students should understand | Students need not master |
|---|---|---|
| jqwik | Properties, generators, shrinking | Framework internals |
| valid8j | Executable contracts and violations | Complete predicate DSL |
| SLF4J | Instrumentation and event production | Logging configuration internals |
| TamboUI | Event-driven interaction and state projection | Terminal rendering and UI architecture |
| PyContract | Monitoring states and obligations | Framework implementation |

In particular, I would provide most of the TamboUI and logging infrastructure as working scaffolding.

Students should be able to complete the core testing, specification, and contract exercises without modifying the TUI at all.

That keeps us firmly within the subject of the book.

---

# My verdict

| Proposal | Recommendation |
|---|---|
| Drop OpenJML | **Yes, decisively** |
| Adopt valid8j for Java DbC | **Yes, subject to a small feasibility pilot** |
| Adopt TamboUI for the microwave | **Yes** |
| Prefer stripped-down `TuiRunner` | **Yes** |
| Use JLine 3 backend initially | **Yes** |
| Retain SLF4J | **Yes** |
| Retain jqwik and JUnit | **Yes** |
| Keep Python for analysis tooling | **Yes** |
| Introduce additional Java verification frameworks | **No** |

I particularly like that the resulting application could be both **small enough to understand in one sitting and interesting enough to revisit throughout an entire semester**.

That's a difficult balance to achieve in a formal methods textbook. I think the combination of valid8j, TamboUI, SLF4J, and our existing jqwik infrastructure gives us a very promising way to achieve it.

We're still in Plan mode. No files or repositories have been modified.