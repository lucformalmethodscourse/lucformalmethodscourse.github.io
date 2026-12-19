package course.contracts;

import static org.junit.jupiter.api.Assertions.*;

import com.github.valid8j.pcond.validator.exceptions.PostconditionViolationException;
import com.github.valid8j.pcond.validator.exceptions.PreconditionViolationException;
import java.util.List;
import org.junit.jupiter.api.Test;

/** Checks expected successes and the detection boundaries of the deliberate defects. */
class ContractsTest {
  /** Boundary amounts are legal, but out-of-domain requests fail before changing the balance. */
  @Test
  void withdrawalDistinguishesCallerErrorFromSuccess() {
    final var account = new Account(100, false);
    assertThrows(PreconditionViolationException.class, () -> account.withdraw(0));
    assertThrows(PreconditionViolationException.class, () -> account.withdraw(101));
    assertEquals(100, account.balance());
    account.withdraw(30);
    assertEquals(70, account.balance());
    account.withdraw(70);
    assertEquals(0, account.balance());
  }

  /** A nonnegative balance does not imply a correct withdrawal, and detection does not undo it. */
  @Test
  void faultyWithdrawalFailsThePostcondition() {
    final var account = new Account(100, true);
    assertThrows(PostconditionViolationException.class, () -> account.withdraw(30));
    assertEquals(69, account.balance());
  }

  /** Checks the complete witness, including a legal rejection and a legal empty poll. */
  @Test
  void checkedQueueAgreesWithTheWitness() {
    final var checked = new CheckedQueue(new BoundedQueue());
    for (final int value : List.of(7, 9, 2)) {
      assertTrue(checked.offer(value));
    }
    assertFalse(checked.offer(4));
    for (final int expected : List.of(7, 9, 2)) {
      assertEquals(expected, checked.poll());
    }
    assertNull(checked.poll());
  }

  /** Uses two fresh runs: the checked one stops at offer 4; the unchecked one continues to poll 5. */
  @Test
  void theSameFaultIsVisibleAtDifferentSteps() {
    final var checked = new CheckedQueue(new BoundedQueue(true));
    final var unchecked = new BoundedQueue(true);
    for (final int value : List.of(7, 9, 2)) {
      assertTrue(checked.offer(value));
      assertTrue(unchecked.offer(value));
    }
    final var violation = assertThrows(PostconditionViolationException.class, () -> checked.offer(4));
    assertTrue(violation.getMessage().contains("rejection preserves FIFO contents"));
    assertFalse(unchecked.offer(4));
    assertEquals(4, unchecked.poll());
  }
}