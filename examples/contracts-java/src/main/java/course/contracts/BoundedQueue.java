package course.contracts;

import java.util.ArrayDeque;
import java.util.List;

/** The shared capacity-three FIFO implementation; has no dependency on contract checking. */
final class BoundedQueue {
  static final int CAPACITY = 3;

  private final ArrayDeque<Integer> items = new ArrayDeque<>();
  private final boolean faulty;

  /** Constructs an empty queue with the intended behavior. */
  BoundedQueue() {
    this(false);
  }

  /** Enables a teaching defect that substitutes a new head on rejection. */
  BoundedQueue(final boolean faulty) {
    this.faulty = faulty;
  }

  /** Appends at the tail or returns false at capacity; correct rejection changes nothing. */
  boolean offer(final int value) {
    if (items.size() >= CAPACITY) {
      if (faulty) {
        items.removeFirst();
        items.addFirst(value);
      }
      return false;
    }
    return items.offerLast(value);
  }

  /** Removes the oldest item, or returns null on an empty queue. */
  Integer poll() {
    return items.pollFirst();
  }

  /** Takes an immutable snapshot in logical FIFO order, not an alias to mutable storage. */
  List<Integer> snapshot() {
    return List.copyOf(items);
  }
}