(chapter-testing)=

# Software Testing

In {ref}`chapter-logic`, we used a finite sequence of actions to refute a universal claim about a model. A test can do something similar for an implementation: run it on selected inputs or through selected actions, then compare the observed behavior with a requirement. We'll start with individual strings for a palindrome recognizer, then generate histories of a bounded queue, the data structure you'll later model in {ref}`chapter-specification`.

## Purpose

```{index}
single: ! testing
seealso: testing; model checking
```

A test needs both a case to execute and an **oracle**: a way to decide whether the outcome is acceptable. The oracle might be a hand-computed answer, an invariant, or a separate reference model. A failure calls for investigation: the implementation, test setup, or oracle may be wrong. A pass means the oracle detected no violation in that execution. Keeping a small failing case as a regression test helps detect the same fault after a change.

## Focus on correctness

```{index}
single: correctness
single: functional requirement
single: nonfunctional requirement; dynamic
single: nonfunctional requirement; static
```

Different requirements call for different observations (see {ref}`chapter-softwareengineering`):

Functional Requirements

: Testing whether the software performs its intended functions. Includes unit testing, integration testing, system testing, and acceptance testing.

Dynamic Nonfunctional Requirements

: Assessing aspects like performance, scalability, reliability, and more. Involves performance testing, stress testing, load testing, reliability testing, and more.

Static Nonfunctional Requirements

: A test runner can also execute checks about artifacts rather than program behavior. For example, an [ArchUnit check](https://github.com/lucproglangcourse/stopwatch-java/blob/main/src/test/java/edu/luc/etl/cs313/android/simplestopwatch/architecture/PackageDependencyTest.java) can inspect dependencies between packages without exercising the application.

## Limitations of software testing

```{index}
single: testing; limitations
single: formal methods; relationship to testing
```

Software testing, while crucial, has certain inherent limitations. These constraints impact the extent to which testing can assure software quality and correctness.

Testing is Not Usually Exhaustive

: Testing typically cannot cover every possible scenario or input combination, making it not equivalent to a formal proof of correctness. This limitation means that even after extensive testing, there might still be undetected defects.

Manual Testing is Tedious and Not Easily Replicable

: Manual testing requires significant effort and time, and it is prone to human error. Due to its tedious nature, it can be challenging to replicate precisely, leading to inconsistencies in test results.

Testing is Relative to the Correctness of Specification

: An oracle that checks only queue length won't catch items being returned out of order. Generating more cases doesn't fix a missing assertion. Likewise, an oracle that repeats the implementation's algorithm may repeat its mistake.

These limitations underscore the need for a comprehensive approach to software quality assurance, combining rigorous testing with other methods like code reviews, static analysis, and formal verification techniques.

```{index}
single: ! static analysis
```

## Complementary techniques

Static analysis

: Examines code without running selected test cases. Different analyses establish or flag different properties; finding no warning is not a general proof of correctness.

Model checking

: Checks specified properties of a model. An exhaustive finite-state check covers reachable states of the configured model, not necessarily all executions of the implementation. In {ref}`chapter-modelchecking`, you'll use TLA+ to describe behaviors and TLC to check them.

Theorem proving

: Establishes a precise claim from definitions and assumptions. An invariant proof may cover arbitrarily long histories, but a proof of the queue model is not evidence that a particular implementation follows that model unless you establish the connection.

Runtime verification

: Checks properties of the states or events observed during execution. It can reuse a property developed during testing, but it checks an observed run, not behaviors that could have occurred. See {ref}`chapter-rtverification`.

```{index}
single: ! testing; manual
single: ! testing; automated
single: ! testing; black-box
single: ! testing; white-box
see: black-box testing; testing
see: white-box testing; testing
```

## Testing types and techniques

Manual Testing

: Performed by human testers who interact with the software to find defects.

Automated Testing

: Uses tools and scripts to automatically execute tests and compare actual outcomes with expected results.

Black-Box Testing

: Focuses on input and output without considering internal code structure.

White-Box Testing

: Involves testing internal structures or workings of an application, as opposed to its functionality (i.e., looking inside the 'box').

## Levels of testing

```{index}
single: ! testing; unit
single: ! testing; integration
single: ! testing; system
single: ! testing; acceptance
see: acceptance testing; testing
see: system testing; testing
see: unit testing; testing
```

Testing is a vast software engineering topic, encompassing various levels:

- **Unit:** Does the queue preserve first-in, first-out (FIFO) order in isolation?
- **Integration:** Does a producer handle a rejected offer without dropping a message it was required to retry?
- **System:** Does the complete application behave as required when producers outpace consumers?
- **Acceptance:** Does that behavior meet the needs of the people who depend on the system?

These levels are orthogonal to the various testing types, techniques, and tactics.

## Unit testing techniques

Automated unit tests make it practical to repeat small checks after each change. Example-based and property-based tests differ in how they choose cases, not necessarily in what component they exercise.

### Unit test outcomes

```{index}
single: ! assertion; executable
```

Distinguish a failed assertion from a setup error, unexpected exception, or timeout. A failing assertion compares an observation with an expected result; a crash or timeout may prevent that comparison entirely. Record enough context to reproduce the failure, including the generated input or action sequence when applicable.

```{index}
single: JUnit
single: Grenning, James
single: ZOMBIES mnemonic
single: test case; selection
seealso: ZOMBIES mnemonic; boundary-value testing
```

In jqwik, a `boolean` test reports success with `true` and failure with `false`. A `void` test passes if it completes normally; a failed assertion or unexpected exception fails it. Use a boolean result for a single predicate, as in the palindrome examples, and assertions when you want to identify which of several observations disagreed with the contract. jqwik runs the tests and handles generation and shrinking; [JUnit Jupiter Assertions](https://docs.junit.org/5.11.3/api/org.junit.jupiter.api/org/junit/jupiter/api/Assertions.html) check individual expectations. Add `org.junit.jupiter:junit-jupiter-api` as a test dependency alongside jqwik for the queue examples; they do not require the Jupiter test engine.

```{tip} Choosing cases with ZOMBIES
James Grenning's [ZOMBIES mnemonic](https://blog.wingman-sw.com/tdd-guided-by-zombies) helps you decide what to test next. Start with **Zero**, **One**, and **Many**: try a fresh queue, then one item, then several. Look for **Boundary** behavior (empty or full), check what the **Interface** promises (return a value or throw?), and exercise **Exceptional** behavior (such as a rejected offer). Keep the scenarios and solutions **Simple**. This is a prompt for choosing cases, not a coverage guarantee.
```

### Stateless testing: palindrome recognition

```{index}
single: palindrome recognition
single: ! testing; stateless
```

A palindrome reads the same in either direction. Here the input is a non-null string of lowercase ASCII letters, comparisons are exact, and the empty string counts as a palindrome. The recognizer is *stateless*: the answer for `radar` does not depend on which strings you checked before it.

```{index}
single: boundary-value testing
single: test case; boundary
single: jqwik; example (`@Example`)
single: jqwik; table-driven test
single: testing; example-based
single: ! testing; table-driven
see: example-based testing; testing
see: table-driven testing; testing
```

Choose examples to illustrate both outcomes and the boundaries. A named `@Example` makes an individual case easy to identify. When several cases use the same check, put their inputs and expected results in a **table-driven test**: `@Data` supplies the rows, and `@FromData` tells jqwik to feed them to the test. Unlike generated inputs, these rows are fixed and are not shrunk on failure.

| Input | Expected result | What the example checks |
|---|---|---|
| `radar` | True | Odd-length palindrome |
| `abba` | True | Even-length palindrome |
| `lidar` | False | Non-palindrome |
| `a` | True | Single-character boundary |
| `""` | True | Empty-string boundary |

### Property-based testing

```{index}
single: ! property-based testing
single: property-based testing; stateless
single: testing; property-based
see: PBT; property-based testing
seealso: property-based testing; test oracle
seealso: property-based testing; shrinking
```

Instead of writing every row ourselves, we can state what must hold for any input.

:::{proof:property} Agreement with reversal

Let $S$ be the domain of strings above. The recognizer must agree with the reversal definition:

$$
\forall s \in S,\quad
\operatorname{isPalindrome}(s) ⇔ s = \operatorname{reverse}(s).
$$

:::

```{index}
single: counterexample
single: property-based testing; counterexample
```

A counterexample is a witness to the negation of this claim: one string on which the recognizer and the reversal check disagree.

```{index}
single: ! test oracle
see: oracle; test oracle
seealso: test oracle; reference model
```

:::{proof:definition} Test oracle
:label: def-test-oracle

A **test oracle** is a rule or source of expected results used to decide whether the observed outcome of a test is acceptable.
:::

```{index}
single: test oracle; independence
```

The reversal check is our oracle here; it expresses the definition directly, independently of the recognizer's two-pointer algorithm.

```{index}
single: jqwik
single: jqwik; generated argument (`@ForAll`)
single: jqwik; property (`@Property`)
single: jqwik; shrinking
single: counterexample; shrinking
single: ! shrinking
single: property-based testing; shrinking
seealso: jqwik; property-based testing
```

In [jqwik](https://jqwik.net/docs/1.9.2/user-guide.html), `@Property` marks the check and `@ForAll` asks jqwik to **generate** an input for each trial. The annotations below restrict these trials to strings of at most 20 characters over `a`, `b`, and `c`. A small alphabet makes repeated letters easier to encounter, but leaves much of the specified domain untested. If a trial fails, jqwik tries to **shrink** the counterexample to a simpler input that still fails, not necessarily the shortest possible one. A passing sampled run does not establish the universal claim.

Before following [the testing loop](#fig-property-testing-loop), suppose the recognizer checks only the endpoints. If `abca` fails but a shrink candidate is `aba`, should the framework keep `aba` as a counterexample?

```{code} text
:label: fig-property-testing-loop
:caption: A property test and its follow-up

                  Input generator
                         │
                         ▼
                  Generated string
                    /          \
                   ▼            ▼
             Recognizer     Reversal oracle
                   │            │
                   └─────┬──────┘
                         ▼
                  Results agree?
                    /          \
                  Yes           No
                   │             │
                   ▼             ▼
              Next trial    Counterexample
                                 │
                                 ▼
                       Shrink: retest candidates
                                 │
                                 ▼
                       Smaller failing input
                                 │
                                 ▼
                         Regression test
```

One property-based testing trial and what follows. During shrinking, agreement rules out that candidate as a counterexample; it does not erase the original failure. A shrunk example need not be globally shortest, and saving it as a regression case is a separate step.

Run `./gradlew test` from [`examples/contracts-java`](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/tree/main/examples/contracts-java) in the textbook source checkout (see {ref}`appendix-software`), or inspect and modify `PalindromeTest.java` directly:

```java
import net.jqwik.api.Data;
import net.jqwik.api.Example;
import net.jqwik.api.ForAll;
import net.jqwik.api.FromData;
import net.jqwik.api.Property;
import net.jqwik.api.Table;
import net.jqwik.api.Tuple;
import net.jqwik.api.constraints.CharRange;
import net.jqwik.api.constraints.StringLength;

/** Tests a stateless recognizer for non-null lowercase ASCII strings. */
class PalindromeTest {
  /** Compares mirrored characters; empty and single-letter strings pass. */
  private static boolean isPalindrome(String input) {
    for (int left = 0, right = input.length() - 1; left < right; left++, right--) {
      if (input.charAt(left) != input.charAt(right)) {
        return false;
      }
    }
    return true;
  }

  /** Returns the reversal used to express the specification for ASCII inputs. */
  private static String reverse(String input) {
    return new StringBuilder(input).reverse().toString();
  }

  /** Checks the zero-length boundary, where no character pairs need to match. */
  @Example
  boolean emptyStringIsAPalindrome() {
    return isPalindrome("");
  }

  /** Checks that a single letter needs no matching partner. */
  @Example
  boolean singleLetterIsAPalindrome() {
    return isPalindrome("a");
  }

  /** Checks that an odd-length palindrome can have an unmatched center. */
  @Example
  boolean radarIsAPalindrome() {
    return isPalindrome("radar");
  }

  /** Supplies an even-length palindrome and a non-palindrome. */
  @Data
  Iterable<Tuple.Tuple2<String, Boolean>> palindromeCases() {
    return Table.of(
        Tuple.of("abba", true),
        Tuple.of("lidar", false));
  }

  /** Compares each fixed input with its handpicked classification. */
  @Property
  @FromData("palindromeCases")
  boolean agreesWithTable(@ForAll String input, @ForAll boolean expected) {
    return isPalindrome(input) == expected;
  }

  /** Checks both acceptance and rejection against the reversal definition. */
  @Property
  boolean agreesWithDefinition(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String input) {
    // Use reversal here so the oracle does not repeat the mirrored-index logic.
    return isPalindrome(input) == input.equals(reverse(input));
  }

  /** Checks guaranteed palindromes of both even and odd lengths. */
  @Property
  boolean acceptsConstructedPalindromes(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String half) {
    var mirrored = reverse(half);
    return isPalindrome(half + mirrored) && isPalindrome(half + "b" + mirrored);
  }

  /** Checks that reversing an input does not change its classification. */
  @Property
  boolean classificationSurvivesReversal(
      @ForAll @CharRange(from = 'a', to = 'c') @StringLength(max = 20) String input) {
    return isPalindrome(input) == isPalindrome(reverse(input));
  }
}
```

```{index}
single: regression testing
```

**Try a faulty recognizer.** In a local copy, replace the body of `isPalindrome` with `return input.length() < 2 || input.charAt(0) == input.charAt(input.length() - 1);`. The fixed examples still pass, but `abca` is a counterexample: its endpoints match and its interior does not. Run the properties and compare the generated failure with the shrunk sample. Restore the recognizer and save a failing input as a regression case.

#### Choosing effective properties and generators

```{index}
single: property-based testing; generator
```

`acceptsConstructedPalindromes` builds inputs with known answers: a string followed by its reverse is an even-length palindrome, and inserting a middle letter makes it odd-length. This deliberately exercises positive cases. For perspective, if ten-letter strings were sampled uniformly from all 26 lowercase letters, only one in $26^5$ would be a palindrome: the first five letters determine the last five. That's a counting argument, not a description of jqwik's distribution.

```{index}
single: ! metamorphic property
single: property-based testing; metamorphic property
```

`classificationSurvivesReversal` is a **metamorphic property**: it relates the results of two calls without giving the expected answer for either one.

```{tip} Audit the proposal: Challenge the test oracle
Suppose an AI assistant proposes a faster recognizer and offers the two properties above as evidence. Before running the tests, predict whether they would reject an implementation that always returns `true` or one that compares only the first and last characters. Find a shortest counterexample to the endpoint-only recognizer and explain why no shorter one works. How could you generate non-palindromes with matching endpoints, without using the recognizer to decide the expected answer?
```

Both incorrect implementations pass both properties. In particular, reversing a string swaps its endpoints but preserves whether they match. A property-based tool can generate many inputs; it cannot tell you whether the expected behavior is strong enough. If punctuation and case are to be ignored, review that requirement before changing either the oracle or the generator.

### Stateful property testing: a bounded queue

```{index}
single: ! property-based testing; stateful
single: testing; stateful
see: stateful testing; testing
```

What if the result depends on what happened before the call? A `poll` on an empty queue and a `poll` after an offer have the same arguments but different outcomes. A single trial now generates a whole history, starting with a fresh implementation and reference model so earlier trials cannot affect the result.

```{index}
single: ! bounded FIFO queue
single: bounded FIFO queue; capacity
single: bounded FIFO queue; empty removal
single: bounded FIFO queue; FIFO ordering
see: bounded queue; bounded FIFO queue
see: FIFO queue; bounded FIFO queue
see: queue; bounded FIFO queue
```

Consider a queue of capacity three. `offer` adds to the tail and returns `true` if there is room; when full, it returns `false` and leaves the queue unchanged. `poll` removes and returns the oldest item, or returns `null` when empty. The examples below each start with a fresh queue.

| Actions | Expected results, in order | What the example checks |
|---|---|---|
| Poll | `null` | Polling an empty queue |
| Offer 7, offer 9, poll, poll | `true`, `true`, `7`, `9` | FIFO order |
| Offer 7, offer 9, offer 2, offer 4, poll four times | `true`, `true`, `true`, `false`, `7`, `9`, `2`, `null` | Rejection at capacity without losing, replacing, or reordering items |

```{index}
single: bounded FIFO queue; reference model
single: ! reference model
single: property-based testing; reference model
single: test oracle; reference model
```

As with the palindrome, the property compares observable results with an independently expressed specification. Let $Q(h)$ be the implementation's responses to history $h$, and $M(h)$ the list model's responses. For the set $\mathcal{H}$ of finite histories of offers and polls, the property is:

$$
\forall h \in \mathcal{H},\quad Q(h) = M(h).
$$

Use [the two paths through the test](#fig-stateful-reference-model) to predict when a defect becomes visible. In [the full FIFO history](#fig-bounded-fifo-history), suppose the fourth offer returns `false` as expected but silently replaces the oldest item. Does that step fail the comparison? What action would expose the change?

```{code} text
:label: fig-stateful-reference-model
:caption: One history, two independent executions

                 Generated history
              Start both queues empty
                         │
                         ▼
                    Next action
                    /         \
                   ▼           ▼
          BoundedQueue     Reference list
          implementation      model
                   │           │
                   ▼           ▼
            Actual result  Expected result
                   │           │
                   └─────┬─────┘
                         ▼
                      Compare
                     /       \
                  Equal     Different
                    │           │
                    ▼           ▼
              Next action   Failing history
```

The queue and the list model receive the same actions in the same order. The reference model computes its own state and responses, without inspecting the implementation's private state or using its responses as inputs.

```{index}
single: jqwik; generator (`@Provide`)
```

Unlike the string generator, this one builds lists of actions using a named `@Provide` method. The test compares responses at each step. The generator samples histories of up to 20 actions, with offered values from 0 through 9, and shrinking can remove actions or simplify their values. Run `./gradlew test` from [`examples/contracts-java`](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/tree/main/examples/contracts-java) in the textbook source checkout. The companion contains the generator and regression tests, and reuses the same `BoundedQueue` in {ref}`chapter-rtverification`. Here is the property; the `Action` values are offers and polls, and the reference model starts empty independently of the queue.

```java
  /** Checks the response at each step, including rejection at capacity. */
  @Property(tries = 200)
  void agreesWithListModel(@ForAll("histories") List<Action> history) {
    var queue = new BoundedQueue();
    var model = new ArrayList<Integer>();
    for (int step = 0; step < history.size(); step++) {
      var action = history.get(step);
      var context = "step " + step + " (" + action + ")";
      // Update the reference list independently so a queue defect cannot steer the oracle.
      if (action instanceof Offer offer) {
        boolean hasRoom = model.size() < CAPACITY;
        if (hasRoom) {
          model.add(offer.value());
        }
        assertEquals(hasRoom, queue.offer(offer.value()), context);
      } else {
        Integer oldest = model.isEmpty() ? null : model.remove(0);
        assertEquals(oldest, queue.poll(), context);
      }
    }
  }
```

**Try a one-line fault.** In a local copy of `BoundedQueue.java`, change `items.size() >= CAPACITY` to `items.size() > CAPACITY`. The empty-queue and two-item examples still pass, but `fullQueueRejectsOfferAndPreservesContents` fails on the fourth offer. The generated property can expose the same fault and shrink a failing history. Compare its report with the named example, then restore the guard. Keep both tests: the example targets a known boundary, while the property explores other histories too.

Notice that the property compares *responses*, not private fields. A bug that silently changes the queue while returning the expected result may only become observable through a subsequent poll. A generator that never polls after a rejection would give weaker evidence about that part of the contract.

### Testing an expected rejection or exception

```{index}
single: bounded FIFO queue; full-queue rejection
single: ! operation; expected rejection
```

An operation that cannot complete can still behave correctly. The full-queue test passes when `offer` returns `false` **and** preserves the existing items. An unexpected exception, a successful fourth offer, or a changed poll result would instead fail the test.

```{index}
single: exception testing
single: Java; testing
single: testing; exception
single: JUnit; exception assertion (`assertThrows`)
```

When the interface promises an exception, check the specified type and keep the check focused on the one call expected to throw. For example, Java's [`Queue.remove()`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Queue.html#remove()) throws `NoSuchElementException` on an empty queue, whereas `poll()` returns `null`. Also included in `examples/contracts-java`, this `QueueExceptionTest.java` uses jqwik and the JUnit Jupiter API without changing the teaching queue's `poll()` contract.

```java
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayDeque;
import java.util.NoSuchElementException;
import java.util.Queue;
import net.jqwik.api.Example;

/** Tests the exception promised by the Java Queue interface for an empty queue. */
class QueueExceptionTest {
  /** Checks that removal from an empty queue throws the documented exception type. */
  @Example
  void removeFromEmptyQueueThrows() {
    Queue<Integer> queue = new ArrayDeque<>();
    assertThrows(NoSuchElementException.class, queue::remove);
  }
}
```

`assertThrows` passes for the specified exception type or a subtype, and fails if the call returns normally or throws an unrelated exception. Merely checking that *something* threw could hide a defect.

## Case study: Test the microwave's door interlocks

```{index}
single: microwave controller; door interlock
```

In the [Java microwave companion](https://github.com/lucformalmethodscourse/microwave-java), build the launcher with `./gradlew installDist`. The companion tracks the controller's behavior using shared requirement identifiers, including **MW1** (door safety: heat is off when the door is open), **MW4** (opening the door stops heat and preserves remaining time), **MW9** (a rejected request preserves the entire state), and **MW12** (heating eventually stops, assuming sufficient timer progress).

Start by running `unsafe-start.txt` and `unsafe-opening.txt` from `scenarios/` with the default mode (`UNSAFE`), `--partially-safe`, and `--safe`. Predict which runs command heat with the door open. Guarding Start repairs only `unsafe-start.txt`; `--partially-safe` still violates **MW1** and **MW4** when the door opens during heating. Run `./gradlew test` for the automated suite, and `./gradlew demoFailingProperties` to see jqwik deliberately fail and shrink counterexamples for `UNSAFE` and `PARTIALLY_SAFE`.

```{index}
single: microwave controller; transition testing
single: testing; exhaustive
```

The core transition function takes immutable state and an event, independent of the console and scheduler. Because the state domain is finite, we can count it explicitly: two door positions, two heat states, and 100 timer values (`0..99`) yield $2 \times 2 \times 100 = 400$ raw combinations. Excluding the two structurally invalid running-with-zero-time states leaves $400 - 2 = 398$ representable states, and excluding the 99 unsafe open-door heating states leaves $398 - 99 = 299$ safe states. Pairing each safe state with all six events yields $299 \times 6 = 1{,}794$ safe-state/event pairs—all checked by the exhaustive one-step test in `TransitionsTest`.

| Strategy | What it exercises | Important limitation |
| --- | --- | --- |
| Manual exploration (`scenarios/`) | Named observable runs through the console | Limited repeatability and coverage |
| JUnit regressions (`TransitionsTest`) | Anticipated boundary cases across all three modes | Checks only the scenarios written down |
| Exhaustive one-step test (`TransitionsTest`) | All 1,794 safe-state/event pairs | Depends on the enumeration and oracle; does not check the shell |
| Generated histories (`TransitionProperties`) | Sampled event sequences with shrinking | Explores a sample of histories, not all of them |
| Black-box acceptance tests (`acceptance/`) | Launcher CLI, exit status, and terminal I/O | Observes only external I/O, not internal state directly |

```{index}
single: exhaustive testing; limitations
```

**If we check all 1,794 safe-state/event pairs, what is left to prove?** Combine one-step preservation with a safe initial state and you have the ingredients for an induction over finite sequences of transitions. Even so, the test result depends on trusting the enumeration and oracle; it does not establish that the console or scheduler calls the core correctly, that ticks eventually arrive (**MW12**), or that a physical appliance obeys the heat command. Compare the timer-free inductive proof in {ref}`chapter-theoremproving` and the online and offline runtime checks in {ref}`chapter-rtverification`.

## Frameworks and tools

Various frameworks and tools have arisen to make automated testing easier and more effective.

- Frameworks: “XUnit” and similar frameworks for a variety of languages
- Mocking
- Testing patterns
- Tools for GUI test automation, e.g. Selenium, Espresso
- Build and dependency management tools
- Continuous integration/deployment/delivery pipelines

These topics are typically covered in the [COMP 370/470: Software Quality, Metrics, and Testing](https://catalog.luc.edu/course-descriptions/comp/#:~:text=COMP%20370) course

## Code coverage for structure-based testing

```{index}
single: ! code coverage
single: code coverage; instruction
single: code coverage; line
single: code coverage; branch
single: JaCoCo
see: branch coverage; code coverage
see: coverage; code coverage
see: structural testing; testing
see: structure-based testing; testing
seealso: code coverage; testing
```

Coverage shows what the tests exercised, not what they checked. A tool such as [JaCoCo](https://www.jacoco.org/jacoco/trunk/doc/counters.html) can report executed instructions, source lines, and branches. These metrics answer different questions. An unvisited branch suggests a case worth examining; a visited branch tells you nothing about whether the oracle would notice a wrong result.

```{index}
single: code coverage; limitations
```

In the queue example, try filling the queue and then calling `offer` again without checking its return value. On the correct implementation, that call takes the rejection branch. But a test that makes no relevant assertion can still pass after a faulty change. Track behavioral cases as well: did any history reject an offer and then drain the queue, checking that every original item remained in order?

## Code examples

- [Array queue](https://github.com/lucformalmethodscourse/arrayqueue-java-sbt): Compare its public operations with the queue contract in this chapter before adapting the tests.
- [Console application](https://github.com/lucproglangcourse/consoleapp-java): Identify behavior you can test without a terminal session and behavior that requires an integration test.

## Limitations of testing (revisited)

Let's consider this example from [Hillel Wayne's blog](https://www.hillelwayne.com/post/lpl/).

```java
int add(int x, int y) {
  if (x == 12976 && y == 14867) {
    return x - y;
  }
  return x + y;
}
```

Suppose the requirement is to return Java's `int` sum for every pair. A test at `(12976, 14867)` refutes that claim, but a generator sampling uniformly across all pairs is unlikely to hit it. Reading the uncovered branch can suggest the exact test. Even exercising that branch does not help if the oracle never checks the sum. When comparing against a mathematical specification, make sure it also states how overflow is handled.

## Practice

1. **Target a generator.** Generate strings with equal endpoints but a nonpalindromic interior. Predict which recognizer will fail and what a useful shrunk counterexample would look like.
2. **Extend a reference model.** Add a `peek` operation to the queue exercise. Specify its result on an empty queue and generate histories that distinguish `peek` from a mistakenly destructive `poll`.
3. **Check the oracle.** Reach the full-queue branch without asserting the result of `offer` or checking the contents. Describe a fault that would still pass and add assertions that would detect it without changing the inputs.
4. **State what samples cannot show.** Write an invariant that the queue must satisfy after every finite operation history. What initial condition and per-operation facts would you need to establish it without sampling histories?

(conclusion)=
## Where we go next

Choose examples for important boundaries and known failures. Use generators to explore combinations you didn't think to write down, and use coverage to spot areas the suite did not exercise. When you need evidence about every possible history, ask what a model check or proof could establish—and how you would connect that result to the implementation.

In {ref}`chapter-theoremproving`, we'll use Lean to check an argument about every reachable state of a model. Instead of generating more histories, we'll show that the property holds initially and that each permitted step preserves it.

## Further reading

- **[jqwik user guide](https://jqwik.net/docs/1.9.2/user-guide.html).** Start with *Result Shrinking* and *Stateful Testing*. Compare jqwik's stateful testing support with the action histories built by hand in this chapter.
- **[JaCoCo coverage counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html).** Compare line and branch coverage, then explain why neither says whether a test checked the result it observed.
- **[*Teaching Concurrent Software Design: A Case Study Using Android*](https://arxiv.org/abs/1705.02899).** Use the UI examples to identify what can be tested directly and what depends on asynchronous scheduling.
- **[*Tests as Maintainable Assets via Auto-Generated Spies: A Case Study Involving the Scala Collections Library's Iterator Trait*](https://ecommons.luc.edu/cs_facpubs/230/).** Compare checking the final result with checking how an implementation interacts with a collaborator.
