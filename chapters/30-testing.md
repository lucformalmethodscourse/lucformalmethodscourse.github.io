(chapter-testing)=

# Software Testing

In {ref}`chapter-logic`, we used a finite sequence of actions to refute a universal claim about a model. A test can do something similar for an implementation: run it on selected inputs or through selected actions, then compare the observed behavior with a requirement. In this chapter, we'll move from handpicked examples to generated histories of a bounded queue, the data structure you'll later model in {ref}`chapter-specification`.

## Purpose

A test needs both a case to execute and an **oracle**: a way to decide whether the outcome is acceptable. The oracle might be a hand-computed answer, an invariant, or a separate reference model. A failure calls for investigation: the implementation, test setup, or oracle may be wrong. A pass means the oracle detected no violation in that execution. Keeping a small failing case as a regression test helps detect the same fault after a change.

## Focus on Correctness

Different requirements call for different observations (see {ref}`chapter-softwareengineering`):

Functional Requirements

> - Testing whether the software performs its intended functions.
> - Includes unit testing, integration testing, system testing, and acceptance testing.

Dynamic Nonfunctional Requirements

> - Assessing aspects like performance, scalability, reliability, and more.
> - Involves performance testing, stress testing, load testing, reliability testing, and more.

Static Nonfunctional Requirements

> - A test runner can also execute checks about artifacts rather than program behavior. For example, an [ArchUnit check](https://github.com/lucproglangcourse/stopwatch-java/blob/main/src/test/java/edu/luc/etl/cs313/android/simplestopwatch/architecture/PackageDependencyTest.java) can inspect dependencies between packages without exercising the application.

## Limitations of Software Testing

Software testing, while crucial, has certain inherent limitations. These constraints impact the extent to which testing can assure software quality and correctness.

Testing is Not Usually Exhaustive

: Testing typically cannot cover every possible scenario or input combination, making it not equivalent to a formal proof of correctness. This limitation means that even after extensive testing, there might still be undetected defects.

Manual Testing is Tedious and Not Easily Replicable

: Manual testing requires significant effort and time, and it is prone to human error. Due to its tedious nature, it can be challenging to replicate precisely, leading to inconsistencies in test results.

Testing is Relative to the Correctness of Specification

: An oracle that checks only queue length won't catch items being returned out of order. Generating more cases doesn't fix a missing assertion. Likewise, an oracle that repeats the implementation's algorithm may repeat its mistake.

These limitations underscore the need for a comprehensive approach to software quality assurance, combining rigorous testing with other methods like code reviews, static analysis, and formal verification techniques.

## Complementary techniques

Static analysis

: Examines code without running selected test cases. Different analyses establish or flag different properties; finding no warning is not a general proof of correctness.

Model checking

: Checks specified properties of a model. An exhaustive finite-state check covers reachable states of the configured model, not necessarily all executions of the implementation. In {ref}`chapter-modelchecking`, you'll use TLA+ to describe behaviors and TLC to check them.

Theorem proving

: Establishes a precise claim from definitions and assumptions. An invariant proof may cover arbitrarily long histories, but a proof of the queue model is not evidence that a particular implementation follows that model unless you establish the connection.

Runtime verification

: Checks properties of the states or events observed during execution. It can reuse a property developed during testing, but it checks an observed run, not behaviors that could have occurred. See {ref}`chapter-rtverification`.

## Testing Types and Techniques

Manual Testing

: Performed by human testers who interact with the software to find defects.

Automated Testing

: Uses tools and scripts to automatically execute tests and compare actual outcomes with expected results.

Black-Box Testing

: Focuses on input and output without considering internal code structure.

White-Box Testing

: Involves testing internal structures or workings of an application, as opposed to its functionality (i.e., looking inside the 'box').

## Levels of Testing

Testing is a vast software engineering topic, encompassing various levels:

- **Unit:** Does the queue preserve first-in, first-out (FIFO) order in isolation?
- **Integration:** Does a producer handle a rejected offer without dropping a message it was required to retry?
- **System:** Does the complete application behave as required when producers outpace consumers?
- **Acceptance:** Does that behavior meet the needs of the people who depend on the system?

These levels are orthogonal to the various testing types, techniques, and tactics.

## Unit Testing Techniques

Automated unit tests make it practical to repeat small checks after each change. Example-based and property-based tests differ in how they choose cases, not necessarily in what component they exercise.

### Unit Test Outcomes

Distinguish a failed assertion from a setup error, unexpected exception, or timeout. A failing assertion compares an observation with an expected result; a crash or timeout may prevent that comparison entirely. Record enough context to reproduce the failure, including the generated input or action sequence when applicable.

### Example-based and table-driven testing

Choose examples to illustrate the contract or exercise a boundary. Consider a queue of capacity three. `offer` adds to the tail and returns `true` if there is room; when full, it returns `false` and leaves the queue unchanged. `poll` removes and returns the oldest item, or returns `null` when empty. The examples below each start with a fresh queue.

| Actions | Expected results, in order | What the example checks |
|---|---|---|
| Poll | `null` | Polling an empty queue |
| Offer 7, offer 9, poll, poll | `true`, `true`, `7`, `9` | FIFO order |
| Offer 7, offer 9, offer 2, offer 4, poll | `true`, `true`, `true`, `false`, `7` | Capacity and preservation of the oldest item |

When several tests follow the same pattern, put the chosen inputs and expected results in a table and execute each row with the same test logic. A table makes the cases easier to read without extending the check beyond those cases.

### Property-Based Testing

Rather than selecting every case yourself, state what must hold for any input or history in the intended domain. For the queue, let $Q$ be the implementation's observable results, and $M$ those of a list-based reference model, starting empty in each case. For the set $\mathcal{H}$ of finite histories of offers and polls, the property is:

$$
\forall h \in \mathcal{H},\quad Q(h) = M(h).
$$

With [jqwik](https://jqwik.net/docs/1.9.2/user-guide.html), a **generator** supplies cases and the test evaluates the property on each case. A failure gives a concrete counterexample; **shrinking** means trying simpler inputs that still fail, such as shorter histories or offers with smaller values. The result need not be globally minimal. The property states a universal claim, but a sampled run does not establish it. Here the generator tests only histories of up to 20 actions and offers only integers from 0 through 9.

### Stateful property testing: a bounded queue

For a stateless function, a generated input can be enough for one trial. For a queue, earlier actions affect later results, so generate a list of actions and run the whole list against a fresh queue and a fresh reference model. Check their results at every step. The code below is a complete `BoundedQueueTest.java` for a Java 17 or newer test project with jqwik. It uses jqwik for both selected examples and generated histories, without a separate assertion library.

```java
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import net.jqwik.api.Arbitraries;
import net.jqwik.api.Arbitrary;
import net.jqwik.api.Example;
import net.jqwik.api.ForAll;
import net.jqwik.api.Property;
import net.jqwik.api.Provide;

/** Compares a bounded FIFO queue with a list model over sequential histories. */
class BoundedQueueTest {
  private static final int CAPACITY = 3;

  /** An integer queue that never holds more than CAPACITY items. */
  private static final class BoundedQueue {
    private final ArrayDeque<Integer> items = new ArrayDeque<>();

    /** Appends an item, or rejects it without changing a full queue. */
    boolean offer(int value) {
      if (items.size() >= CAPACITY) {
        return false;
      }
      return items.offerLast(value);
    }

    /** Removes the oldest item, or returns null when empty. */
    Integer poll() {
      return items.pollFirst();
    }
  }

  /** A request in a sequential test history; polls and offers are always legal. */
  private sealed interface Action permits Offer, Poll {}
  private record Offer(int value) implements Action {}
  private record Poll() implements Action {}

  /** Checks the empty-queue boundary independently of the generator. */
  @Example
  void emptyQueueReturnsNull() {
    expect(null, new BoundedQueue().poll(), "poll on an empty queue");
  }

  /** Uses distinct values so returning the newest item would fail. */
  @Example
  void twoItemsComeOutInInsertionOrder() {
    var queue = new BoundedQueue();
    expect(true, queue.offer(7), "first offer");
    expect(true, queue.offer(9), "second offer");
    expect(7, queue.poll(), "first poll");
    expect(9, queue.poll(), "second poll");
  }

  /** Generates bounded histories including empty histories and repeated actions. */
  @Provide
  Arbitrary<List<Action>> histories() {
    Arbitrary<Action> offers = Arbitraries.integers().between(0, 9).map(Offer::new);
    Arbitrary<Action> polls = Arbitraries.just(new Poll());
    return Arbitraries.oneOf(offers, polls).list().ofMaxSize(20);
  }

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
        expect(hasRoom, queue.offer(offer.value()), context);
      } else {
        Integer oldest = model.isEmpty() ? null : model.remove(0);
        expect(oldest, queue.poll(), context);
      }
    }
  }

  /** Compares nullable results and reports the action that first disagreed. */
  private static void expect(Object expected, Object actual, String context) {
    if (!Objects.equals(expected, actual)) {
      throw new AssertionError(context + ": expected " + expected + ", got " + actual);
    }
  }
}
```

**Try a one-line fault.** In a local copy, change `items.size() >= CAPACITY` to `items.size() > CAPACITY`. The two example tests still pass. A history of four offers exposes the bug: the model rejects the fourth while the implementation accepts it. Run the property and inspect the reported shrink and seed. Then restore the guard and add a regression test for rejecting an offer to a full queue. Keep the generated test too: it can explore histories the regression test doesn't cover.

Notice that the property compares *responses*, not private fields. A bug that silently changes the queue while returning the expected result may only become observable through a subsequent poll. A generator that never polls after a rejection would give weaker evidence about that part of the contract.

## Frameworks and Tools

Various frameworks and tools have arisen to make automated testing easier and more effective.

- Frameworks: “XUnit” and similar frameworks for a variety of languages
- Mocking
- Testing patterns
- Tools for GUI test automation, e.g. Selenium, Espresso
- Build and dependency management tools
- Continuous integration/deployment/delivery pipelines

These topics are typically covered in the [COMP 370/470: Software Quality, Metrics, and Testing](https://catalog.luc.edu/course-descriptions/comp/#:~:text=COMP%20370) course

## Code Coverage for Structure-Based Testing

Coverage shows what the tests exercised, not what they checked. A tool such as [JaCoCo](https://www.jacoco.org/jacoco/trunk/doc/counters.html) can report executed instructions, source lines, and branches. These metrics answer different questions. An unvisited branch suggests a case worth examining; a visited branch tells you nothing about whether the oracle would notice a wrong result.

In the queue example, try filling the queue and then calling `offer` again without checking its return value. On the correct implementation, that call takes the rejection branch. But a test that makes no relevant assertion can still pass after a faulty change. Track behavioral cases as well: did any history reject an offer and then drain the queue, checking that every original item remained in order?

## Code Examples

- [Array queue](https://github.com/lucformalmethodscourse/arrayqueue-java-sbt): Compare its public operations with the queue contract in this chapter before adapting the tests.
- [Console application](https://github.com/lucproglangcourse/consoleapp-java): Identify behavior you can test without a terminal session and behavior that requires an integration test.

## Limitations of Testing (Revisited)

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

## Conclusion

Choose examples for important boundaries and known failures. Use generators to explore combinations you didn't think to write down, and use coverage to spot areas the suite did not exercise. When you need evidence about every possible history, ask what a model check or proof could establish—and how you would connect that result to the implementation.

## Further Reading

We have covered various aspects of testing in other works, including

- [Managing Concurrency in Mobile User Interfaces with Examples in Android](https://arxiv.org/abs/1705.02899)
- [Tests as Maintainable Assets via Auto-Generated Spies: A Case Study Involving the Scala Collections Library's Iterator Trait](https://ecommons.luc.edu/cs_facpubs/230/)
