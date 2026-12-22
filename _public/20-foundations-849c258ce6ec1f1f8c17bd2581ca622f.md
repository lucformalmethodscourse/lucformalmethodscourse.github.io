(chapter-logic)=

# Foundations in Discrete Structures

The {ref}`chapter-overview` gives us a requirement: the microwave must not heat while its door is open. This chapter develops the mathematics needed to express that rule, find a state that violates it, and prove that a small model never reaches such a state. The same ideas apply to software properties such as exclusive resource ownership and nonnegative queue sizes.

## Propositional logic

```{index}
single: propositional logic
single: logic; propositional logic
single: logic; logical connective
single: ! conjunction
single: ! disjunction
single: ! negation
single: ! implication
single: ! biconditional
single: ! logic; syntax and semantics
single: ! tautology
single: ! contradiction
see: discrete structures; logic
see: logical implication; implication
```

Propositional logic combines statements that can be true or false. In a particular microwave state, let $D$ mean “the door is open” and $H$ mean “heating is on.” We can combine them to describe which states are safe.

```{index}
single: ! proposition
```

:::{proof:definition} Proposition
:label: def-logic-proposition

In classical logic, a **proposition** is a statement that is either true or false.
:::

The truth of $D$ depends on the state we're describing.

### Key concepts

Logical Connectives

: These are operators used to form compound propositions:

  - **Conjunction** (AND, denoted as $\wedge$)
    The compound proposition $p \wedge q$ is true only if both $p$ and $q$ are true.
  - **Disjunction** (OR, denoted as $\vee$)
    The compound proposition $p \vee q$ is true if either $p$ or $q$ (or both) is true.
  - **Negation** (NOT, denoted as $\neg$)
    The negation $\neg p$ is true if $p$ is false.
  - **Implication** (IF-THEN, denoted as $\Rightarrow$)
    The implication $p \Rightarrow q$ is true unless $p$ is true and $q$ is false.
  - **Biconditional** (IF AND ONLY IF, denoted as $⇔$)
    The biconditional $p ⇔ q$ is true when $p$ and $q$ have the same truth value.

Syntax and Semantics

: The syntax of propositional logic refers to the formal rules for constructing valid formulas, while semantics deals with the truth values of these formulas.

Truth Tables

: These are used to determine the truth value of propositions under all possible combinations of truth values of their components.

Tautologies and Contradictions

: A tautology is a proposition that is always true, regardless of the truth values of its components. A contradiction is always false.

Inference and Deduction

: Propositional logic allows for the derivation of conclusions from a set of premises using rules of inference.

### Reading a safety condition

```{index}
single: truth table
single: propositional logic; truth table
```

The door-safety condition is $D \Rightarrow \neg H$. The table enumerates all assignments to the two propositions, not just states that a particular controller can reach.

| $D$: Door open | $H$: Heating on | $D \Rightarrow \neg H$ |
|---|---|---|
| False | False | True |
| False | True | True |
| True | False | True |
| True | True | False |

```{index}
single: implication; vacuous truth
```

Only the last row violates the condition. When the door is closed, the implication is true regardless of heating: it imposes no constraint in that case. Replacing implication with a biconditional would also rule out the first row, mistakenly requiring heating whenever the door is closed.

```{index}
single: ! modus ponens
single: inference
seealso: implication; modus ponens
```

If you know both $D \Rightarrow \neg H$ and $D$, you can conclude $\neg H$. This inference is called *modus ponens*: from $p \Rightarrow q$ and $p$, infer $q$. But observing $\neg H$ does not establish $D$; the first row is a counterexample to that reverse inference.

The formula classifies individual states; it doesn't say how the system gets to them. To express the full requirement, we need to say *which states* must satisfy it.

## Predicate logic

```{index}
single: predicate logic
single: logic; predicate logic
single: ! predicate
single: ! quantifier
single: ! quantifier; universal
single: ! quantifier; existential
single: ! domain of discourse
see: first-order logic; predicate logic
see: first-order predicate logic; predicate logic
seealso: predicate logic; quantifier
```

First-order predicate logic lets us express properties of individuals and relationships among them. We write $\operatorname{DoorOpen}(s)$ for “the door is open in state $s$” and $\operatorname{Heating}(s)$ for “heating is on in state $s$.” Each becomes a proposition when we supply a state.

### Key concepts

Predicate

: A predicate expresses a property of one object or a relationship among several objects. For example, $\operatorname{Owns}(p,r)$ says that process $p$ owns resource $r$.

Quantifiers

: Quantifiers say whether a condition holds for every object or for at least one object in a domain.

  Universal Quantifier ($\forall$)

  : Indicates that the statement holds for all elements in the domain.

  Existential Quantifier ($\exists$)

  : Indicates the existence of at least one element in the domain that satisfies the statement.

Domain of Discourse

: The set of all objects under consideration in a particular discussion or problem.

### From a universal claim to a counterexample

```{index}
single: universal quantification
```

Let $S$ be the set of modeled states, and let $\operatorname{Reachable}(s)$ mean that the system can get to $s$ from an initial state by following permitted transitions. Door safety says:

$$
\forall s \in S,\quad \operatorname{Reachable}(s) \Rightarrow
  (\operatorname{DoorOpen}(s) \Rightarrow \neg\operatorname{Heating}(s)).
$$

```{index}
single: existential quantification
```

In classical logic, its negation is the existence of a reachable unsafe state:

$$
\exists s \in S,\quad \operatorname{Reachable}(s) \wedge
  \operatorname{DoorOpen}(s) \wedge \operatorname{Heating}(s).
$$

```{index}
single: counterexample
single: ! counterexample; trace
single: ! counterexample; witness
single: safety; violation
```

A counterexample trace supplies the witness $s$ *and* the transitions showing that $s$ is reachable. Finding an unsafe assignment in the truth table is not enough on its own. Conversely, seeing no counterexample in several sampled executions does not establish the universal claim.

## Sets, relations, and reachability

```{index}
single: ! set
single: set; membership
single: set; subset
single: ! Cartesian product
single: ! relation; binary
single: ! function
```

A **set** collects distinct elements. We write $s \in S$ when $s$ belongs to $S$, and $I \subseteq S$ when every member of $I$ belongs to $S$. A **Cartesian product** $A \times B$ is the set of ordered pairs $(a,b)$ with $a \in A$ and $b \in B$. A binary **relation** from $A$ to $B$ is a subset of that product. An ownership relation, for example, contains the process–resource pairs for which $\operatorname{Owns}$ holds. A **function** is a special case: it assigns exactly one output to each input in its domain. Exclusive ownership alone does not give a total function from resources to processes, because a resource could be unowned.

```{index}
single: ! transition relation
single: ! closure; transitive
single: ! closure; reflexive transitive
single: ! reachability
single: state; initial
see: reflexive transitive closure; closure
see: transitive closure; closure
seealso: closure; reachability
seealso: reachability; closure
```

A **transition relation** $\operatorname{Step} \subseteq S \times S$ relates a state to its permitted successors. It need not be a function: from the same state, the user could press Cancel or open the door. Think of the states as nodes and the transitions as directed edges. The **transitive closure** $\operatorname{Step}^{+}$ relates states connected by one or more steps, whether or not a single edge connects them. The **reflexive transitive closure** $\operatorname{Step}^{*}$ also allows zero steps. If $I$ is the set of initial states, then $s$ is reachable exactly when $(i,s) \in \operatorname{Step}^{*}$ for some $i \in I$. The zero-step case makes every initial state reachable.

```{index}
single: deterministic transition
```

A deterministic controller can still be described by a function if we include the requested action in the input: $\operatorname{step}: S \times A \to S \times R$, where $A$ is the set of requests and $R$ is the set of outcomes. A rejected Start can return the same state and a rejection outcome. A relation that records only permitted state pairs leaves out both which request occurred and what the caller was told.

Before looking at [the three relations](#fig-relation-closures), suppose Compile directly needs GenerateSources and GenerateSources directly needs ReadSchema. Does Compile need ReadSchema directly or only indirectly? Which closure relates Compile to itself even though there is no cycle?

```{code} text
:label: fig-relation-closures
:caption: Direct dependencies and their closures

R: direct dependencies
    Compile ──▶ GenerateSources ──▶ ReadSchema

R⁺: also include the pair joined through GenerateSources
    Compile ──▶ GenerateSources ──▶ ReadSchema
       └································▲

R*: also include all three zero-step pairs
      ↻              ↻                 ↻
    Compile ──▶ GenerateSources ──▶ ReadSchema
       └································▲
```

```{index}
single: build dependency graph; direct dependency
single: build dependency graph; transitive dependency
seealso: build dependency graph; closure
```

The direct dependency relation $R$ has two edges. The dotted connector adds the pair from Compile to ReadSchema to both closures. Only $R^*$ also includes a zero-step pair from each task to itself; these are not direct self-dependencies.

The arrows mean *depends on*, not *executes before*. ReadSchema must finish before GenerateSources, which must finish before Compile. The graph states the ordering constraint; it does not establish that a scheduler obeys it. In {ref}`chapter-specification`, you'll model adding dependencies one edge at a time and use $R^*$ to reject any edge that would close a cycle.

Relations describe both the ownership examples in {ref}`chapter-specification` and the possible next states studied in {ref}`chapter-modelchecking`. In each case, the relation records what the model allows, not necessarily what a real program does.

## Proving an invariant by induction

The truth table tells us which microwave states are unsafe. How can we show that none of them is reachable?

```{index}
single: abstraction
single: microwave controller; model abstraction
```

For this proof, we can *project* a richer controller state onto just its door state and heating command: different countdown values then map to the same abstract state. Those two fields suffice to state the controller's door-safety rule, but the proof still needs a model of how they change. This projection cannot tell us how much time remains, what a display shows, or whether the appliance is physically heating.

```{index}
single: ! invariant
single: invariant; state invariant
see: state invariant; invariant
seealso: invariant; reachability
```

:::{proof:definition} Invariant
:label: def-invariant

An **invariant** is a state predicate that holds in every reachable state of a transition system.
:::

One way to establish an invariant is to show that it holds initially and that every permitted transition preserves it. Let's do that for door safety in a deliberately simplified microwave model with just two fields: door position and heating state.

```{index}
single: abstraction; omitted state
single: projection; state
```

The Java simulation has a third field, remaining time. The projection $\alpha(d,h,t)=(d,h)$ forgets it, so adding time can change the Java state without changing the abstract state. Door safety is defined on the retained fields. To reason about countdown progress, we need a model that also accounts for ticks and remaining time.

Before looking at [the state graph](#fig-microwave-reachability), predict which combinations can be reached if heating starts off, Start requires a closed door, and opening the door turns heating off in the same step. Why can the model represent an unsafe state without letting an execution reach it?

```{code} text
:label: fig-microwave-reachability
:caption: Representable and reachable microwave states

           Close door
    ┌───────────────────────┐
    ▼                       │
┌──────────────┐       ┌──────────────┐
│ Closed / Off │──────▶│ Open / Off   │
│   Initial    │ Open  │   Initial    │
└──────────────┘       └──────────────┘
    │       ▲                 ▲
    │       │                 │
  Start   Cancel          Open door
    │       │                 │
    ▼       │                 │
┌──────────────┐              │
│ Closed / On  │──────────────┘
└──────────────┘

                       ┌──────────────┐
                       │ Open / On    │
                       │   Unsafe     │
                       │ Unreachable  │
                       └──────────────┘
```

```{index}
single: reachable state; representable state
single: microwave controller; reachable state
```

All four combinations of door position and heating are representable, but only three are reachable. The arrows show all state-changing steps from reachable states; unchanged-state steps and steps originating from the unreachable state are omitted.

```{index}
single: ! microwave controller; door safety
```

:::{proof:property} Door safety
:label: prop-door-safety-condition

The microwave must not heat while its door is open. A state $s$ satisfies door safety if $\operatorname{DoorOpen}(s) \Rightarrow \neg\operatorname{Heating}(s)$.
:::

:::{proof:proposition} Door safety is an invariant
:label: prop-microwave-door-safety

Every reachable state of the simplified microwave model satisfies door safety.
:::

Use [the two proof obligations](#fig-invariant-induction) to predict what would fail if opening the door left the heating unchanged. Would the change invalidate initialization, preservation, or both?

```{code} text
:label: fig-invariant-induction
:caption: Two obligations for an invariant

Initialization                  Preservation

   s is initial                 I(s)    s ──step──▶ s′
   ────────────                 ──────────────────────
       I(s)                              I(s′)

Together, by induction on the number of steps:
   I holds at every reachable state.
```

```{index}
single: ! invariant; initialization
single: ! invariant; preservation
single: proof; obligation
```

Initialization covers executions of length zero. Preservation extends the result by one permitted step. Together they cover executions of any finite length, so every reachable state satisfies $I$.

```{index}
single: induction
single: induction; base case
single: induction; inductive hypothesis
single: induction; inductive step
single: induction; invariant proof
single: microwave controller; invariant proof
seealso: induction; invariant
```

:::{proof}
Proceed by induction on the number of transitions.

**Base case.** Initially, either door position is allowed and heating is off. Therefore, the state satisfies $\operatorname{DoorOpen}(s) \Rightarrow \neg\operatorname{Heating}(s)$.

**Inductive step.** Assume the condition holds after $n$ transitions. Consider each permitted next action:

| Action | Effect in the simplified model | Why the resulting state is safe |
|---|---|---|
| Start | Requires a closed door; turns heating on and leaves the door unchanged. | The door is closed. |
| Open door | Opens the door and turns heating off in the same modeled step. | Heating is off. |
| Close door | Closes the door and leaves heating unchanged. | The door is closed. |
| Cancel | Turns heating off and leaves the door unchanged. | Heating is off. |
| Stay put | Changes neither field. | The previous state was safe. |

Thus the condition holds after $n+1$ transitions. By induction it holds after any finite number of transitions, which covers every reachable state.
:::

:::{proof:remark} Scope of the result

The argument depends on the action list and on treating opening the door and stopping the heat as a single transition. If the model separates those effects, the argument no longer applies without revisiting the property or the transitions. The model has no timer and makes no claim about physical timing or eventual shutoff. Preserving safety does not guarantee progress: a behavior that stays put forever can be safe.
:::

(practice-before-the-modules)=
## Practice

1. Write a formula saying that no resource has two distinct owners. Then write the existential statement that would refute it. Does either statement require every resource to have an owner?
2. Change Open door so that it leaves heating unchanged. Give a trace from an allowed initial state that violates door safety and identify which part of the induction argument fails.
3. In the simplified model, can heating stay on forever even though every reachable state is safe? Give an execution that supports your answer.

## Where we go next

In {ref}`chapter-testing`, you'll turn conditions like these into assertions over selected or generated inputs and executions. In later modules, you'll examine which claims can be proved, checked within a model, or monitored on a running system.

## Further reading

- **[Propositional calculus](https://en.wikipedia.org/wiki/Propositional_calculus).** Review connectives and truth assignments before rewriting a safety condition as its negation.
- **[First-order logic](https://en.wikipedia.org/wiki/First-order_logic).** Review predicates and quantifiers. Try negating a universal ownership claim and describing a witness to the negation.
- **[Basic logic from a systems perspective](https://curricula.cs.luc.edu/25-systems/content.html#basic-logic).** Connect the notation in this chapter to what computing graduates are expected to know about logic.
- **[Discrete Structures course notes](https://lgreco.github.io/cdp/COMP163/notes.html).** Use these notes to revisit the discrete mathematics behind the worked examples.
- **[*Theorem Proving in Lean 4*: Inductive Types](https://lean-lang.org/theorem_proving_in_lean4/Inductive-Types/).** Preview the natural-number induction example: match its base case and step to the argument about the length of a microwave history.
