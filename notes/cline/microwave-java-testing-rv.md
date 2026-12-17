Let's pick up with **E1 — Microwave implementation and observations**, starting with the design of `microwave-java`.

I see that you have preserved our discussions in the repository:

- [examples-roadmap-20261216.md](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/examples-roadmap-20261216.md)
- [java-logging-20261216.md](/Users/laufer/Work/writing/lucformalmethodscourse/notes/cline/java-logging-20261216.md)

Excellent! We now have a durable record of the architectural and pedagogical decisions.

I also revisited the actual TLA+ specification, the Lean development, and the runtime verification chapter. This gives us a strong foundation for specifying the Java example precisely before implementing it.

# 1. Updated example-development roadmap

| Phase | Deliverable | Status |
|---|---|---|
| E1.1 | Microwave behavioral specification and Java architecture | **Current** |
| E1.2 | Java implementation and conventional tests | Planned |
| E1.3 | Property-based testing and deliberate mutations | Planned |
| E1.4 | SLF4J instrumentation and structured execution traces | Planned |
| E1.5 | Python/PyContract replay and monitoring | Planned |
| E1.6 | End-to-end acceptance and documentation | Planned |
| E2 | Lean, Alloy, and TLA+ microwave representations | Planned |
| E3 | Build-system examples | Planned |
| E4 | Optional advanced extensions | Deferred |
| E5 | Textbook integration | Planned |
| G | Whole-book review | Pending |

# 2. E1.1 — Behavioral specification

## 2.1. State representation

I recommend retaining exactly the state information represented by the existing TLA+ model.

| Java component | Type | Domain | TLA+ counterpart |
|---|---|---|---|
| `door` | `Door` | `OPEN`, `CLOSED` | `door` |
| `heating` | `Heating` | `ON`, `OFF` | `radiation` |
| `timeRemaining` | `int` | 0–60 | `timeRemaining` |

I would use enums rather than Booleans for the Java domain representation.

Compare the readability of:

```text
State(false, true, 30)
```

with:

```text
State(CLOSED, ON, 30)
```

The latter is self-documenting and corresponds directly to the TLA+ vocabulary.

### An interesting modeling decision

Ordinarily, I advocate making illegal states unrepresentable. Here, however, we must distinguish **structurally invalid states** from **representable but unsafe states**.

| State | Structurally valid? | Safe? |
|---|:---:|:---:|
| `State(CLOSED, OFF, 0)` | Yes | Yes |
| `State(CLOSED, ON, 30)` | Yes | Yes |
| `State(OPEN, OFF, 30)` | Yes | Yes |
| `State(OPEN, ON, 30)` | Yes | **No** |
| `State(CLOSED, ON, 0)` | Yes | Violates the positive-time invariant |
| `State(CLOSED, OFF, -1)` | No | — |

The state constructor should reject values outside the structural domain, but **it should not enforce the very properties students are investigating**.

Otherwise, our deliberately faulty implementations could not produce the counterexamples that make the exercise meaningful.

This mirrors the distinction between `TypeOK` and `DoorSafety` in the TLA+ model. One small difference is that TLA+'s existing `TypeOK` accepts any natural countdown value; the upper bound comes from initialization and transition constraints. We should document that the Java representation enforces the upper bound directly.

## 2.2. Common transition semantics

Having checked the existing [TLA+ microwave model](https://github.com/lucformalmethodscourse/microwave-tla/tree/518153353184d259bbc917216c86801f931ddac8), I recommend the following correspondence.

| Action | Enabled when | Effect when accepted |
|---|---|---|
| `INC_TIME` | Heating off and time below 60 | Increment time |
| `START` | Heating off, door closed, positive time | Turn heating on |
| `CANCEL` | Always | Turn heating off and clear time |
| `OPEN_DOOR` | Always | Open door and turn heating off |
| `CLOSE_DOOR` | Always | Close door |
| `TICK` | Heating on and positive time | Decrement time; turn heating off at zero |

All unmentioned fields remain unchanged.

An interesting exercise here is to identify which state components each operation may modify. This anticipates both Alloy frame conditions and TLA+ `UNCHANGED`.

## 2.3. Rejected actions

I recommend explicit rejection semantics.

```text
                     Attempted action
                            │
                            ▼
                     Action enabled?
                       ╱         ╲
                     Yes          No
                      │            │
                      ▼            ▼
                   ACCEPTED     REJECTED
                      │            │
                      ▼            ▼
                 Apply effect   Preserve state
```

We should distinguish a rejected action from an accepted action that happens not to change the state.

| Scenario | Outcome | State changed? |
|---|---|:---:|
| Start with door open | Rejected | No |
| Add time when timer is full | Rejected | No |
| Tick while idle | Rejected | No |
| Close an already closed door | Accepted | No |
| Cancel an already idle, empty timer | Accepted | No |

This distinction is surprisingly valuable pedagogically.

It demonstrates why comparing only before-and-after states is insufficient to establish complete operation correctness.

# 3. E1.2 — Proposed Java architecture

I would keep the first implementation exceptionally small.

```text
microwave-java/
├── README.md
├── LICENSE
├── build.gradle.kts
├── settings.gradle.kts
├── gradlew
├── gradlew.bat
├── gradle/
│   └── wrapper/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── .../microwave/
│   │   │       ├── Door.java
│   │   │       ├── Heating.java
│   │   │       ├── Action.java
│   │   │       ├── State.java
│   │   │       ├── Outcome.java
│   │   │       ├── Transition.java
│   │   │       ├── Microwave.java
│   │   │       └── Main.java
│   │   └── resources/
│   │       └── logback.xml
│   └── test/
│       └── java/
│           └── .../microwave/
│               ├── MicrowaveTest.java
│               ├── MicrowaveProperties.java
│               └── MicrowaveHistoryTest.java
├── scenarios/
└── traces/
```

This is a conceptual layout; I would establish the package naming and build conventions from your existing Java example repositories before creating files.

## 3.1. Functional core

The heart of the entire example should be one pure function:

```text
                    State × Action
                           │
                           ▼
                       transition
                           │
                           ▼
                    Outcome × State
```

No mutable global state, real-time clock, filesystem access, logging, exceptions for ordinary rejected requests, or concurrency.

The function should be sufficiently transparent that students can compare the Java implementation with its TLA+ counterpart almost line by line.

## 3.2. Imperative shell

The application layer is responsible for everything else:

```text
              Scenario or user input
                         │
                         ▼
                  Current state
                         │
                         ▼
                 Pure transition
                         │
                         ▼
                  New observation
                         │
             ┌───────────┼───────────┐
             ▼           ▼           ▼
          Retain       Check       Record
           state      online       trace
```

Initially, I would not introduce a dependency injection container, event bus, or elaborate observer hierarchy.

We can obtain the benefits of separation of concerns with a handful of small types and standard Java functional interfaces.

# 4. E1.3 — Testing strategy

I would organize tests around a deliberate progression, consistent with Chapter 4.

## Level 1 — Individual examples

Use jqwik `@Example` methods for especially important behaviors:

- A newly initialized microwave is not heating.
- A valid Start request initiates heating.
- Opening the door stops heating.
- Closing the door does not restart heating.
- The final Tick stops heating.
- Cancel clears the timer.

## Level 2 — Table-driven tests

Use `@Data` for boundary and rejection scenarios.

| Initial door | Heating | Time | Action | Expected outcome |
|---|---|---:|---|---|
| Closed | Off | 0 | Start | Rejected |
| Open | Off | 1 | Start | Rejected |
| Closed | On | 1 | Start | Rejected |
| Closed | Off | 60 | IncTime | Rejected |
| Closed | Off | 1 | Tick | Rejected |
| Closed | Off | 1 | Start | Accepted |
| Closed | On | 1 | Tick | Accepted |

Each row should be independently reported by the test framework rather than executed through a manual loop in a single test.

## Level 3 — Stateless property-based testing

Generate states and actions and investigate general properties.

| Property | What it checks |
|---|---|
| Door safety preservation | Safe input states have door-safe successors |
| Timer bounds | Every resulting countdown is representable |
| Heating requires positive time | The transition preserves the positive-time invariant |
| Rejection preserves state | Unsuccessful requests are nonmutating |
| OpenDoor stops heating | Every opening establishes door safety |
| Cancel resets the timer | Every cancellation establishes the expected postcondition |
| CloseDoor preserves heating | Closing alone cannot restart heating |

The positive-time preservation property needs the corresponding assumption about its starting state. We should make generator domains and preconditions explicit.

## Level 4 — Stateful property-based testing

Generate finite histories beginning in either permitted initial state.

```text
Initial state
     │
     ▼
   IncTime       Check invariants
     │
     ▼
    Start        Check invariants
     │
     ▼
  OpenDoor       Check invariants
     │
     ▼
 CloseDoor       Check invariants
     │
     ▼
    Start        Check invariants
     │
     ▼
    Tick         Check invariants
```

This is where students discover why checking only the final state can conceal intermediate violations.

## Level 5 — Introduce deliberate defects

I particularly recommend retaining exactly the two safety defects from Chapter 7.

| Variant | Start guard | OpenDoor stops heating |
|---|:---:|:---:|
| Unsafe | No | No |
| Partially safe | Yes | No |
| Safe | Yes | Yes |

And one additional variant:

| Variant | Defect | Instructional purpose |
|---|---|---|
| Never heats | Rejects every Start request | Expose insufficient safety-only testing |

The never-heats implementation is important because all the safety properties might pass.

That prepares students for the non-vacuity investigations in Lean and Alloy.

The repository's default test suite should remain green. Tests demonstrating faulty behavior should explicitly establish that the chosen properties expose the intended mutation. An optional exercise can allow students to experience the original failing property and jqwik's shrinking procedure directly.

# 5. E1.4 — SLF4J and structured execution traces

Here I would make one refinement to our earlier plan.

**Use SLF4J for application logging, but do not commit to routing verification events through SLF4J until the prototype demonstrates that doing so is simpler than a dedicated trace writer.**

The two concerns have different reliability requirements.

```text
                   Java application
                          │
              ┌───────────┴───────────┐
              ▼                       ▼
      Diagnostic logging      Verification recording
              │                       │
            SLF4J               Structured events
              │                       │
           Logback                 JSON Lines
              │                       │
           Console                 Trace file
```

We might ultimately implement both outputs through Logback, but I would keep the conceptual distinction visible.

## 5.1. Shared trace schema

I suggest adopting the field names already used by the Python runtime verification chapter for the interchange representation.

| Field | Type | Meaning |
|---|---|---|
| `step` | Integer | Logical observation number |
| `action` | String | Attempted action |
| `outcome` | String | Initial, accepted, or rejected |
| `door_open` | Boolean | Observed door position |
| `command_on` | Boolean | Controller's heating command |
| `remaining` | Integer | Remaining countdown |
| `measured_on` | Optional Boolean | Independently observed or explicitly simulated heating |

A trace contains one session, begins with initialization, includes one snapshot per attempted action, and concludes with an explicit session-end record.

For the first implementation, I would omit physical timestamps. Logical step numbers suffice for the safety investigation and make the traces deterministic.

Physical timestamps can be introduced later when investigating timed requirements.

## 5.2. Recording discipline

The generator and consumer should agree on the following:

- Step numbers are consecutive.
- Every snapshot represents a coherent post-state.
- Rejected actions are recorded.
- Initialization is distinguishable from an attempted action.
- A complete session has an explicit ending.
- Missing observations do not silently become successful observations.
- Missing measurements do not default to `false`.
- Recording failures are reported to the caller.

This is the minimum necessary to make the trace a useful verification artifact.

# 6. E1.5 — `microwave-rv`

I would start with three independent monitoring concerns.

| Monitor | Question |
|---|---|
| Trace integrity | Is the observation history complete and structurally consistent? |
| Door safety | Was heating observed while the door was open? |
| Shutdown obligation | Has an observed heating episode ended, or is its obligation still pending? |

These should produce separately interpretable results.

### Example A — Normal operation

```text
Trace integrity       COMPLETE
Door safety           NO VIOLATION OBSERVED
Shutdown obligation   FULFILLED
```

### Example B — Unsafe opening

```text
Trace integrity       COMPLETE
Door safety           VIOLATION AT STEP 3
Shutdown obligation   PENDING
```

### Example C — Missing observation

```text
Trace integrity       INCOMPLETE
Door safety           NO VIOLATION IN AVAILABLE SAMPLES
Shutdown obligation   INCONCLUSIVE
```

### Example D — Missing timer progress

```text
Trace integrity       COMPLETE RECORDING
Door safety           NO VIOLATION OBSERVED
Shutdown obligation   PENDING
```

The last example should provoke an interesting discussion.

A recording can be complete as a recording and still be only a finite prefix of the behavior relevant to an eventual-shutdown claim.

That distinction connects runtime verification directly to TLA+ liveness.

# 7. E1.6 — End-to-end acceptance criteria

I would consider the initial example family successful when students can perform the following investigation without modifying infrastructure.

## The canonical investigation

```text
                  THE UNSAFE OPENING

                  Closed, off, 0
                         │
                      IncTime
                         ▼
                  Closed, off, 1
                         │
                       Start
                         ▼
                  Closed, on, 1
                         │
                     OpenDoor
                         ▼
                   Open, on, 1
                         ▲
                         │
                 Safety violation
```

| Artifact | Student activity | Expected evidence |
|---|---|---|
| Java | Execute faulty controller | Unsafe resulting state |
| jqwik | Challenge door safety | Failing input or history |
| Lean | Examine preservation | Counterexample to the faulty transition rule |
| Alloy | Request unsafe successor | Satisfying instance |
| TLC | Check reachable states | Counterexample trace |
| PyContract | Replay recorded Java execution | Violation at step 3 |

The first, second, and last rows constitute E1. The middle three belong to E2.

This would give us a meaningful end-to-end acceptance test while keeping each repository independently usable.

# 8. Recommended initial scope

To avoid overengineering, I would explicitly defer the following features.

| Feature | Decision |
|---|---|
| Graphical microwave simulator | Defer |
| Interactive command-line shell | Optional later |
| Real-time timer threads | Defer |
| Concurrent event sources | Defer |
| Physical sensor simulation | Use deterministic fixtures initially |
| Dedicated Java DbC library | Defer |
| Cross-language code generation | Avoid |
| Shared multi-repository build | Avoid |
| Automatic TLC trace conversion | Optional advanced exercise |
| Full physical timing requirements | Optional advanced exercise |

# 9. Where I would start implementation

My recommended first deliverable is a complete, independently runnable **`microwave-java` repository**, developed in three reviewable increments:

| Increment | Deliverable |
|---|---|
| **E1a** | Gradle Kotlin DSL project, immutable domain model, pure transitions, example and table-driven tests |
| **E1b** | Stateless and stateful property testing, deliberate mutations and counterexample investigations |
| **E1c** | SLF4J logging, structured execution traces, documented scenarios and acceptance tests |

Then develop `microwave-rv` against the resulting trace format.

This approach keeps the formal requirements in charge of the implementation rather than allowing logging and build infrastructure to dictate the design.

**One important organizational recommendation:** I would do this work in the separate example repository, rather than create a subdirectory inside the textbook repository. The textbook should eventually link to the finished example, not own its implementation.

We remain in Plan mode. No files or repositories have been modified. Once you have the `microwave-java` workspace ready, we can begin E1a there.