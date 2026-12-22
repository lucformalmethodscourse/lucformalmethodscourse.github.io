(chapter-theoremproving)=

# Interactive Theorem Proving

Suppose a passing test suite has never seen a microwave heat with the door open. Could one more sequence of button presses prove that it never will? The {ref}`chapter-testing` explains why testing selected histories cannot answer that question. Here we'll take a different approach: give a reason that applies no matter how many steps the model takes, and have a proof assistant check the argument.

```{index}
single: ! interactive theorem proving
single: ! automated theorem proving
single: theorem proving; interactive
single: theorem proving; automated
single: proof assistant
see: ITP; interactive theorem proving
seealso: interactive theorem proving; Lean
```

In **interactive theorem proving**, you guide the construction of a proof. The proof assistant keeps track of the facts you can use and the goals still to be shown, and checks the finished proof. In **automated theorem proving**, the tool searches for a proof with less step-by-step guidance. The two approaches can work together: you can choose the overall argument and let automation handle routine steps.

```{index}
single: Lean
see: Lean 4; Lean
seealso: Lean; proof assistant
```

In this course, we use **Lean**, a programming language and proof assistant. The examples use Lean's syntax, but the skills transfer: read the goal, identify the assumptions that matter, and break the argument into steps you can justify.

By the end of this chapter, you should be able to read a Lean goal, build a proof one step at a time, and prove a safety invariant by induction. Just as importantly, you should be able to say **which system the proof is about** and **which assumptions make it work**.

## Your first proof: read the goal before choosing a tactic

Use the [official Lean setup guide](https://lean-lang.org/install/) to install Lean and the Lean 4 extension for VS Code. Put the examples in a `.lean` file and open it in VS Code. The examples use only Lean core; they were checked with Lean 4.36.0. You can also check the file from a terminal with `lean YourFile.lean`. Use the editor's InfoView for the interactive part: move the cursor through a proof to see how the current goal and its local context change.

Lean represents the [propositions introduced in Foundations](#def-logic-proposition) as types.

```{index}
single: ! proposition; type interpretation
single: ! proof term
single: Lean; proposition (`Prop`)
single: Lean; proof term
```

:::{proof:definition} Propositions and proofs in Lean

In Lean, a **proposition** is a type in `Prop`, and a **proof** of that proposition is a term of that type.
:::

```{index}
single: implication
single: modus ponens
single: ! Lean; tactic
single: tactic; proof construction
```

If you have a proof of {math}`P → Q` and a proof of `P`, applying the first to the second gives a proof of `Q`. This is the modus ponens rule from {ref}`chapter-logic`, expressed as function application. A `by` block uses *tactics* to build a proof term; Lean's kernel checks the resulting term. The tactics aren't additional premises of the theorem.

```lean
/-! First proof: expose the assumptions of an implication and apply modus ponens. -/

/-- A proof of the premise and a proof of the implication yield the conclusion. -/
theorem applyImplication (P Q : Prop) : (P → Q) → P → Q := by
  intro hRule hPremise                   -- Name the assumptions in order; the goal is now Q.
  have hConclusion : Q := hRule hPremise -- hRule takes a proof of P and gives a proof of Q.
  exact hConclusion                     -- Use the named proof of Q to close the goal.
```

```{index}
single: proof state
single: interactive theorem proving; proof state
single: Lean; tactic `intro`
```

After `intro`, the important part of the goal display looks like this:

```text
P Q : Prop
hRule : P → Q
hPremise : P
⊢ Q
```

```{index}
single: ! Lean; goal
single: ! Lean; local context
single: Lean; tactic `have`
```

Above {math}`⊢` is what you may use; after {math}`⊢` is what you still owe. After `have`, the display looks like this:

```text
P Q : Prop
hRule : P → Q
hPremise : P
hConclusion : Q
⊢ Q
```

`hConclusion : Q` says that `hConclusion` is a proof of `Q`. The goal is still `Q`: `have` adds the proof to the local context, but doesn't use it to close the goal. Move the cursor to the end of `exact hConclusion` and check that no goals remain.

```{index}
single: Lean; tactic `exact`
```

Try temporarily replacing the last line with `exact hPremise`. Even though `hConclusion` is available, `exact` checks the term you give it. `hPremise` has type `P`, but the goal requires `Q`. Restore `exact hConclusion` and check that no goals remain. A failed tactic tells you that this proof step doesn't work; it doesn't tell you that the theorem is false.

Before following [the proof-state changes](#fig-proof-state-evolution), predict what still appears after {math}`⊢` immediately after `have`. Why doesn't the new fact close that goal on its own?

```{code} text
:label: fig-proof-state-evolution
:caption: How the proof state changes

0  Before intro
   P Q : Prop
   ⊢ (P → Q) → P → Q

1  intro hRule hPremise
   hRule    : P → Q
   hPremise : P
   ───────────────────
   ⊢ Q

2  have hConclusion : Q := hRule hPremise
   hRule       : P → Q
   hPremise    : P
 + hConclusion : Q          NEW FACT
   ───────────────────
   ⊢ Q                      SAME GOAL

3  exact hConclusion
   No goals remain
```

A simplified InfoView sequence. After `intro`, the diagram omits the unchanged declarations of `P` and `Q`.

Once you can read the three steps, you can replace the last two with `exact hRule hPremise`. Unlike `intro hRule hPremise`, which takes two names, `exact hRule hPremise` takes **one term**: the result of applying `hRule` to `hPremise`. It's the same proof of `Q`, supplied directly instead of given a name first.

The [official guide to tactics](https://lean-lang.org/theorem_proving_in_lean4/Tactics/) covers more tools for working with goals. For now, it's more useful to predict what a tactic will do than to memorize a long list.

## Make the assumption visible

```{index}
single: assumption
single: assumption; proof hypothesis
single: transitivity
single: reachability; direct edge versus path
```

Suppose `Reaches a b` means there is a path from `a` to `b`. If paths can be joined, and the relay reaches the destination, then a source that cannot reach the destination cannot reach the relay either. The important assumption is *transitivity*: `Reaches` might mean paths of any length, but if it meant only direct links, the same argument would not work.

```lean
/-! A reachability argument with an explicit transitivity hypothesis. -/

/-- If reaching the relay would imply reaching the destination, the relay is unreachable too. -/
theorem cannotReachRelay {Node : Type} (Reaches : Node → Node → Prop)
    (trans : ∀ a b c, Reaches a b → Reaches b c → Reaches a c)
    (source relay destination : Node) (noDestination : ¬ Reaches source destination)
    (relayReachesDestination : Reaches relay destination) : ¬ Reaches source relay := by
  intro sourceReachesRelay        -- To prove a negation, assume its operand and aim for False.
  have joined := trans source relay destination sourceReachesRelay relayReachesDestination
                                  -- The two paths give the forbidden source-to-destination path.
  exact noDestination joined     -- Apply the negation to the path proof to close the False goal.
```

Here {math}`∀ a b c` says the rule applies to arbitrary nodes, and `have` names an intermediate proof. The theorem **uses** transitivity; it doesn't prove that a particular graph model has it. To see why that matters, draw a graph with direct edges from source to relay and relay to destination, but no direct edge from source to destination. With “reaches” interpreted as “has a direct edge to,” the proposed conclusion is false.

In [the two interpretations](#fig-relay-transitivity), which hypothesis cannot be supplied for the direct-edge relation? Compare [the closure construction](#fig-relation-closures) and [the Alloy dependency example](#fig-dependency-cycle): both distinguish the given edges from paths built by joining them.

```{code} text
:label: fig-relay-transitivity
:caption: Reachability by paths versus direct edges

A. Reachability by paths

         Assume           Given
   Source ──────▶ Relay ──────▶ Destination
      └·····························▲
      Derived by transitivity; forbidden by noDestination

B. Direct edges only

   Source ──────▶ Relay ──────▶ Destination
   No direct edge from Source to Destination.
```

In A, `trans` joins the temporary assumption with the given path; `noDestination` rules out the result. In B, the direct-edge relation fails the transitivity hypothesis. It refutes the claim without that hypothesis, not the Lean theorem as stated.

## Case study: prove the microwave invariant

```{index}
single: microwave controller; door safety
single: microwave controller; model abstraction
```

In Foundations we proved by hand that [door safety is an invariant](#prop-microwave-door-safety). Now we'll check that argument in Lean. A state records whether the door is open and whether heating is on. Initially, either door position is allowed and heating is off. Start requires a closed door; Open door switches heating off in the *same modeled step*. We leave the timer and physical hardware out of this abstraction.

```{index}
single: reachable state; representable state
```

There is a deliberate modeling choice here: `State` can represent an unsafe combination. We do **not** take safety as a constraint on the type of states or as an assumption on every transition. Instead, we prove that the initial states and permitted transitions cannot lead to that combination.

```{index}
single: Lean; inductive proposition
single: transition relation
single: ! reachability; inductive definition
single: induction; reachability derivation
single: microwave controller; reachable state
```

`Step before after` is a proposition: its constructors are the allowed ways of deriving a transition. `Reachable state` has two constructors: one for an initial state and one for extending an existing history. A proof of reachability is therefore evidence of a finite history, and induction on that proof is the machine-checked counterpart of induction on the number of steps. See the [Lean guide to inductive types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/) for the general pattern.

```{index}
single: microwave controller; invariant proof
single: induction; invariant proof
single: invariant; initialization
single: invariant; preservation
single: Lean; tactic `induction`
single: Lean; tactic `simp`
```

Before reading the proof script or consulting [the proof structure](#fig-microwave-proof-structure), predict which transition would make preservation fail without `safeBefore`. Where does the `next` case get that evidence? If you add a `Step` constructor, which proof needs a new case? Compare [the generic induction obligations](#fig-invariant-induction) in Foundations.

```lean
/-! A timer-free microwave model: no reachable state has an open door and active heating.
The model uses Lean core and treats opening the door and stopping heat as one transition. -/

namespace Microwave

/-- The two observations needed for door safety; unsafe combinations are representable. -/
structure State where
  doorOpen : Bool
  heating : Bool

/-- An open door requires heating to be off. An idle oven is allowed with either door position. -/
def Safe (state : State) : Prop :=
  state.doorOpen = true → state.heating = false

/-- Permitted atomic updates. Start requires a closed door; Open door also stops heating. -/
inductive Step : State → State → Prop where
  | start (heating : Bool) : Step ⟨false, heating⟩ ⟨false, true⟩
  | openDoor (state : State) : Step state ⟨true, false⟩
  | closeDoor (state : State) : Step state ⟨false, state.heating⟩
  | cancel (state : State) : Step state ⟨state.doorOpen, false⟩
  | stay (state : State) : Step state state

/-- An initial state is reachable in zero steps; a permitted step extends a finite history. -/
inductive Reachable : State → Prop where
  | initial (doorOpen : Bool) : Reachable ⟨doorOpen, false⟩
  | next {before after : State} : Reachable before → Step before after → Reachable after

/-- Any permitted step from a safe state has a safe successor. -/
theorem stepPreservesSafety {before after : State}
    (step : Step before after) (safeBefore : Safe before) : Safe after := by
  cases step with                 -- Replace the general step with one case per transition rule.
  | start heating =>               -- The successor's door is closed.
    simp [Safe]                    -- The open-door premise reduces to false.
  | openDoor state =>              -- The successor's door is open, but heating is off.
    simp [Safe]                    -- The required heating equality reduces to false = false.
  | closeDoor state =>             -- Closing the door need not change heating.
    simp [Safe]                    -- The open-door premise reduces to false.
  | cancel state =>                -- Either door position is possible after Cancel.
    simp [Safe]                    -- Heating is off regardless of the premise.
  | stay state =>                  -- Nothing changed, so the old safety fact is still relevant.
    exact safeBefore               -- The original and successor safety goals are identical.

/-- Door safety holds after any finite permitted history from an initial state. -/
theorem reachableIsSafe {state : State} (history : Reachable state) : Safe state := by
  induction history with           -- Use the two rules by which reachability can be derived.
  | initial doorOpen =>            -- The history has length zero.
    simp [Safe]                    -- Both initial door positions have heating off.
  | next previous step ih =>       -- The induction hypothesis gives safety before the last step.
    exact stepPreservesSafety step ih -- Reuse the preservation theorem for that step.

/-- A witness that this model can actually reach a heating state with the door closed. -/
theorem closedHeatingIsReachable : Reachable ⟨false, true⟩ :=
  Reachable.next (Reachable.initial false) (Step.start false)

end Microwave
```

```{code} text
:label: fig-microwave-proof-structure
:caption: From one safe step to every reachable state

A. WHY ONE STEP PRESERVES SAFETY
   Safe(s′): if the door is open, heating is off.

   Transition        Why safe?          Lean
   ───────────────── ────────────────── ───────────
   start, closeDoor  Premise is false   simp [Safe]
                     (door closed)
   openDoor, cancel  Conclusion holds   simp [Safe]
                     (heating off)
   stay              Same state         safeBefore

B. WHY EVERY REACHABLE STATE IS SAFE
   initial: Heating is off for either door position.

   next:    s₀ ── ··· ──▶ s ─── last step ───▶ s′

            step : Step s s′       ih : Safe s
            ──────────────────────────────────
                         Safe s′
                by stepPreservesSafety

            exact stepPreservesSafety step ih
```

```{index}
single: proof; case analysis
single: induction; inductive hypothesis
```

Four actions establish safety directly from the successor's fields. Inspect `stay` in Lean: the state has not changed, so `safeBefore` has precisely the type of the goal. In `next`, `ih` supplies that fact for the state before the last step.

### Break the model, not the proof

The [Lean companion](https://github.com/lucformalmethodscourse/microwave-lean) builds with `lake build` using its pinned toolchain. It checks **MW1** (door safety) on the timer-free abstraction and also checks the partial repair separately: `PartiallySafe.lean` shows both failure of one-step preservation (**MW4**) and reachability of an unsafe state. A failed preservation check alone would not establish reachability. The Java scenario adds time, starts, and opens the door; Lean forgets the timer, so adding time leaves the projected door and heat state unchanged. This is a correspondence to investigate, not a refinement proof.

```{index}
single: counterexample; trace
```

In a scratch copy, change the successor of `openDoor` from `⟨true, false⟩` to `⟨true, state.heating⟩`. The old preservation proof can no longer close the Open door case. Before trying a different tactic, work out why: start with the door closed and heating off, Start, then Open door. The final state has the door open and heating still on. The trace shows that the theorem is false *for the changed model*, not just that the original script stopped working. Restore the original transition before moving on.

```{index}
single: proof; scope of conclusion
single: reachability; witness
single: model; assumption
```

### What did the proof buy us?

- **All finite modeled histories:** The proof doesn't pick a maximum length or sample sequences. Every reachable state has a finite derivation covered by the induction.
- **Not progress:** `closedHeatingIsReachable` rules out the trivial interpretation that the model never heats. It does not say all requests succeed or that heating eventually stops. `stay` would allow the model to remain in a heating state indefinitely.
- **Not a physical guarantee:** The proof depends on Open door and stopping heat being a single modeled transition. It says nothing about sensor delay, relay behavior, or whether the implementation follows the model. Those require additional modeling or evidence, as discussed in {ref}`chapter-softwareengineering`.

To inspect logical dependencies, run `#print axioms Microwave.reachableIsSafe` in the same file. This reports axioms used by the proof, not assumptions about the physical oven. Those are found in the model and in the argument connecting it to reality.

```{tip} Audit the proposal: Review the theorem before the proof
Suppose an AI assistant submits a proof of `Microwave.reachableIsSafe` that Lean accepts. Read `Safe` and `Reachable` before reading the tactics. Could a different transition model meet the same safety claim by never allowing heating to start? What does `closedHeatingIsReachable` rule out, and what does its single witness leave open?

A person, a tactic, or an assistant can construct a proof term. Lean's kernel checks that term against the stated proposition in its logical environment. Inspect the axiom dependencies as above, then ask separately whether the theorem and model describe the intended system. A checked proof does not answer that second question.
```

## Practice

1. **Read a goal.** Prove {math}`P ∧ Q → Q ∧ P`. After introducing the premise, name the two facts it contains and explain which one belongs in each position of the conclusion.
2. **Challenge an assumption.** Use three nodes to show why the relay theorem would fail if `Reaches` meant a direct edge. Which hypothesis does your graph violate?
3. **Extend the model.** Add a Timeout step that switches heating off without changing the door position, then repair the preservation proof. Does the new step establish eventual shutoff, or merely make shutoff possible? Explain using `stay`.
4. **Audit a guarantee.** Suppose the real door sensor updates a tick late. Which definition or assumption would you revisit? Name one additional property and one observation or test you would need before making a claim about an actual appliance.

## Where we go next

In {ref}`chapter-specification`, you'll ask a tool to search for instances and counterexamples within a scope. In {ref}`chapter-modelchecking`, you'll revisit the microwave through executable state exploration. In both cases, carry forward the same question: **what claim did we actually express, and what evidence did the tool give us?**

## Further reading

- **[*Theorem Proving in Lean 4*: Propositions and Proofs](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/).** Revisit implication and conjunction, then compare a proof written as a term with one built using tactics.
- **[*Theorem Proving in Lean 4*: Inductive Types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/).** Compare induction on a natural number with induction on the derivation of reachability in the microwave proof.
- **[*Mathematics in Lean*](https://leanprover-community.github.io/mathematics_in_lean/).** Try the exercises on implication and universal quantification in the Logic chapter. This book uses Mathlib; the examples in our chapter use Lean core only.