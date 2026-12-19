package course.contracts;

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
