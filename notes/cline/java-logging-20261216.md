**I agree that we need structured event logging.** I'm less convinced that we *need* Log4j, although I think there is a compelling software engineering and pedagogical argument for using it.

The distinction is particularly interesting in a formal methods course because the log is no longer merely a debugging aid. It becomes an **artifact from which we obtain verification evidence**.

# 1. Diagnostic logging versus verification logging

I would explicitly distinguish these two purposes in our example.

| Characteristic | Diagnostic logging | Verification logging |
|---|---|---|
| Primary consumer | Developer or operator | Runtime monitor |
| Purpose | Troubleshooting | Checking specified properties |
| Format | Human-readable messages | Structured events |
| Filtering | Desirable | Potentially misleading |
| Missing records | Sometimes acceptable | May invalidate conclusions |
| Event ordering | Often helpful | Frequently essential |
| Schema stability | Convenient | Essential |
| Completeness | Best effort | Explicitly considered |
| Example | Controller initialized successfully | Transition from state A to state B |

Consider a conventional log:

```text
INFO  Microwave initialized
INFO  Added one second
INFO  Started heating
WARN  Door opened during heating
INFO  Stopped heating
```

This is useful for a developer, but it raises several questions for a runtime monitor.

- Did heating stop atomically with opening the door?
- Was there an intermediate unsafe state?
- Was the shutdown actually performed or merely requested?
- Were any events omitted?

Contrast that with a structured execution trace:

```jsonl
{"step":0,"action":"Init","doorOpen":false,"heating":false,"remaining":0}
{"step":1,"action":"IncTime","doorOpen":false,"heating":false,"remaining":1}
{"step":2,"action":"Start","doorOpen":false,"heating":true,"remaining":1}
{"step":3,"action":"OpenDoor","doorOpen":true,"heating":false,"remaining":1}
```

Now we have something that PyContract can consume directly and that students can compare with a TLC execution trace.

# 2. Which logging technology?

I see four reasonable alternatives.

| Approach | Advantages | Disadvantages |
|---|---|---|
| JDK file writer | Minimal dependencies; transparent behavior | Students encounter a custom trace-writing abstraction |
| `java.util.logging` | Standard Java infrastructure | Structured JSON output requires additional configuration or formatting |
| SLF4J + Logback | Familiar logging abstraction and configurable backend | Additional dependencies and configuration |
| **Log4j 2** | Structured logging, configurable destinations, JSON layouts, independent loggers | Additional configuration and dependencies |

Log4j 2 supports structured JSON output through its JSON Template Layout, which Apache recommends for advanced structured logging scenarios. It requires an additional layout dependency. ([logging.apache.org](https://logging.apache.org/log4j/2.x/manual/json-template-layout.html?utm_source=openai))

For a strictly minimal teaching example, I would choose a dedicated trace writer.

For a **software-engineering-oriented example intended to demonstrate realistic instrumentation**, I would lean toward Log4j 2.

Given the identity of our course and the intended audience, I think the latter is defensible.

# 3. My recommended architecture

Regardless of which library we select, I would **keep logging entirely outside the domain model and transition function**.

```text
                  Microwave application
                           │
                           ▼
                  Instrumented controller
                           │
               ┌───────────┴───────────┐
               │                       │
               ▼                       ▼
       Pure transition          Event observer
          function                     │
               │                       ▼
               │                 Logging adapter
               │                       │
               ▼                       ▼
          Next state               Log4j 2
                                       │
                          ┌────────────┴────────────┐
                          ▼                         ▼
                    Console output            JSONL trace
                    for developers            for verification
                                                    │
                                                    ▼
                                               PyContract
```

This preserves our functional-core, imperative-shell architecture.

The core should not depend on:

- Log4j.
- JSON.
- Filesystem access.
- PyContract.
- A particular runtime verification strategy.

We could introduce a small observation interface with several implementations.

| Observer | Purpose |
|---|---|
| No-op observer | Ordinary execution without recording |
| In-memory observer | Unit and property-based tests |
| Logging observer | Structured execution recording |
| Checking observer | Online invariant and transition checks |
| Composite observer | Combine recording and checking |

These are architectural roles; they do not necessarily all need to become separate classes.

This also demonstrates dependency inversion and separation of concerns without turning the example into an architectural framework.

# 4. Two independent logging destinations

If we adopt Log4j, I would configure two distinct logging channels.

```text
                         Log4j 2
                            │
             ┌──────────────┴──────────────┐
             │                             │
       Application logger             Trace logger
             │                             │
             ▼                             ▼
       Console appender               File appender
             │                             │
       Human-readable                 JSON Lines
       diagnostics                    structured events
             │                             │
             ▼                             ▼
          Developer                    PyContract
```

## Application logger

Conventional diagnostic output:

```text
INFO  Microwave controller initialized
INFO  Executing scenario: unsafe-opening
INFO  Scenario completed
```

Normal logging levels and filtering are appropriate here.

## Trace logger

A dedicated structured output stream:

- One JSON document per line.
- One coherent observation per attempted action.
- Explicit initial state.
- Explicit sequence numbers.
- Explicit action outcomes.
- Explicit session termination.
- No unrelated diagnostic messages.
- No accidental filtering by ordinary application log levels.
- No propagation to the general application logger.

This separation is important because we want the execution trace to remain machine-readable regardless of how verbose the developer wants the console output to be.

# 5. An important formal methods consideration

There is one reason I would be especially careful with logging frameworks in this course.

Log4j 2 file appenders default to `ignoreExceptions=true`, meaning that logging failures are not ordinarily propagated to the calling application. Appenders can also filter events before recording them. ([logging.apache.org](https://logging.apache.org/log4j/2.x/manual/appenders/file.html?utm_source=openai))

That behavior may be entirely reasonable for diagnostic logging.

It is problematic when logging is part of an evidence-producing workflow.

Imagine this actual execution:

```text
Step    Door       Heating

  0     Closed     Off
  1     Closed     On
  2     Open       On       ← VIOLATION
  3     Open       Off
```

Now suppose the logging infrastructure loses one record.

```text
Step    Door       Heating

  0     Closed     Off
  1     Closed     On
  3     Open       Off
```

A naive monitor could report that no violation was observed.

A better monitor should recognize that the observations are incomplete.

```text
Expected next step: 2
Observed next step: 3

Trace integrity: INCOMPLETE
Door safety:     No violation observed in available records
Full execution:  Not established
```

This leads to a fantastic additional teaching opportunity:

> **What must be true of the monitoring infrastructure before we can trust the monitor's verdict?**

It reinforces the existing [Engineering the observation path section in Chapter 8](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L656).

If we use Log4j, I would initially require:

- Synchronous trace recording.
- Explicit handling of recording failures.
- No sampling or filtering of verification events.
- Sequence numbers assigned before handing events to the logging infrastructure.
- Explicit session boundaries.
- Detection of missing, duplicated, and out-of-order records.
- A separate trace-integrity verdict.

Even these measures cannot establish that every relevant physical event was observed. They can, however, detect several important failures of the recording pipeline.

# 6. This also gives us a natural online/offline comparison

With this architecture, the same immutable observation can be sent to multiple consumers.

```text
                   Microwave transition
                            │
                            ▼
                    Observation event
                            │
             ┌──────────────┴──────────────┐
             │                             │
             ▼                             ▼
       Online checker                 Trace logger
             │                             │
             ▼                             ▼
       Immediate verdict               JSONL file
                                           │
                                           ▼
                                   Offline PyContract
                                           │
                                           ▼
                                    Replay verdict
```

Students could investigate:

- Whether the online and offline checkers agree on the same observations.
- Whether the offline checker can detect a violation after execution has completed.
- Whether losing an observation affects the verdict.
- Whether a monitor can distinguish an incomplete session from a completed one.
- Whether checking a controller command establishes anything about the corresponding physical effect.

This gives us a stronger RV example without requiring a Java DbC library.

# 7. Proposed dependency policy for `microwave-java`

I would keep the stack deliberately small.

| Component | Technology | Purpose |
|---|---|---|
| Language | Java 21 minimum, 25 recommended | Implementation |
| Build | Gradle, Kotlin DSL | Reproducible builds |
| Testing | jqwik | Example-based and property-based testing |
| Assertions | JUnit Jupiter API | Test assertions |
| Logging API | Log4j 2 API | Instrumentation adapter |
| Logging implementation | Log4j 2 Core | Configurable output |
| Structured layout | Log4j JSON Template Layout | Machine-readable execution traces |

I would not add SLF4J on top of Log4j unless we specifically want to teach logging-facade independence. Our own observation interface already provides the separation we need at the domain boundary.

I would also avoid introducing a separate JSON serialization library if Log4j's structured event support can meet our requirements cleanly, including preserving the Boolean and integer types of the observation fields. We should validate that with a small prototype before committing to the configuration.

# 8. A reusable exercise for both example families

The strongest argument for adopting a conventional logging framework is that we could reuse the architectural approach in the build-system example.

| Microwave | Build system |
|---|---|
| Controller transition | Scheduler transition |
| Action | Task lifecycle event |
| Door and heating state | Task and worker state |
| Sequence number | Event sequence number |
| Door-safety monitor | Dependency-order monitor |
| Shutdown obligation | Task-completion obligation |
| JSONL execution trace | JSONL execution trace |

Students would encounter the same instrumentation architecture twice, but with different correctness properties.

That is much more valuable than configuring a logging library for its own sake.

# 9. My recommendation

**Yes, let's provisionally adopt Log4j 2 for `microwave-java`, subject to a small structured-logging prototype.**

I would establish the following design decisions:

| Decision | Recommendation |
|---|---|
| Structured execution logging | Required |
| JSON Lines interchange format | Required |
| Logging framework | Log4j 2 |
| Logging inside the pure transition function | No |
| Separate diagnostic and verification channels | Yes |
| Synchronous trace recording initially | Yes |
| Java DbC library | Not initially |
| Python PyContract replay | Yes |
| Trace-integrity checking | Yes |
| Additional logging abstraction such as SLF4J | Not initially |
| Shared Java/Python implementation dependency | No |

The prototype should demonstrate that we can generate correctly typed, deterministic, replayable execution records without exposing students to excessive logging configuration.

If doing that requires disproportionate machinery, we should fall back to a dedicated trace writer rather than compromise the simplicity of the example.

The pedagogical payoff is substantial: **logging stops being incidental debugging infrastructure and becomes part of the software system's verification architecture.**I’ll check what SLF4J provides on its own and what we’d still need for a replayable PyContract trace.Thank you! I'm genuinely excited about these end-to-end examples. I think they could become one of the most distinctive features of the course.

And yes, **SLF4J is exactly what I would prefer for the Java-facing API.** It is familiar, lightweight, and consistent with good software engineering practice.

## 1. Revised logging recommendation

SLF4J is a logging façade rather than a logging implementation. We still need a provider, but the application code need not depend directly on its API. SLF4J 2 also supports a fluent API with structured key-value pairs, which is particularly attractive for our application. ([slf4j.org](https://www.slf4j.org/manual.html))

I would consider these three configurations:

| Configuration | Complexity | Suitability |
|---|---|---|
| SLF4J + `slf4j-simple` | Minimal | Excellent for introductory diagnostic logging |
| SLF4J + Logback | Low | **Preferred for configurable structured logging** |
| SLF4J + Log4j 2 | Moderate | More machinery than we currently need |

My inclination is **SLF4J + Logback**, provided we can keep structured event recording simple.

## 2. Keep the architecture simple

I would retain our functional-core, imperative-shell approach.

```text
                    Microwave
                 transition logic
                         │
                         ▼
                Immutable observation
                         │
            ┌────────────┼────────────┐
            ▼            ▼            ▼
        In-memory      Online       Logging
         observer      checker      adapter
            │            │            │
            ▼            ▼            ▼
          jqwik       Immediate     SLF4J
          tests        verdict        │
                                      ▼
                                   Logback
                                      │
                                      ▼
                                  JSON Lines
                                      │
                                      ▼
                                  PyContract
```

The logging adapter would be the only component that knows about SLF4J.

The transition function remains entirely independent of logging, monitoring, and I/O.

## 3. One caveat worth preserving

SLF4J's simplicity does not eliminate the distinction between diagnostic logging and verification evidence.

For example, SLF4J defaults to a no-operation implementation when no provider is available, and logging calls at disabled levels do nothing. ([slf4j.org](https://www.slf4j.org/manual.html))

That's perfectly reasonable for diagnostics, but potentially disastrous for runtime verification.

I would therefore make this an explicit acceptance criterion for our prototype:

> Changing the diagnostic logging level must not silently disable or corrupt the verification trace.

If achieving that with Logback requires disproportionate configuration, we can use SLF4J for diagnostics and a dedicated JSONL writer for verification events.

Either approach preserves the architecture.

## 4. Updated technology decisions for `microwave-java`

| Concern | Proposed choice |
|---|---|
| Language | Java 21 minimum, 25 recommended |
| Build | Gradle with Kotlin DSL |
| Domain modeling | Records, enums, immutable state |
| Architecture | Functional core, imperative shell |
| Example-based testing | jqwik `@Example` |
| Table-driven testing | jqwik `@Data` |
| Property-based testing | jqwik `@Property` |
| Assertions | JUnit Jupiter |
| Logging API | **SLF4J 2** |
| Logging provider | Logback, provisionally |
| Trace interchange | JSON Lines |
| Online verification | Explicit invariant and transition checks |
| Offline verification | PyContract |
| Java DbC framework | Not initially |
| GUI | Not initially |
| Real-time threads | Not initially |

## 5. One more exciting possibility

With this architecture, we could eventually give students an investigation that spans the entire semester:

```text
             THE SAME BUG, FIVE PERSPECTIVES

    Chapter 4 — Java / jqwik
        Discover a failing sequence of actions.
                         │
                         ▼
    Chapter 5 — Lean
        Understand why the preservation proof fails.
                         │
                         ▼
    Chapter 6 — Alloy
        Find a permitted unsafe transition.
                         │
                         ▼
    Chapter 7 — TLA+ / TLC
        Discover a reachable counterexample trace.
                         │
                         ▼
    Chapter 8 — PyContract
        Detect the violation in a recorded Java execution.
                         │
                         ▼
    Chapter 9 — Synthesis
        Explain how the evidence differs and what
        remains unestablished.
```

The canonical defect could be as simple as forgetting to turn off heating when opening the door.

Students would encounter the **same underlying defect**, deliberately represented in five different artifacts, instead of learning five unrelated examples.

That would be a remarkably coherent realization of the course's central thesis.

---

I would consider our example-development roadmap settled for now:

| Phase | Scope |
|---|---|
| **E1** | `microwave-java` and `microwave-rv` |
| E2 | `microwave-lean`, `microwave-alloy`, and existing `microwave-tla` |
| E3 | Core build-system examples |
| E4 | Optional advanced extensions |
| E5 | Textbook integration |
| G | Whole-book editorial and pedagogical review |

And I would start with `microwave-java`, designing the state, actions, transition semantics, observation interface, and test strategy before worrying about logging configuration.

**The formal requirements should drive the software architecture, not the other way around.**