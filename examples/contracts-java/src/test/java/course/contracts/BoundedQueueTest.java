package course.contracts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import net.jqwik.api.Arbitraries;
import net.jqwik.api.Arbitrary;
import net.jqwik.api.Example;
import net.jqwik.api.ForAll;
import net.jqwik.api.Property;
import net.jqwik.api.Provide;

/** Compares a bounded FIFO queue with a list model over sequential histories. */
class BoundedQueueTest {
  private static final int CAPACITY = 3;

  /** A request in a sequential test history; polls and offers are always legal. */
  private sealed interface Action permits Offer, Poll {}
  private record Offer(int value) implements Action {}
  private record Poll() implements Action {}

  /** Checks the empty-queue boundary independently of the generator. */
  @Example
  void emptyQueueReturnsNull() {
    assertNull(new BoundedQueue().poll(), "poll on an empty queue");
  }

  /** Uses distinct values so returning the newest item would fail. */
  @Example
  void twoItemsComeOutInInsertionOrder() {
    var queue = new BoundedQueue();
    assertTrue(queue.offer(7), "first offer");
    assertTrue(queue.offer(9), "second offer");
    assertEquals(7, queue.poll(), "first poll");
    assertEquals(9, queue.poll(), "second poll");
  }

  /** Rejects an offer at capacity without changing which items can be polled. */
  @Example
  void fullQueueRejectsOfferAndPreservesContents() {
    var queue = new BoundedQueue();
    assertTrue(queue.offer(7), "first offer");
    assertTrue(queue.offer(9), "second offer");
    assertTrue(queue.offer(2), "offer at the last available slot");
    assertFalse(queue.offer(4), "offer to a full queue");
    // Drain the queue: returning false alone doesn't show that its contents survived.
    assertEquals(7, queue.poll(), "first original item");
    assertEquals(9, queue.poll(), "second original item");
    assertEquals(2, queue.poll(), "third original item");
    assertNull(queue.poll(), "no extra item");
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
        assertEquals(hasRoom, queue.offer(offer.value()), context);
      } else {
        Integer oldest = model.isEmpty() ? null : model.remove(0);
        assertEquals(oldest, queue.poll(), context);
      }
    }
  }
}
