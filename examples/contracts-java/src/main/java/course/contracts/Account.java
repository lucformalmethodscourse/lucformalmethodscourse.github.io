package course.contracts;

import static com.github.valid8j.classic.Ensures.ensure;
import static com.github.valid8j.classic.Requires.require;
import static com.github.valid8j.pcond.forms.Printables.predicate;

/** An integer balance checked at construction and at withdrawal boundaries. */
final class Account {
  private int balance;
  private final boolean faulty;

  /** Starts with a nonnegative balance; faulty mode deliberately subtracts one extra unit. */
  Account(final int balance, final boolean faulty) {
    this.balance = balance;
    this.faulty = faulty;
    checkInvariant();
  }

  /** Withdraws a positive amount at most equal to the balance; detection does not roll back. */
  void withdraw(final int amount) {
    require(amount, predicate("positive amount within balance", a -> a > 0 && a <= balance));
    checkInvariant();
    final int oldBalance = balance;
    balance -= amount;
    if (faulty) {
      balance--;
    }
    ensure(balance, predicate("balance equals old balance minus amount", b -> b == oldBalance - amount));
    checkInvariant();
  }

  /** Returns the observed balance, including after a failed check for diagnosis. */
  int balance() {
    return balance;
  }

  /** Checks a condition independent of the amount of any particular withdrawal. */
  private void checkInvariant() {
    ensure(balance, predicate("nonnegative balance", b -> b >= 0));
  }
}