package course.contracts;

import static com.github.valid8j.classic.Ensures.ensure;
import static com.github.valid8j.pcond.forms.Printables.predicate;

import java.util.ArrayList;
import java.util.List;

/** Checks the same FIFO operations against their pre-state; does not repair a failed update. */
record CheckedQueue(BoundedQueue queue) {
  /** A full queue is not a caller error: both the result and resulting contents are checked. */
  boolean offer(final int value) {
    final var before = queue.snapshot();
    final boolean accepted = queue.offer(value);
    final var after = queue.snapshot();
    checkCapacity(after);
    ensure(accepted, predicate("offer succeeds exactly when there is room",
        result -> result == (before.size() < BoundedQueue.CAPACITY)));
    if (accepted) {
      final var expected = new ArrayList<>(before);
      expected.add(value);
      ensure(after, predicate("acceptance appends at the tail", expected::equals));
    } else {
      ensure(after, predicate("rejection preserves FIFO contents", before::equals));
    }
    return accepted;
  }

  /** Checks that poll returns the old head and removes only that head, if present. */
  Integer poll() {
    final var before = queue.snapshot();
    final var result = queue.poll();
    final var after = queue.snapshot();
    checkCapacity(after);
    final var expected = before.isEmpty() ? before : before.subList(1, before.size());
    // Check a boolean so the legitimate null result need not be passed to valid8j.
    ensure(java.util.Objects.equals(result, before.isEmpty() ? null : before.getFirst()),
        predicate("poll returns the previous head or null", matches -> matches));
    ensure(after, predicate("poll removes only the previous head", expected::equals));
    return result;
  }

  /** Checks the capacity invariant on the observed post-state. */
  private static void checkCapacity(final List<Integer> contents) {
    ensure(contents, predicate("within capacity", items -> items.size() <= BoundedQueue.CAPACITY));
  }
}