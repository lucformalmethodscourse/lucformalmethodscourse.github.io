(chapter-specification)=

# Relational Modeling and Analysis

Two processes both claim the same resource. The specification says that a process may own several resources. It never says how many processes may own the **same** resource. There is no implementation yet, but there is already a bug to investigate.

```{index}
single: relational modeling
seealso: relational modeling; Alloy
```

In {ref}`chapter-theoremproving`, you constructed a proof that a conclusion follows from assumptions. Here you'll ask a complementary question: **what do these assumptions permit?** A good specification admits at least one instance, permits the scenarios we want, and excludes the ones we don't. Those are three different questions. You'll use Alloy 6 to answer them for a resource manager, a dependency graph, and a bounded queue.

## Can two processes own the same resource?

```{index}
single: ! ownership relation
single: instance; relational model
```

A schema tells us that processes own resources, but the arrow alone might leave the multiplicities unstated. In a relational model, `owns` is a set of ordered pairs, a subset of $Process \times Resource$ (see {ref}`chapter-logic`). Consider these pairs:

| Process | Resource |
|---|---|
| P1 | R1 |
| P1 | R2 |
| P2 | R2 |

Before comparing the table with [the schema and instance](#fig-ownership-schema), predict which two arrows together violate exclusive ownership. Would either arrow be problematic on its own?

```{code} text
:label: fig-ownership-schema
:caption: Ownership schema and instance

Schema

    Process ───── owns ─────▶ Resource


Instance

    P1 ─────────────────────▶ R1
     │
     └──────────────────────▶ R2
                               ▲
    P2 ────────────────────────┘
```

```{index}
single: ! ownership relation; exclusivity
```

The schema gives the types of the two endpoints. In the instance, each arrow is one pair from the table; neither arrow into R2 violates exclusive ownership on its own, but the two arrows together do. Exclusive doesn't mean mandatory: a resource may have no owner.

### Run the model before you check it

```{index}
single: Alloy
single: Alloy Analyzer
single: satisfiability; empty instance
see: Alloy 6; Alloy
seealso: Alloy; relational modeling
seealso: Alloy Analyzer; bounded analysis
```

Open the [Alloy Analyzer](https://alloytools.org/download.html) and save this block as `ownership.als`. The chapter has three standalone models; the two shorter ownership experiments below are additions to scratch copies, not standalone files. The commands were checked with **Alloy 6.2.0**. These models use Alloy 6 features (`var` relations and temporal `always`/`eventually`) that are **not supported by Alloy 5**. If you download the Analyzer, make sure you get Alloy 6 or later.

```alloy
// Resource ownership: the association starts out unrestricted in both directions.
sig Resource {}
sig Process { owns: set Resource }

/** A resource may be unowned, but it cannot have two owners. */
pred exclusiveOwnership {
  all resource: Resource | lone resource.~owns
}

/** Does exclusive ownership follow from the declarations alone? */
assert Exclusive { exclusiveOwnership }

// First ask whether the declarations admit anything; then ask for a useful example.
anyOwnership: run {} for 3
showOwnership: run { some owns } for 3 but exactly 2 Process, exactly 2 Resource
oneProcess: check Exclusive for 3 but exactly 1 Process, exactly 1 Resource
twoProcesses: check Exclusive for 3 but exactly 2 Process, exactly 1 Resource
showShared: run { not exclusiveOwnership } for 3 but exactly 2 Process, exactly 1 Resource
showFree: run { some owns and (some resource: Resource | no resource.~owns) }
  for 3 but exactly 2 Process, exactly 2 Resource
```

1. Select `anyOwnership` in the **Execute** menu. The empty braces add no condition to the search. An instance with zero processes and zero resources is legal here. If the Visualizer shows no domain objects, that can still be a successful result: **an empty instance is not the same as no instance**.
2. Select `showOwnership`. Find the two `Process` atoms and the two `Resource` atoms; each `owns` arrow represents one ordered pair. If an unconnected atom is hidden in the graph view, inspect the instance as text or a table. Ask for another instance. Which arrows changed? Which signature sizes stayed fixed? These are examples of what the description permits, not runs of an operating system.
3. Predict the results of `oneProcess` and `twoProcesses` before executing them. Both check `Exclusive`; only the scope changes.

```{index}
single: ! Alloy; signature (`sig`)
single: ! Alloy; field
single: Alloy; multiplicity
single: Alloy; relational navigation
single: ! relation; inverse
```

A **signature** (`sig`) declares a set of atoms, and a **field** declares a relation. `owns: set Resource` lets each process own zero or more resources. Changing `set` to `lone` would constrain the number of resources **per process**, not the number of processes **per resource**. To count owners, reverse the arrows with `~owns`, then use join (`.`) to follow those reversed arrows from `resource`. `lone resource.~owns` says that the resulting set contains at most one atom. Compare `one` (exactly one) and `some` (at least one).

Predict which of [the four ownership instances](#fig-ownership-multiplicity) would disappear if you changed `set Resource` to `lone Resource`. Would that change eliminate the shared-resource counterexample?

```{code} text
:label: fig-ownership-multiplicity
:caption: Four ownership instances

A. Empty relation     B. Separate owners
   P1       R1           P1 ─────▶ R1
   P2       R2           P2 ─────▶ R2

C. One owner, two     D. One shared resource
   P1 ─────▶ R1          P1 ─────▶ R1
    └──────▶ R2          P2 ────────┘
   P2                             R2
```

```{index}
single: ownership relation; multiplicity
```

All four instances have the same atoms. Exclusive ownership accepts A, B, and C but rejects D. The field declaration `owns: lone Resource` would instead reject C and still allow D: it counts outgoing arrows from each process, not incoming arrows to each resource.

| Experiment | Result | What to look for |
|---|---|---|
| `showOwnership` | Instance | At least one ownership arrow |
| `Exclusive` with one process and one resource | No counterexample | There aren't two processes to share a resource |
| `Exclusive` with two processes and one resource | Counterexample | Two arrows into the same resource |
| `showShared` | Instance | The same kind of violation, requested directly |

Now add `fact { exclusiveOwnership }` in a scratch copy. The two-process check no longer finds a counterexample, `showShared` finds no instance, and `showFree` still finds a configuration with both a held resource and a free one. It makes sense to put exclusive ownership in a *static* specification if it's a rule for which configurations are legal. But checking it afterward only confirms what you've required. To ask whether a resource **manager maintains** the rule, you'd have to model the manager's operations and check what they permit, rather than exclude bad states up front.

## What did the analyzer establish?

```{index}
single: ! Alloy; assertion (`assert`)
single: ! Alloy; fact (`fact`)
single: ! Alloy; predicate (`pred`)
single: model; assumption
```

Read a `fact` as an assumption about the model. A `pred` names a formula; it doesn't impose that formula just by being defined. An `assert` states something you expect to follow.

:::{proof:definition} Alloy scope

A **scope** limits which instances the Analyzer searches, for example by bounding the number of atoms of each signature. Temporal commands can also bound the number of steps in the trace representation.
:::

```{index}
single: Alloy; checking (`check`)
single: Alloy; instance generation (`run`)
single: bounded analysis
single: bounded analysis; interpretation of results
single: counterexample; bounded search
single: relational modeling; witness search
seealso: bounded analysis; small-scope hypothesis
```

If $M$ describes the model, $D$ a desired scenario, and $P$ a required property, the three questions lead to three searches:

| Question | Search for an instance satisfying | Alloy command | If the completed search finds none |
|---|---|---|---|
| Is the specification satisfiable? | $M$ | `run {}` | No legal instance in scope |
| Does it permit this desired scenario? | $M ∧ D$ | `run` with the scenario | No witness for that scenario in scope |
| Does it rule out violations of the property? | $M ∧ \neg P$ | `check` the assertion | No counterexample in scope |

:::{proof:remark} Scope of a successful check
:label: rem-alloy-check-scope

A completed check that finds no counterexample rules out violations only within the chosen scope. It does not establish that the facts admit an instance there. A timeout is not a completed search.
:::

```{index}
single: ! inconsistency; specification
single: ! overconstrained specification
single: ! underconstrained specification
```

A specification is **inconsistent** if nothing satisfies it. It is **overconstrained** if it rules out a scenario we wanted and **underconstrained** if it allows a violation we meant to forbid. The same specification can be too restrictive in one respect and too permissive in another.

### Does the specification have a model?

Open a fresh scratch copy of `ownership.als` and append the block below. The three facts apply to the **same** configuration: there is at least one resource, every resource has an owner, and all resources start unowned. Before running the commands, predict whether two opposing assertions can both come back with no counterexample.

```alloy
// Intentionally inconsistent: diagnose the requirements before trusting the checks.
fact ResourceExists { some Resource }
fact OwnershipRequired { all resource: Resource | some resource.~owns }
fact StartsUnowned { no owns }

/** Opposing claims about whether any ownership link exists. */
assert NoOwnership { no owns }
assert SomeOwnership { some owns }

check NoOwnership for 3
check SomeOwnership for 3
```

```{index}
single: vacuous satisfaction
single: vacuous satisfaction; inconsistent assumptions
see: vacuity; vacuous satisfaction
seealso: vacuous satisfaction; satisfiability
```

Rerun `anyOwnership`, then run both new checks. The `run` finds **no instance**, and both checks find **no counterexample**. A check can only report a violation in a legal instance, and these facts leave it none to examine. This is *vacuous satisfaction*: the implication “if the facts hold, then the assertion holds” has no case in which its premise is true. The ownership requirement can also be vacuous in a **legal** instance: remove only `ResourceExists` and Alloy can find a configuration with no resources. Then “every resource has an owner” is true because there is no resource to check. Keep these failure modes separate: one has no legal instance; the other has an instance but not the one we intended.

```{tip} Audit the proposal: Ask for an intended instance
Suppose an AI-drafted variant of `ownership.als` finds no counterexample to `Exclusive`. Before accepting that result, ask whether it can describe a resource with an owner. In a scratch copy of the original model, add a fact requiring `no owns`. Predict what `anyOwnership`, `showOwnership`, and `twoProcesses` will report, then run them at their stated scopes. Which result exposes the missing behavior?

Unlike a contradiction, a model that forbids all ownership can still have legal configurations. A passing check of exclusivity cannot tell you whether any of those configurations has an owner.
```

### Could the scope itself be too small?

```{index}
single: satisfiability
single: satisfiability; scope limitation
single: satisfiability; witness
```

An instance demonstrates satisfiability. No instance found means only that the completed search found none **within its bounds**. In another fresh copy of `ownership.als`, add the following experiment:

```alloy
// Inventory requirement: compare two bounds without changing the specification.
fact MinimumInventory {
  #Resource >= 3
  #Process >= 2
}

tooFewResources: run {} for 3 but 2 Process, 2 Resource
enoughResources: run {} for 3 but 2 Process, 3 Resource
```

The first search finds no instance; the second finds one. The requirement didn't change. The first scope couldn't represent three resources. In the contradiction experiment, by contrast, once a resource exists it must be both owned and unowned; adding atoms cannot resolve that conflict.

```{index}
single: Alloy; scope
single: ! Alloy; exact scope
single: ! small-scope hypothesis
```

`for 3` provides a default upper bound for the example's object signatures; `exactly 2 Process` requires two process atoms instead of allowing up to two. The one-process result wasn't evidence that we'd repaired the design: we'd made the two-owner scenario impossible **by the scope alone**. The practical idea behind the *small-scope hypothesis* is that many mistakes have small witnesses, not that all mistakes do. One reason bounds matter is that each possible ownership pair can be represented by a Boolean choice. With three processes and two resources there are six such choices, or $2^6 = 64$ candidate ownership relations before applying constraints. The analyzer uses SAT solving rather than showing you those candidates one by one.

## Case study: Can a dependency graph develop a cycle?

Imagine adding build dependencies one at a time. The arrow `Compile → GenerateSources` means Compile needs GenerateSources to finish first. If GenerateSources in turn needs ReadSchema, then Compile needs ReadSchema indirectly. An edge back from ReadSchema to Compile makes the build impossible to schedule. Can a rule that approves one edge at a time prevent that?

```{index}
single: build dependency graph; direct dependency
single: build dependency graph; transitive dependency
single: closure; transitive
single: closure; reflexive transitive
single: reachability; direct edge versus path
```

`task.needs` follows one edge by relational join. `task.^needs` follows one **or more** edges; `task.*needs` also includes the zero-edge path from the task to itself. Try both on [the three-task chain from Chapter 3](#fig-relation-closures). Which expression can you use to detect a cycle by asking whether a task reaches itself?

This is the distinction behind the relay theorem in {ref}`chapter-theoremproving`: direct edges need not be transitive, but reachability by nonempty paths is. Here we construct reachability from the edges instead of assuming that the direct-edge relation is transitive.

### Give the graph a history

You can either edit one local `dependencies.als` file through all three stages below, or use the [buildsystem-alloy companion](https://github.com/lucformalmethodscourse/buildsystem-alloy), which packages each stage separately (`models/unrestricted.als`, `models/no_self_edges.als`, and `models/dependencies.als`) with `make check-all` for headless verification and `make gui MODEL=unrestricted` for the Analyzer. Start with unrestricted addition; you'll edit the operation twice, leaving the assertion alone.

```alloy
// The same tasks persist; only their direct dependencies change.
sig Task { var needs: set Task }

/** Add one dependency without discarding any existing edges. */
pred addDependency[task, prerequisite: Task] {
  needs' = needs + (task -> prerequisite)
}

/** A build configuration may go unchanged for a step. */
pred stay { needs' = needs }

fact GraphBehavior {
  no needs
  always (stay or (some task, prerequisite: Task | addDependency[task, prerequisite]))
}

/** No reachable state contains a path of positive length back to its origin. */
assert Acyclic { always (no task: Task | task in task.^needs) }

oneTask: check Acyclic for 3 but exactly 1 Task, 3 steps
twoTasks: check Acyclic for 3 but exactly 2 Task, 4 steps
largerGraph: check Acyclic for 4 but 4 Task, 6 steps

// Demand two different tasks with the same prerequisite, to rule out a frozen graph.
showSharing: run {
  eventually (some disj left, right, common: Task | common in left.needs & right.needs)
} for 3 but exactly 3 Task, 4 steps

// The last task must be reachable from the first without a direct edge.
showChain: run {
  eventually (some disj first, middle, last: Task |
    middle in first.needs and last in middle.needs and last not in first.needs)
} for 3 but exactly 3 Task, 4 steps
```

```{index}
single: ! Alloy; mutable relation (`var`)
single: relational modeling; temporal extension
single: temporal operator; always
single: temporal operator; next state
```

`var` lets `needs` change; without it the relation would be fixed. `no needs` constrains the initial state. `always` applies a condition in every state, including the initial state. `needs'` denotes the value of `needs` in the next state. The equality is not an assignment: it specifies which pairs of consecutive states count as an addition. `task -> prerequisite` is a singleton relation, and `+` here is union. `stay` explicitly permits no change, including after there are no more new edges to add.

```{index}
single: ! Alloy; trace length
single: trace; repeating tail
```

The Visualizer displays a finite sequence of states with a loop from the last one back to a displayed state, representing an infinite trace. Follow the arrows between successive graph states until the first violation. The loop isn't a dependency edge; it's a transition in the **trace**. The `4 steps` bound covers traces with one to four transitions in that finite representation, counting the loop-closing transition as well. It is separate from the number of `Task` atoms.

### Break it, repair it, and try to break it again

Use [the proposed dependency](#fig-dependency-cycle) to predict why testing that the endpoints differ is insufficient. As you try the repairs, explain why the guard uses `*needs` while the assertion uses `^needs`.

```{code} text
:label: fig-dependency-cycle
:caption: A dependency that would close a cycle

    Compile ──▶ GenerateSources ──▶ ReadSchema
       ▲                                │
       └──────── proposed edge ─────────┘
```

```{index}
single: build dependency graph; cycle prevention
single: cycle; dependency graph
```

Arrows point from a task to its prerequisite. Compile already reaches ReadSchema through GenerateSources. The proposed return edge is not part of the current relation; adding it would close the cycle.

1. **Unrestricted addition.** Run the one-task check. The empty initial graph can acquire `A → A`. This is a real counterexample, but the obvious repair isn't enough.
2. **Reject direct self-dependencies.** Add `task != prerequisite` as a separate line in `addDependency`. Rerun the one-task check and then the two-task check. The latter can start empty, add `A → B`, then add `B → A`. Each addition is legal under the new rule, but the resulting cycle violates the assertion.
3. **Reject the edge that closes a path.** Replace the inequality with `task not in prerequisite.*needs`. If `prerequisite` can already reach `task`, adding `task → prerequisite` creates a cycle. Including the zero-length path also rejects `task → task`; using `^` in this guard would miss that case. Rerun the checks and both `run` commands.

| Version | Companion model | Command scope | Result to explain |
|---|---|---|---|
| Unrestricted | `unrestricted.als` | 1 task, 3 steps | Self-loop counterexample |
| No self-edges | `no_self_edges.als` | 1 task, 3 steps | No counterexample |
| No self-edges | `no_self_edges.als` | 2 tasks, 4 steps | Two-task cycle |
| Reachability guard | `dependencies.als` | Up to 4 tasks, 6 steps | No counterexample in the completed searches |
| Reachability guard | `dependencies.als` | 3 tasks, 4 steps | `showChain` and `showSharing` each find a witness |

```{index}
single: vacuous satisfaction; unreachable behavior
```

Notice what changed: an **operation**, not the assertion. To see why the witness queries matter, try changing the transition fact to `always stay`. A graph that stays empty is still a legal trace, and the acyclicity check still finds no counterexample. But neither `showChain` nor `showSharing` finds a witness. This model is satisfiable yet overconstrained: we wanted a dependency manager that could add edges, not just one that never creates cycles. That is the relational counterpart of a microwave that satisfies door safety by never heating, or a queue that preserves its contents by rejecting every offer—each requires positive witnesses to rule out vacuity.

## Extended example: Specify the bounded FIFO queue

```{index}
single: bounded FIFO queue; relational specification
single: sequence; FIFO queue
```

In {ref}`chapter-testing`, a Java queue of capacity three accepts offers while there is room and rejects an offer to a full queue without changing it. Polling removes and returns the oldest item, or returns no item when empty. Here we specify that contract without choosing a Java representation. A set would confuse `[7, 9]`, `[9, 7]`, and `[7, 7, 9]`: they all give the same set of values. A sequence distinguishes positions, even when two positions hold the same item.

Save the following as `bounded_queue.als`. An `Item` is an abstract value: it can stand for `7` or `9`, but the model does no arithmetic on items. `Accepted` and `Rejected` represent the boolean result of `offer`; `none` represents the empty result of `poll`. These are operation parameters, not a separate stored log. The queries describe the results of the operations they ask for.

```alloy
// Abstract queue: the contents record occurrences in FIFO order, not a Java layout.
sig Item {}
abstract sig OfferResult {}
one sig Accepted, Rejected extends OfferResult {}
one sig Queue { var contents: seq Item }

/** With room, append and succeed. At capacity, reject without changing contents. */
pred offer[item: Item, result: OfferResult] {
  let current = Queue.contents, nextContents = Queue.contents' | {
    (#current < 3 and result = Accepted and nextContents = current.add[item])
    or
    (#current >= 3 and result = Rejected and nextContents = current)
  }
}

/** Return and remove the first occurrence; an empty poll has no item to return. */
pred poll[result: lone Item] {
  let current = Queue.contents, nextContents = Queue.contents' | {
    (some current and result = current.first and nextContents = current.rest)
    or
    (no current and no result and nextContents = current)
  }
}

/** Allow idle steps so a finite client history can have an unchanged suffix. */
pred idle { Queue.contents' = Queue.contents }

fact QueueBehavior {
  no Queue.contents
  always (idle or poll[none] or (some item: Item | poll[item])
    or (some item: Item, result: OfferResult | offer[item, result]))
}

assert Capacity { always (#Queue.contents <= 3) }

assert RejectedOfferKeepsContents {
  always (all item: Item | offer[item, Rejected] implies Queue.contents' = Queue.contents)
}

assert EmptyPollReturnsNoItem {
  always (no Queue.contents implies (no item: Item | poll[item]))
}

/** Starting empty, two successful offers followed by two nonempty polls are FIFO. */
assert TwoItemFIFO {
  all disj older, newer: Item |
    (offer[older, Accepted]; offer[newer, Accepted];
      (some item: Item | poll[item]); (some item: Item | poll[item]))
    implies after after (poll[older]; poll[newer])
}

check Capacity for 4 but 4 Item, 4 Int, 4 seq, 6 steps
check RejectedOfferKeepsContents for 4 but 4 Item, 4 Int, 4 seq, 6 steps
check EmptyPollReturnsNoItem for 4 but 4 Item, 4 Int, 4 seq, 6 steps
check TwoItemFIFO for 4 but exactly 2 Item, 4 Int, 4 seq, 6 steps

showEmptyPoll: run { poll[none] } for 4 but 1 Item, 4 Int, 4 seq, 2 steps

showOrderedPolls: run {
  some disj older, newer: Item |
    (offer[older, Accepted]; offer[newer, Accepted]; poll[older]; poll[newer])
} for 4 but exactly 2 Item, 4 Int, 4 seq, 6 steps

showDuplicate: run {
  some item: Item |
    (offer[item, Accepted]; offer[item, Accepted]; poll[item]; poll[item]; no Queue.contents)
} for 4 but exactly 1 Item, 4 Int, 4 seq, 6 steps

showFullHistory: run {
  some disj oldest, second, third, extra: Item |
    (offer[oldest, Accepted]; offer[second, Accepted]; offer[third, Accepted];
     offer[extra, Rejected]; poll[oldest]; poll[second]; poll[third]; poll[none])
} for 4 but exactly 4 Item, 4 Int, 4 seq, 10 steps
```

```{index}
single: ! frame condition
single: bounded FIFO queue; empty removal
single: bounded FIFO queue; full-queue rejection
single: operation; state preservation
```

Read `offer` as two contracts. When there is space the result must be `Accepted` and the sequence must grow at the tail. When full, the result must be `Rejected` **and** the sequence must be unchanged. That equality is a *frame condition*: it says what the operation leaves unchanged. Merely returning failure doesn't imply it. `poll` distinguishes an empty result from a successful removal, and its empty branch also has a frame condition. The `;` operator moves to the next state for the next formula: `p; q` means `p` now and `q` after one transition. The two `after`s in `TwoItemFIFO` reach the first poll after the two offers. The assertion checks that particular shape of history; it isn't a general FIFO theorem for all histories.

```{index}
single: Alloy; cardinality
single: ! Alloy; integer scope
single: Alloy; sequence
single: bounded FIFO queue; capacity
```

`#current` counts index–item pairs, so it counts both occurrences in `[7, 7]`. `4 Int` is a four-bit signed integer scope, and `4 seq` allows sequences of length up to four. Neither sets the queue's capacity; the contract sets it to **three**. If the sequence scope were three, the analyzer couldn't show a fourth item even if the offer guard were wrong.

```{index}
single: bounded FIFO queue; duplicate item
single: bounded FIFO queue; FIFO ordering
single: bounded FIFO queue; operation history
```

All four checks find no counterexample in their stated scopes, and all four `run` commands find instances. `showEmptyPoll` already establishes that the model permits a history; `showFullHistory` shows something an always-empty queue could not do: fill, reject an extra offer, and drain in order. In that trace, rename the four distinct atoms to `7`, `9`, `2`, and `4` in offer order. At the fourth offer the sequence remains `[7, 9, 2]`. The later polls return `7`, `9`, `2`, then no item, just as in the testing chapter. Follow the loop arrow if the final empty poll doesn't get a new panel: an empty-to-empty transition can loop back to the same state. `showDuplicate` needs only **one** item atom to describe two queued occurrences.

Before following [the full queue history](#fig-bounded-fifo-history), suppose the fourth offer returns `Rejected` but replaces the oldest item. Which property fails even though the queue still holds exactly three items?

```{code} text
:label: fig-bounded-fifo-history
:caption: A bounded FIFO queue history

Step  Operation   Contents (front at left)  Result
────  ─────────   ────────────────────────  ─────────────
  0   initial     [ · ][ · ][ · ]
  1   offer(7)    [ 7 ][ · ][ · ]             Accepted
  2   offer(9)    [ 7 ][ 9 ][ · ]             Accepted
  3   offer(2)    [ 7 ][ 9 ][ 2 ] ┐           Accepted
  4   offer(4)    [ 7 ][ 9 ][ 2 ] ┘ same      Rejected
  5   poll()      [ 9 ][ 2 ][ · ]             7
  6   poll()      [ 2 ][ · ][ · ]             9
  7   poll()      [ · ][ · ][ · ] ┐           2
  8   poll()      [ · ][ · ][ · ] ┘ same      none
```

One finite prefix of `showFullHistory`, with item atoms named `7`, `9`, `2`, and `4`. The cells show logical sequence positions, not physical storage. A rejected offer, an empty poll, or an idle step can leave the contents unchanged; contents alone do not identify the operation.

Try three independent mutations in scratch copies; restore the original after each experiment:

| Change | Which check exposes it? | What to look for |
|---|---|---|
| Offer accepts at `#current <= 3` and rejects at `#current > 3` | `Capacity` | Four offers succeed without an intervening poll |
| Drop `and nextContents = current` from the rejected-offer branch only | `RejectedOfferKeepsContents` | A full queue rejects an offer but its contents can change |
| Replace `current.first` and `current.rest` with `current.last` and `current.butlast` | `TwoItemFIFO` | Two distinct items are returned in reverse order |

The Java tests execute an implementation. These queries explore a specification. Agreement on familiar histories is useful evidence that you modeled the intended contract, but neither the bounded checks nor the Java tests prove general correspondence between the specification and the implementation. In {ref}`the runtime verification chapter <queue-model-to-test>`, you will turn the `showFullHistory` witness into a concrete test.

## What did we learn about the design?

| Approach | Artifact | What a result tells you |
|---|---|---|
| Property-based testing | Code and generated inputs or histories | A failing execution exposes a mismatch with a test property; passing trials don't cover every execution |
| Interactive theorem proving | Formal statement, assumptions, and proof | A checked proof establishes the formal statement under its assumptions; a rejected tactic is not a counterexample |
| Bounded relational analysis | Relations, constraints, and permitted behaviors | A counterexample shows what the model fails to rule out; no counterexample rules out violations only in the completed scope |

The same habit applies beyond Alloy. In {ref}`chapter-theoremproving`, `closedHeatingIsReachable` is a witness that the microwave model actually permits heating with the door closed. The safety proof alone wouldn't tell us that. In any module, ask: **What artifact was analyzed? What property was stated? Which assumptions and bounds mattered? What remains unchecked?** For the dependency manager, we checked acyclicity of a modeled graph, not whether real build tools obey the guarded operation or whether a build eventually completes.

## Practice

1. **Read the arrows.** Add mandatory exclusive ownership instead of optional exclusive ownership. Before running anything, identify which ownership witness this should rule out. Can one process still own two resources?
2. **Change only the scope.** Find the smallest object counts that expose two owners. Explain why increasing only the number of resources can't fix the one-process experiment.
3. **Diagnose an inconsistency.** Keep the requirements that resources exist and start unowned. Which remaining fact conflicts with them? In a scratch copy, repair the specification so resources can be acquired later without allowing two simultaneous owners. If you stay with a static model, state which part of “later” your repair cannot yet express. Use a `run` for the all-free configuration and explain what additional witness you'd want from a behavioral model.
4. **Revisit the relay.** Draw a three-task graph where the relay conclusion fails for direct edges. Explain which hypothesis of the Lean theorem fails, then repeat the argument using `^needs`.
5. **Break a repair.** Change the graph guard from `*needs` to `^needs`. Predict the shortest bad history and choose a scope that can display it. Then write a witness query that tells a useful model apart from one that can only stay put.
6. **Check a different queue history.** Ask for an offer, a poll, another offer of the same item, and a second poll. How does the trace differ from `showDuplicate`? Remove the frame condition from the empty `poll` branch and design a check that detects the change.
7. **Model a new domain.** For a package manager, model dependency and conflict relations. Can two packages each be installed on their own, yet have no legal joint installation? For a sensor network, which single link failures can disconnect a chosen node? For either, name a witness you want to retain when you strengthen the constraints.
8. **COMP 435 extension: circular wait.** Model processes, exclusive ownership, and outstanding requests. Find a circular wait, then state what assumptions about blocking, release, and alternative resources would be necessary to call that instance a deadlock.

## Where we go next

The dependency manager can stay forever without adding an edge. That's compatible with acyclicity, which says nothing about progress. In {ref}`chapter-modelchecking`, we'll return to the microwave and separate “the door never opens while heating” from “once heating starts, it eventually stops.” Alloy 6 can express temporal properties too; the next module puts state machines, progress, and fairness at the center of the investigation.

## Further reading

- **[*Practical Alloy*](https://practicalalloy.github.io/).** Compare the structural and behavioral modeling chapters. What must change in a static ownership model before it can describe acquisition and release?
- **[Alloy language reference](https://alloytools.org/spec.html).** Use the sections on multiplicity and commands to check exactly what a declaration permits and what a scope bounds.
- **[Alloy 6 guide](https://alloytools.org/alloy6.html).** Read about mutable relations and temporal operators before extending the dependency or queue models with a progress property.