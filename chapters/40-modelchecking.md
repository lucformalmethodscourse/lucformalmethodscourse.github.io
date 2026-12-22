(chapter-modelchecking)=

# State-Machine Modeling and Model Checking

Can you measure four gallons with a three-gallon jug and a five-gallon jug? Can a microwave start heating with its door open? Can two threads each add one to a shared counter and leave it at **one**?

All three questions are about **choices over time**. The player chooses a move, the user or timer supplies an event, and the scheduler chooses which thread runs next. In a distributed system, the network can add choices of its own. Instead of programming one order of events, we describe the orders the system **permits** and ask a checker to explore their consequences.

The progression from puzzles through appliances to concurrency adapts our [FIE 2024 paper](https://arxiv.org/abs/2407.21152) and [presentation](https://figshare.com/articles/presentation/WIP_An_Engaging_Undergraduate_Intro_to_Model_Checking_in_Software_Engineering_Using_TLA_sup_sup_/27226500). In each investigation, predict a result, run the checker, read the trace, and then decide what needs to change: the model, the property, or an assumption. By the end, you'll be able to build a small state machine, distinguish reachability from safety and progress, and explain what a completed check establishes.

## Puzzles: find a path to a goal

### The water jugs

```{index}
single: water-jug problem
```

In the *Die Hard* puzzle, you have two unmarked jugs, holding three and five gallons. You can fill or empty either jug, or pour from one into the other until the source is empty or the destination is full. Can you get exactly four gallons in the large jug? Try by hand before reading on.

```{index}
single: state machine
single: ! state graph
single: ! trace
single: ! action; enabled
single: ! nondeterminism
see: state-machine modeling; state machine
```

Represent a state by `(small, big)`. From `(0, 0)`, you can reach `(3, 0)` by filling the small jug or `(0, 5)` by filling the large one. These are branches of a **state graph**. A **trace** is a path through that graph, not the graph itself. An action is **enabled** when it permits a successor from the current state. If several actions permit different successors, the model is **nondeterministic**: the specification does not pick one of them. Nondeterministic does not mean random.

### Your first TLA+ model

```{index}
single: Lamport, Leslie
```

Save this adaptation of the course's [Die Hard example](https://github.com/lucformalmethodscourse/diehard-tla), based on [Lamport's video course](https://lamport.azurewebsites.net/video/videos.html), as `Jugs.tla`.

```tla
---- MODULE Jugs ----
\* Model water levels, not the containers or the player. A pour conserves water.
EXTENDS Naturals
VARIABLES small, big

Vars == <<small, big>>
Init == /\ small = 0
        /\ big = 0

\* Filling and emptying change just the chosen jug.
SetSmall(level) == /\ small' = level
                   /\ UNCHANGED big
SetBig(level) == /\ big' = level
                 /\ UNCHANGED small

\* Transfer as much as possible, limited by supply and free space.
Min(a, b) == IF a <= b THEN a ELSE b
PourSmallToBig ==
  LET amount == Min(small, 5 - big) IN
    /\ small' = small - amount
    /\ big' = big + amount
PourBigToSmall ==
  LET amount == Min(big, 3 - small) IN
    /\ big' = big - amount
    /\ small' = small + amount

Next == \/ SetSmall(3)
        \/ SetSmall(0)
        \/ SetBig(5)
        \/ SetBig(0)
        \/ PourSmallToBig
        \/ PourBigToSmall

Spec == Init /\ [][Next]_Vars
TypeOK == small \in 0..3 /\ big \in 0..5
\* Deliberately false if a solution is reachable.
Unsolved == big # 4
====
```

```{index}
single: ! TLA+; initial predicate (`Init`)
single: TLA+; next-state relation (`Next`)
single: ! TLA+; primed variable
single: TLA+; specification (`Spec`)
single: ! TLA+; unchanged variable (`UNCHANGED`)
single: ! stuttering
```

`Init` describes the starting state. A prime refers to the **next** state, as in {ref}`chapter-specification`. `big' = big + amount` is a constraint, not an assignment. The two `/\` clauses in a pour must hold together: neither jug is updated first. `UNCHANGED` says explicitly which values are preserved. `\/` lets any listed action explain the step. Finally, `[][Next]_Vars` says that every step either satisfies `Next` or leaves the whole tuple unchanged. We'll see why these unchanged, or *stuttering*, steps matter when we ask about progress.

### Give TLC a question to answer

```{index}
single: TLA+
single: TLC
single: TLC; configuration
single: TLC; invariant checking
seealso: TLA+; TLC
```

**TLA+** is the language; **TLC** is the checker. The `.tla` file describes behaviors and defines properties. The `.cfg` file selects the behavior specification, assigns any model constants, and says which properties to check. Defining an invariant in TLA+ does not ask TLC to check it.

Save this as `Jugs.cfg` alongside `Jugs.tla`:

```cfg
SPECIFICATION Spec
INVARIANTS TypeOK Unsolved
```

Get `tla2tools.jar` from the [official TLA+ releases](https://github.com/tlaplus/tlaplus/releases). With Java available and the JAR in the same directory, run:

```sh
java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC -workers 1 -config Jugs.cfg Jugs.tla
```

```{index}
single: model checking
single: exhaustive exploration
see: model checker; model checking
seealso: model checking; TLC
```

The worked runs in this chapter used TLC 2.19 (`tla2tools.jar` from release v1.7.4). You can also open the module in VS Code with the [TLA+ extension](https://github.com/tlaplus/vscode-tlaplus) and run TLC with the matching configuration. Use exhaustive model checking for these experiments, not simulation: simulation can show you a trace, but sampling isn't an exhaustive search.

```{index}
single: model checking; goal search
single: TLC; counterexample trace
single: water-jug problem; invariant inversion
```

**If TLC reports `Invariant Unsolved is violated`, you've solved the puzzle.** Read the states from the beginning and infer each move from the changed values. TLC labels each state after the first with the action that reached it. Before looking at [the partial state graph](#fig-jugs-reachability), predict which first moves are legal and mark the one your trace takes. A solution is this six-move path:

| Move | Small | Big |
|---|---:|---:|
| Start with empty jugs | 0 | 0 |
| Fill big | 0 | 5 |
| Pour big into small | 3 | 2 |
| Empty small | 0 | 2 |
| Pour big into small | 2 | 0 |
| Fill big | 2 | 5 |
| Pour big into small | 3 | 4 |

```{code} text
:label: fig-jugs-reachability
:caption: First moves and one successful jug trace

Legal first moves:
                     (0, 0)
                    /      \
             Fill small   Fill big
                  /          \
              (3, 0)        (0, 5)

Six-move witness (starts by filling the big jug):
    (0,0) ──▶ (0,5) ──▶ (3,2) ──▶ (0,2)
                                     │
                                     ▼
              (3,4) ◀── (2,5) ◀── (2,0)
```

A partial state graph and one witness. Filling the small jug is also a legal first move, but it is not part of the witness shown here. Other states and transitions are omitted.

```{index}
single: model checking; state-space exploration
single: reachability; witness
single: TLC; distinct states
single: TLC; states generated
```

Like a `run` witness in Alloy, this trace establishes **possibility**, not a guarantee that every choice solves the puzzle. There are at most $4 \times 6 = 24$ candidate states. Can both jugs end a move partially full? Make a second configuration with only `TypeOK` to explore the entire graph. Compare **states generated** (which can include repeats) with **distinct states found**, and explain why an early goal violation need not enumerate every reachable state.

### Group lab: River crossing

Use the course's [farmer, fox, goose, and beans model](https://github.com/lucformalmethodscourse/rivercrossing-tla), or start with four bank positions and write your own. The farmer can cross alone or take one passenger who's on the same bank. Without the farmer, the fox can't be left with the goose, nor the goose with the beans.

1. Allow only crossings whose **destination state** is safe. Negate the goal that everyone is across and use its violation as a solution witness.
2. Instead allow every physically possible crossing. Check the safety rule as an invariant and explain the shortest unsafe trace you find. Why would the first model hide this trace?

Submit both configurations and explain how changing `Next` changed the question. For a puzzle that introduces a finite resource, try the [bridge and flashlight](https://github.com/lucformalmethodscourse/rivercrossing-tla); for a different state representation, try [Towers of Hanoi](https://github.com/lucformalmethodscourse/hanoisimple-tla).

## Event-based systems: one second in the life of a microwave

In a puzzle we look for one good path. In an appliance we don't get to choose which button the user presses or when they open the door. **A single bad path is now the bug.** This is the microwave from the {ref}`chapter-overview` and the central case study of the FIE presentation.

### Choose the state and the events

```{index}
single: event-based system
single: state machine; event
```

The model records `door` (open or closed), `radiation` (heating on or off), and `timeRemaining` (zero through 60 in the reachable model). Initially either door position is permitted, heating is off, and the timer is zero.

```{code} text
:label: fig-microwave-abstraction
:caption: From physical observations to an abstract state

       Physical system                  Abstract state

    ┌─────────────────────┐
    │ ┌───────────┐ ┌───┐ │
    │ │           │ │ 1 │─┼────────── timeRemaining = 1
    │ │  Heating  │ └───┘ │
    │ │           │───────┼────────── radiation = ON
    │ └───────────┘       │
    └──────┬──────────────┘
           └───────────────────────── door = CLOSED
```

Three observations represented in one illustrative state during heating. This is not an initial state. Adapted from Figure 1 of the [FIE 2024 paper](https://arxiv.org/abs/2407.21152).

(microwave-modeling-boundaries)=
#### Modeling boundaries

The discrete state keeps distinctions we need to reason about controller actions. It does not reproduce the physical appliance.

| Physical aspect | In the model | What the model leaves open |
|---|---|---|
| Door and latch motion | `OPEN` or `CLOSED` | Intermediate positions, sensor bounce, and reporting delay |
| Heating mechanism | `ON` or `OFF` | Delay or failure between a command and its physical effect |
| Clock and countdown | `Tick` and a bounded integer | Drift, delayed or missed ticks, and subsecond timing |
| Food temperature | Not represented | How fast or how evenly the food heats |

If `OpenDoor` changes both the door and heating values in one model step, what would let us conclude that the physical appliance stops emitting energy as soon as the latch starts moving? The model gives no duration to the transition and cannot distinguish a shutoff command from a measured effect. To make a physical timing claim, first say which two events bound the delay, then decide what to measure. See {ref}`chapter-rtverification` for what can be learned from those observations.

**Try it:** Pick an omission from the table. Give one requirement for which the omission is reasonable and one for which you would need a richer model or additional measurements.

| Event | Source | Intended effect |
|---|---|---|
| `IncTime` | User | Add one second while off, up to the limit |
| `Start` | User | Turn on with positive time and, in the repaired model, a closed door |
| `Cancel` | User | Turn off and clear the timer |
| `OpenDoor` | User | Open the door and, in the repaired model, turn off in the same step |
| `CloseDoor` | User | Close the door without changing the timer or heating |
| `Tick` | Timer | Decrement while heating and turn off at zero |

Use the [complete course model and its six configurations](https://github.com/lucformalmethodscourse/microwave-tla/tree/518153353184d259bbc917216c86801f931ddac8). Keep the filenames. Substitute `Microwave.tla` and each `.cfg` name in the TLC command above, or use the [course notebook](https://figshare.com/articles/software/TLA_Model_Checking_in_Colab_Microwave_Oven_WIP_/27122916) as a companion. The same module is used throughout: configuration flags select the two safety repairs independently.

**Predict the next state.** With the door closed, heat on, and one second left, which fields should `Tick` change? Read the action in `Microwave.tla` before comparing with [the countdown step](#fig-microwave-countdown).

```{code} text
:label: fig-microwave-countdown
:caption: The final countdown tick

┌──────────────┐                 ┌──────────────┐
│ Door: Closed │                 │ Door: Closed │
│ Heat: On     │ ──── Tick ────▶ │ Heat: Off    │
│ Time: 1      │                 │ Time: 0      │
└──────────────┘                 └──────────────┘
```

The final `Tick` reaches zero and turns heat off without changing the door. Adapted from Figure 4 of the [FIE 2024 paper](https://arxiv.org/abs/2407.21152).

In `Tick`, heating must be on and the next timer value must be one less and nonnegative. This one successful scenario helps validate the action, but says nothing about a different sequence of events.

### Predict, check, repair, repeat

Run the configurations in order. Before reading the results below, write down what each change should establish:

1. **Check the property.** Would `TypeOK` reject an open door and active heating if both values are individually legal? Write the condition that should rule out their combination.
2. **Repair the model.** After guarding `Start`, can an action other than `Start` still lead to the same unsafe state? Predict the first bad transition and compare it with TLC's trace.
3. **Check progress.** With both door-safety repairs enabled, what prevents the system from staying in a safe heating state forever? Predict whether that answer changes when the configuration assumes weak fairness of `Tick`.

Use these configuration files in the same order as the rows below:

```text
Microwave.cfg
Microwave_1_Checked.cfg
Microwave_2_PartiallySafe.cfg
Microwave_3_Safe.cfg
Microwave_4_Stuttering.cfg
Microwave_5_Live.cfg
```

| Run | What changed? | Observed TLC result |
|---|---|---|
| Baseline | Select `TypeOK`, neither repair enabled | No error; door safety wasn't checked |
| 1. Checked | Also check `DoorSafety` | `Start` with door open violates it |
| 2. PartiallySafe | Guard `Start` with a closed door | Opening the door while heating still violates it |
| 3. Safe | Also turn heat off in `OpenDoor` | Door safety holds in this finite model |
| 4. Stuttering | Also check `HeatLiveness` | Heating can continue forever |
| 5. Live | Check the same properties under `FairSpec` | Both properties hold in this finite model under weak fairness of `Tick` |

```{index}
single: invariant; type invariant
single: invariant; violation
single: microwave controller; door safety
single: model checking; safety
```

For the first run, `open`, `on`, and `1` are individually legal values. **The combination is the problem.** The TLA+ version of the [door-safety property](#prop-door-safety-condition) is `DoorSafety == door = OPEN => radiation = OFF`. Checking it as an [invariant](#def-invariant) exposes the missing start guard. Before you run the next configuration, predict the alternative way to reach the same unsafe combination.

| Action | Unsafe Start: door / heat / time | Unsafe opening: door / heat / time |
|---|---|---|
| Initial | Open / off / 0 | Closed / off / 0 |
| Add time | Open / off / 1 | Closed / off / 1 |
| Start | **Open / on / 1** | Closed / on / 1 |
| Open door | — | **Open / on / 1** |

```{code} text
:label: fig-microwave-unsafe-start
:caption: First door-safety counterexample

┌──────────────┐                 ┌──────────────┐
│ Door: Open   │                 │ Door: Open   │
│ Heat: Off    │ ─── Start ────▶ │ Heat: On     │
│ Time: 1      │                 │ Time: 1      │
└──────────────┘                 └──────────────┘
                                    UNSAFE
```

Last step of the first safety counterexample. A guard on `Start` can rule out this step. Adapted from Figure 5 of the [FIE 2024 paper](https://arxiv.org/abs/2407.21152).

```{code} text
:label: fig-microwave-unsafe-opening
:caption: Second door-safety counterexample

┌──────────────┐                ┌──────────────┐
│ Door: Closed │                │ Door: Open   │
│ Heat: On     │ ── OpenDoor ─▶ │ Heat: On     │
│ Time: 1      │                │ Time: 1      │
└──────────────┘                └──────────────┘
                                    UNSAFE
```

Last step of the second safety counterexample. Guarding `Start` does not change the effect of `OpenDoor`. Adapted from Figure 6 of the [FIE 2024 paper](https://arxiv.org/abs/2407.21152).

```{index}
single: atomicity
single: microwave controller; door interlock
```

The first repair excludes one trace, not every violation. The second makes opening the door and stopping heat atomic in the **model**. Compare {ref}`chapter-theoremproving`: Lean checks an induction argument over the timer-free model's permitted actions; TLC explores the reachable graph of this finite timed-countdown abstraction. Neither establishes that real sensors, hardware, and controller code enforce an atomic transition.

For a usefulness check, copy `Microwave_3_Safe.cfg`, keep its checks, and add `NeverHeats == radiation = OFF` to a scratch copy of the module before `====`. List `NeverHeats` as an additional invariant. The intentional violation witnesses a reachable heating state, just as `closedHeatingIsReachable` did in Lean. An oven that never starts would otherwise pass both the door check and the eventual-shutoff property.

### Safety is not progress

```{index}
single: stuttering; liveness counterexample
single: TLC; liveness checking
```

The fifth run reaches a state with the door closed, heat on, and one second left. TLC reports **Stuttering**: the last state repeats forever. This isn't a deadlock; a `Tick` is available. This behavior just never takes it. Every state in the trace satisfies the door invariant, but the timer never reaches zero.

```{code} text
:label: fig-microwave-stuttering
:caption: The repeating behavior and the untaken tick

         ┌── Stutter forever ───┐
         ▼                      │
    [Closed / On / 1 s] ────────┘
         ·
         · Tick enabled, never taken
         ▼
    [Closed / Off / 0 s]
```

The solid loop is the repeating tail of the liveness counterexample; the dotted arrow is an enabled alternative, not part of that behavior. Adapted from Figure 7 of the [FIE 2024 paper](https://arxiv.org/abs/2407.21152).

| TLA+ | Read it as |
|---|---|
| `[]P` | `P` holds at every state of the behavior |
| `<>P` | `P` holds now or at some later state |
| `P ~> Q` | Whenever `P` holds, `Q` holds then or eventually afterward |
| `[]<>P` versus `<>[]P` | `P` recurs indefinitely versus `P` eventually holds forever |

```{index}
single: liveness; counterexample
single: microwave controller; eventual shutoff
single: safety; liveness distinction
single: temporal operator
single: temporal operator; always
single: temporal operator; eventually
single: temporal operator; leads to
single: trace; repeating tail
see: temporal logic; temporal operator
```

The obligation is `radiation = ON ~> radiation = OFF`. The course module wraps that expression in an extra `[]`; `~>` already imposes the obligation at every point. In a **safety** counterexample, a finite prefix suffices to demonstrate the harm. In a **liveness** counterexample, the finite report represents an infinite behavior (a self-loop, or a prefix followed by a longer loop). Reading “Back to state …” as a restart instead of a loop would miss the violation.

```{index}
single: fairness
single: ! fairness; weak fairness
single: TLA+; weak fairness (`WF`)
see: weak fairness; fairness
seealso: fairness; liveness
```

In the sixth run, `FairSpec == Spec /\ WF_vars(Tick)` adds weak fairness for `Tick`.

:::{proof:definition} Weak fairness
:label: def-weak-fairness

An action is **weakly fair** if a state-changing occurrence of it cannot be postponed forever while it is continuously enabled.
:::

```{index}
single: liveness; fairness assumption
```

This doesn't ban stuttering or promise any deadline. If heating never stops, `Tick` stays enabled, each tick reduces the remaining time, and users cannot add time while heating. Those facts together make perpetual heating impossible in this model. Fairness is an assumption about admitted behaviors, not a feature TLC adds to the controller.

```{tip} Audit the proposal: Justify the fairness assumption
Suppose an AI assistant suggests adding weak fairness for `Tick` after seeing the stuttering counterexample. No controller action changed. Which behaviors did the new assumption exclude? What would you need to know about the clock and scheduler to justify excluding them?

Now predict whether the same fairness assumption still ensures shutdown if users can add time during heating. In a scratch copy, remove only the `radiation = OFF` guard from `IncTime` and use `Microwave_5_Live.cfg` unchanged.
```

The liveness check now fails even though door safety is still checked. With heat on and the door closed, alternating `IncTime` and `Tick` between one and two seconds is a fair infinite behavior that never shuts off. The clock still works; the environment can undo the progress it makes.

### Replay the microwave counterexamples in Java

```{index}
single: microwave controller; counterexample replay
```

Run `unsafe-start.txt` and `unsafe-opening.txt` from the [Java companion](https://github.com/lucformalmethodscourse/microwave-java). With `--partially-safe`, Start is rejected if the door is already open, but opening it while heating still violates **MW1** and **MW4**. With `--safe`, both interlocks work. Java starts with a closed door and allows up to 99 seconds rather than 60; a rejected input is observable in Java (**MW9**) but does not correspond to taking a disabled TLA+ action. No ticks in manual mode illustrates stalled progress (**MW12**). The autonomous scheduler attempts to deliver ticks; this is neither proof of weak fairness nor a deadline guarantee. In {ref}`chapter-rtverification` you'll replay a trace of the opening fault.

### Design lab: Ticket vending and an alarm controller

For a guided extension, design a ticket machine with two destinations, different dollar fares, bounded deposits, and finite ticket inventories. Use functions from destinations to fares and counts. Specify three events: deposit a dollar, purchase a ticket (only when stock and credit suffice), or cancel. A sale retains only the fare and returns excess credit; a cancel returns all credit. Start with atomic purchase and cancellation, and make disabled choices explicit.

If unsold tickets are worth 20 dollars of monies, the bank has \$5, and a passenger deposits \$2, does the total amount of money **inside** the machine stay fixed? No. If the \$2 credit is kept separate from earned revenue, selling a \$2 ticket changes the inventory value to \$18 and the bank to \$7. Propose a conservation invariant, specify what each account means, and find a successful sale and a cancellation before trusting the invariant. The [course vending example](https://github.com/lucformalmethodscourse/vendingmachine-tla) is another starting point for modeling events; don't assume it implements this ticket contract.

For a medical-device-inspired exercise, distinguish an active fault from acknowledgment of its alarm. Model `RaiseFault`, `Acknowledge`, and `ClearFault`. Can a button press silence an unresolved fault? Can an alarm remain unacknowledged forever? Explain which assumptions concern the operator. This is an abstract exercise in event logic, not evidence about a real device.

## Concurrent systems: can two increments add up to one?

```{index}
single: concurrency
single: atomicity; read-modify-write operation
seealso: concurrency; atomicity
```

A shared counter starts at zero. Two threads each increment it once. If each increment is atomic, the answer after both finish is two. But what if the scheduler can switch threads between reading and writing? Draw each thread's control flow as `fetch → store → done`. Each thread has a private snapshot; `shared` belongs to both. The global next step can come from **any** enabled thread.

Save this adaptation of the [course concurrency example](https://github.com/lucformalmethodscourse/simpleconcurrency-tla) as `LostUpdate.tla`.

```tla
---- MODULE LostUpdate ----
\* Each thread increments once. Mode selects the modeled atomicity boundary.
EXTENDS Naturals
CONSTANT Mode
VARIABLES shared, pc, snapshot, owner

Threads == {"A", "B"}
Free == "free"
Vars == <<shared, pc, snapshot, owner>>

Init == /\ shared = 0
        /\ pc = [t \in Threads |-> "fetch"]
        /\ snapshot = [t \in Threads |-> 0]
        /\ owner = Free

\* In locked mode the read and lock acquisition are one modeled step.
Fetch(t) ==
  /\ pc[t] = "fetch"
  /\ (Mode = "locked" => owner = Free)
  /\ owner' = IF Mode = "locked" THEN t ELSE owner
  /\ snapshot' = [snapshot EXCEPT ![t] = shared]
  /\ pc' = [pc EXCEPT ![t] = "store"]
  /\ UNCHANGED shared

\* Use the earlier snapshot, not a fresh read. Release the lock with the write.
Store(t) ==
  /\ pc[t] = "store"
  /\ (Mode = "locked" => owner = t)
  /\ shared' = snapshot[t] + 1
  /\ pc' = [pc EXCEPT ![t] = "done"]
  /\ owner' = Free
  /\ UNCHANGED snapshot

\* Alternative design: no other thread can run between this read and write.
AtomicIncrement(t) ==
  /\ pc[t] = "fetch"
  /\ shared' = shared + 1
  /\ pc' = [pc EXCEPT ![t] = "done"]
  /\ UNCHANGED <<snapshot, owner>>

AllDone == \A t \in Threads : pc[t] = "done"
\* Only a completed run may idle explicitly; do not mask nonterminal deadlocks.
Finish == AllDone /\ UNCHANGED Vars
Work == \E t \in Threads :
  IF Mode = "atomic" THEN AtomicIncrement(t) ELSE Fetch(t) \/ Store(t)
Next == Work \/ Finish
Spec == Init /\ [][Next]_Vars
FairSpec == Spec /\ WF_Vars(Work)

TypeOK == /\ shared \in 0..2
          /\ pc \in [Threads -> {"fetch", "store", "done"}]
          /\ snapshot \in [Threads -> 0..2]
          /\ owner \in Threads \cup {Free}
FinalValue == AllDone => shared = 2
Exclusive == \A t \in Threads : pc[t] = "store" => owner = t
Terminates == <>AllDone
====
```

Save as `LostUpdate.cfg`:

```cfg
CONSTANT Mode = "split"
SPECIFICATION Spec
INVARIANTS TypeOK FinalValue
```

```{index}
single: concurrency; interleaving
single: concurrency; lost update
```

`[pc EXCEPT ![t] = "store"]` means the function `pc` with only thread `t`'s entry replaced. **Predict:** If both threads execute `Fetch` before either executes `Store`, what does the second store write? Run TLC and compare the action order with [this interleaving](#fig-lost-update).

```{code} text
:label: fig-lost-update
:caption: A lost update with two threads

Thread A          Shared counter          Thread B
                        0
Fetch: save 0 ◀─────────┤
                        ├─────────▶ Fetch: save 0
Store: 0 + 1 ──────────▶│
                        1
                        │◀───────── Store: 0 + 1
                        1

              Actual: 1      Expected: 2
```

One failing schedule in split mode, read from top to bottom. Each row with an arrow is one atomic `Fetch` or `Store`, not a request–response exchange.

```{index}
single: locking
single: concurrency; mutual exclusion
```

Both threads finish and neither does the wrong arithmetic. The second write uses an old snapshot instead of incrementing the current value. Which step would the lock prevent? A stress test might hit this schedule; the modeled invariant asks whether **any** allowed schedule hits it.

| Experiment (keep `TypeOK`) | What TLC shows |
|---|---|
| Run as written (`"split"`) | `FinalValue` fails after both threads finish |
| Change `Mode` to `"atomic"` | `FinalValue` holds with an atomic increment |
| Change `Mode` to `"locked"` and add `Exclusive` to `INVARIANTS` | `FinalValue` and lock ownership hold; two threads cannot both be between fetch and store |
| Keep locked mode, add `PROPERTY Terminates` with `SPECIFICATION Spec` | Both invariants hold on the nonprogress trace, but termination fails |
| With that property, switch to `SPECIFICATION FairSpec` | Termination holds as well |

```{index}
single: correctness; partial
single: liveness; termination
single: ! deadlock
seealso: deadlock; liveness
```

We keep **correct if finished** separate from **eventually finishes**. Here some `Work` step is available until both finish, and each such step moves one thread closer to done. Global weak fairness is sufficient for *this finite one-shot workload*. It doesn't guarantee per-thread progress for a repeating workload in which one thread can run forever while another waits. `Finish` admits an intentional terminal self-loop; omitting it can make TLC report a deadlock at normal completion. A nonterminal deadlock is a different problem: no ordinary action has a successor. As a lab, model two threads acquiring two locks in opposite orders. Look for the trace where both hold one lock and neither can acquire the other.

```{index}
single: concurrency; state-space growth
```

The jugs had 24 candidate states. With $n$ threads and three control locations there are $3^n$ candidate control-location combinations alone (over half a million for 12 threads), before counting snapshots, locks, or shared data. Not all combinations are reachable. Start with two participants to expose the interference, then increase the bound and report what was checked rather than extrapolating from it.

### Group lab: A concurrent bounded print buffer

Build on the queue from {ref}`chapter-testing` and {ref}`chapter-specification`. Use two workstations, two printers, a capacity-two sequence, and finitely many distinct job IDs. Model submitting, a printer starting the oldest queued job, and a printer completing its job. First make each operation atomic; only refine to a circular array or split the operations when investigating what those atomicity assumptions hide.

- Check capacity and account for every submitted ID in **exactly one** of the queued, in-progress, and completed groups. A count alone could miss losing one job and duplicating another.
- Find a useful trace with overlapping work on both printers. Include a trace that fills the buffer and later drains it. What assumption makes a blocked producer try again?
- Don't use “the queue eventually becomes empty” as termination: it's empty initially. Require all expected jobs to have been submitted and completed, the queue empty, and neither printer busy. Check this separately from conservation, and justify the fairness assumptions you use.

## Distributed systems: what if the acknowledgment is lost?

```{index}
single: distributed system
single: retry protocol
single: retry protocol; acknowledgment loss
```

A sender transmits message `M`. The receiver delivers it and sends an acknowledgment. If the acknowledgment is lost, the sender retries. The receiver sees `M` again: is it new work or another copy of work already done? Unlike a thread reading shared memory, the sender can't inspect the receiver's private delivery record.

Save as `Retry.tla`. This stop-and-wait toy has **one logical message** and at most one transmission or acknowledgment in flight. The phase represents the model's channel and sender state together. The receiver uses its own record only to suppress duplicate delivery. `deliveries = 2` stands for “at least twice,” which keeps the space finite without hiding the first violation.

```tla
---- MODULE Retry ----
\* Check delivery safety separately from progress on lossy data and ACK paths.
EXTENDS Naturals
CONSTANT Deduplicate
VARIABLES phase, deliveries

Vars == <<phase, deliveries>>
Init == phase = "ready" /\ deliveries = 0

\* Initial send and retry use the same logical message ID.
Send == /\ phase = "ready"
        /\ phase' = "data"
        /\ UNCHANGED deliveries

\* Accept the data and emit an ACK even if this copy was already delivered.
Receive ==
  /\ phase = "data"
  /\ phase' = "ack"
  /\ deliveries' = IF deliveries = 0 THEN 1
                   ELSE IF Deduplicate THEN deliveries ELSE 2

\* A lost data packet or ACK lets the sender retry after a modeled timeout.
Lose == /\ phase \in {"data", "ack"}
        /\ phase' = "ready"
        /\ UNCHANGED deliveries

AcceptAck == /\ phase = "ack"
             /\ phase' = "done"
             /\ UNCHANGED deliveries
Finish == phase = "done" /\ UNCHANGED Vars

Next == Send \/ Receive \/ Lose \/ AcceptAck \/ Finish
Spec == Init /\ [][Next]_Vars
RetrySpec == Spec /\ WF_Vars(Send) /\ WF_Vars(Receive \/ Lose)

TypeOK == phase \in {"ready", "data", "ack", "done"} /\ deliveries \in 0..2
NoDuplicates == deliveries <= 1
AckIsSound == phase = "done" => deliveries > 0
EventuallyDelivered == <>(deliveries > 0)
====
```

Save as `Retry.cfg`:

```cfg
CONSTANT Deduplicate = FALSE
SPECIFICATION Spec
INVARIANTS TypeOK NoDuplicates AckIsSound
```

**Predict:** After the receiver delivers the data, can a lost packet cause the same message to be delivered again? Which packet would have to be lost? Run TLC and compare with [the retry trace](#fig-retry-duplicate).

```{code} text
:label: fig-retry-duplicate
:caption: Duplicate delivery after a lost acknowledgment

Step  Action    Effect
────  ────────  ──────────────────────────────
 1    Send      Send data M
 2    Receive   Deliver M; emit ACK
 3    Lose      Lose the ACK, not the data
 4    Send      Retry the same data M
 5    Receive   Deliver M again; emit ACK
                └─ duplicate delivery
```

Deduplication is off. Each `Receive` delivers data and emits an acknowledgment in the same modeled step.

```{index}
single: distributed system; message deduplication
single: retry protocol; duplicate delivery
```

Losing **the acknowledgment**, not the data, causes the duplicate. Rerun with `Deduplicate = TRUE`: the invariants hold. The repair depends on remembering that this ID was already delivered and acknowledging a retry even when the application doesn't see it twice. It says nothing about order among different messages or what happens if a receiver forgets its record after a crash. Does ruling out duplicates also rule out never delivering a message at all?

```{index}
single: assumption; channel behavior
single: fairness; limitations
single: retry protocol; eventual delivery
```

Now keep deduplication on, select `SPECIFICATION RetrySpec`, and add `PROPERTY EventuallyDelivered`. Even when the sender must retry and the data packet can't sit in flight forever, TLC can cycle through `Send → Lose` forever without receiving anything. Weak fairness doesn't turn an intermittently available delivery into a required success. An assumption that successful delivery isn't postponed forever under repeated retries is a **channel assumption**, not a repair to deduplication. For a larger protocol with multiple messages and explicit assumptions about channels, see [Alternating Bit](https://github.com/tlaplus/Examples/tree/master/specifications/SpecifyingSystems/TLC) in *Specifying Systems*. For a COMP 435 project, explore how a participant failure affects progress but need not invalidate agreement in the public [two-phase commit model](https://github.com/tlaplus/Examples/tree/master/specifications/transaction_commit).

## Read the result, not just the status

| TLC result | What to inspect |
|---|---|
| Completed, no error | Confirm initial states were generated, the queue of unexplored states is empty, and the properties you meant to check were selected. For example, `Microwave_3_Safe.cfg` reported 182 distinct reachable states and zero left on the queue. |
| Invariant violated | Find the first bad state and the action that reached it. Decide whether it's an actual fault in the design, an omission in the model, or an incorrectly stated property. A deliberately false invariant can also be a witness query. |
| Temporal property violated | Identify the pending obligation and follow the back edge or stuttering tail. Which actions remain enabled, and which fairness assumptions apply? An empty search queue alone doesn't mean the temporal check passed. |
| Deadlock | Ask whether this is intended completion, a modeled blockage, or an omitted action. Don't disable deadlock checking just to turn a red result green. |
| Interrupted or out of resources | The search isn't complete. Record the limit, then decide which dimensions can be abstracted without hiding the behavior of interest. |

```{index}
single: model checking; interpretation of results
```

**Report the evidence.** For each lab, submit the module and configuration, your prediction, a trace or completion summary, and an explanation of what the result means. Name the artifact, selected properties, model bounds, and assumptions. Confirm the model permits the useful behavior you intended, not just that the undesirable behavior was absent. A finite state graph can represent arbitrarily long behaviors by looping; a completed check is exhaustive **for that configured model**, not a guarantee about larger instances, real-time deadlines, or the implementation.

(practice-and-further-reading)=
## Practice

1. **Puzzle:** Replace the jug capacities by two and four. Can you reach three gallons? Compare the completed check with a simple parity argument that doesn't enumerate states.
2. **Fairness:** Make a cyclic counter over `0..5` with one increment-or-wrap action. Check `[]<>(count = 5)` with and without weak fairness of that action. Explain why `<>(count = 5)` is a weaker property.
3. **Concurrency:** Extend `LostUpdate` to three threads; update `TypeOK` and the final-value property. Compare distinct reachable-state counts and explain which modeled action can be interrupted in each version.
4. **Distribution:** Give messages multiple IDs. Which old acknowledgment could now be mistaken for a new one? State what a receiver must remember and define a property that distinguishes acknowledgment of the right message from delivery of any message.

## Where we go next

In {ref}`chapter-rtverification`, we'll turn from behaviors a **model** permits to events a **running system** exposes. A sensor delay or a missed timer tick may be absent from the model but visible in a trace. And on a finite observation, “heating hasn't stopped yet” may be a pending obligation, not evidence that it will never stop. The distinction between a violated rule and an unfinished observation matters just as much there.

## Further reading

- **Leslie Lamport, [*Specifying Systems*](https://lamport.azurewebsites.net/tla/book.html).** Read the chapter on liveness and fairness alongside the microwave trace that stutters without taking `Tick`.
- **[The TLA+ Video Course](https://lamport.azurewebsites.net/video/videos.html).** Use the lectures on the Die Hard water-jug example to compare a fresh specification with the one you checked in this chapter.
- **[Public TLA+ examples](https://github.com/tlaplus/Examples).** Pick a concurrent or distributed model and identify which properties its TLC configuration actually checks.
- **[Course example repositories](https://github.com/lucformalmethodscourse).** Start with a model from the chapter and change one bound or progress assumption at a time. Record which result changes and why.