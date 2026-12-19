package course.contracts;

import com.github.valid8j.pcond.validator.exceptions.PostconditionViolationException;
import com.github.valid8j.pcond.validator.exceptions.PreconditionViolationException;
import java.util.Arrays;
import java.util.List;
import java.util.function.IntPredicate;
import java.util.function.Supplier;

/** Replays named account cases and the Alloy full-queue witness without requiring a terminal. */
final class ContractDemo {
  private static final List<Object> EXPECTED = Arrays.asList(true, true, true, false, 7, 9, 2, null);

  /** Runs the checked and response-only paths using a fresh queue for each replay. */
  static void main() {
    withdrawal("Correct", 30, false);
    withdrawal("Caller error", 101, false);
    withdrawal("Faulty", 30, true);

    final var correct = new CheckedQueue(new BoundedQueue());
    replay("Correct queue (checked)", correct::offer, correct::poll);
    final var checkedFault = new CheckedQueue(new BoundedQueue(true));
    replay("Faulty queue (checked)", checkedFault::offer, checkedFault::poll);
    final var observableFault = new BoundedQueue(true);
    replay("Faulty queue (responses only)", observableFault::offer, observableFault::poll);
  }

  /** Reports caller and implementation failures separately; discards the account after the run. */
  private static void withdrawal(final String label, final int amount, final boolean faulty) {
    final var account = new Account(100, faulty);
    try {
      account.withdraw(amount);
      System.out.printf("%s withdrawal: balance %d%n", label, account.balance());
    } catch (PreconditionViolationException | PostconditionViolationException violation) {
      System.out.printf("%s withdrawal (balance %d): %s%n", label, account.balance(), violation.getMessage());
    }
  }

  /** Stops at the first disagreement so the printed step identifies when evidence is available. */
  private static void replay(final String label, final IntPredicate offer, final Supplier<Integer> poll) {
    final int[] offered = {7, 9, 2, 4};
    for (int i = 0; i < EXPECTED.size(); i++) {
      try {
        final Object actual = i < offered.length ? offer.test(offered[i]) : poll.get();
        if (!java.util.Objects.equals(EXPECTED.get(i), actual)) {
          System.out.printf("%s: step %d expected %s, got %s%n", label, i + 1, EXPECTED.get(i), actual);
          return;
        }
      } catch (PostconditionViolationException violation) {
        System.out.printf("%s: step %d contract violation: %s%n", label, i + 1, violation.getMessage());
        return;
      }
    }
    System.out.printf("%s: all %d responses agree with the witness%n", label, EXPECTED.size());
  }
}