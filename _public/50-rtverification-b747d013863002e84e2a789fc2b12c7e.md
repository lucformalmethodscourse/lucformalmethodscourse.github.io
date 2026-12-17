(chapter-rtverification)=

# Runtime Verification

The microwave door opens. The controller logs `heating off`, but an independent sensor still reports that heating is on. Would your monitor raise an alarm? **It depends on which signal you gave it.** A check of the controller's state and a check of observed heating are two different experiments.

In {ref}`chapter-modelchecking`, TLC explored the behaviors a model permits. **Runtime verification** evaluates a property against observations from particular executions. Here you'll check operations as they happen, replay logs to find violations across calls, and learn to distinguish an observed failure from an obligation that is still pending or a condition you cannot observe.

| Technique in this chapter | When the check runs | What it can tell you |
|---|---|---|
| **Online:** executable contracts with `icontract` | At a call boundary, as part of the running program | Whether that checked invocation met its contract |
| **Offline (post-hoc):** event replay with PyContract | After the program has recorded a trace | Whether that trace contains a violation or leaves obligations outstanding |

These are deployment choices, not limits of the libraries. PyContract evaluates one event at a time; feed it live events and it can also run online. Conversely, recording events online doesn't mean you're checking them online. The path is **execution** $\rightarrow$ **instrumentation** $\rightarrow$ **observations** $\rightarrow$ **monitor** $\rightarrow$ **verdict**. A response to the verdict is a separate design decision. Testing chooses or generates runs; a monitor can check observations from a test run or from ordinary use.

## 1. Online: Check a withdrawal as it happens

An account starts at 100 dollars of monies. Withdrawing 30 should leave 70 monies. Leaving 69 is wrong even though the balance is nonnegative. We need three different claims:

| Contract | When it applies | Requirement |
|---|---|---|
| Precondition | Before entering `withdraw` | The amount is positive and at most the old balance |
| Postcondition | When `withdraw` returns normally | The new balance is the old balance minus the amount |
| Class invariant | At designated object boundaries | The balance is nonnegative |

In Hoare notation, this is $\{balance=b ∧ 0<a\le b\}\; withdraw(a)\; \{balance=b-a\}$. Read it as a *partial correctness* claim: if the precondition holds and the command terminates normally, the postcondition holds. It doesn't promise termination. A proof would establish this for all relevant executions; the decorators below evaluate the conditions on calls that actually happen. As with Alloy and TLA+, we need to distinguish the pre-state from the post-state.

### Run the contract, then break the implementation

Save the block as `withdrawal.py` and run `uv run withdrawal.py`. Each Python block in this chapter is a separate script with inline dependency metadata. Use Python 3.12 with `uv`; the PyContract scripts also need Git for the pinned source install. The examples were checked with Python 3.12, `icontract` 2.7.3, and the PyContract revision named in the scripts.

```python
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["icontract==2.7.3"]
# ///
"""Check account operations synchronously, including a deliberate fault."""

from icontract import ensure, invariant, require, snapshot
from icontract.errors import ViolationError


@invariant(lambda self: self.balance >= 0, "nonnegative balance")
class Account:
    """An integer balance with a controlled faulty implementation for comparison."""

    def __init__(self, balance: int, *, faulty: bool = False) -> None:
        """Initialize the balance before the first invariant check."""
        self.balance = balance
        self._faulty = faulty

    @require(lambda self, amount: 0 < amount <= self.balance, "admissible amount")
    @snapshot(lambda self: self.balance, name="balance")
    @ensure(lambda self, amount, OLD: self.balance == OLD.balance - amount,
            "subtract exactly the requested amount")
    def withdraw(self, amount: int) -> None:
        """Debit an admissible amount; a failed postcondition does not undo it."""
        self.balance -= amount + (1 if self._faulty else 0)


def try_withdraw(account: Account, amount: int) -> None:
    """Show the check's outcome and the balance left in this scratch account."""
    try:
        account.withdraw(amount)
        print(f"Accepted {amount}: balance={account.balance}")
    except ViolationError as exc:
        print(exc)
        print(f"After failure: balance={account.balance}")


if __name__ == "__main__":
    try_withdraw(Account(100), 30)
    try_withdraw(Account(100), 101)
    try_withdraw(Account(100), -10)
    try_withdraw(Account(100, faulty=True), 30)
    try:
        Account(-1)
    except ViolationError as exc:
        print(exc)
```

| Experiment | What to look for |
|---|---|
| Withdraw 30 from 100 | Balance 70; no violation |
| Withdraw 101 or −10 | The precondition stops the call before the body; balance still 100 |
| Faulty withdrawal of 30 | The postcondition reports the wrong result; balance stays **69** |
| Construct an account with −1 | The invariant reports an invalid initial object state |

`@snapshot` captures the integer balance before the call and makes it available as `OLD.balance`. `@ensure` checks it after a normal return. The default class invariant is checked after initialization and at public method boundaries, not after every internal mutation. Use the [icontract usage guide](https://icontract.readthedocs.io/en/latest/usage.html) for exact check boundaries and optimization settings. Keep contract predicates free of side effects: diagnostics may evaluate their expressions again. These examples assume checks are enabled; don't use optional checks as your only production input validation. A postcondition doesn't check a path that raises from the body, and **detecting a bad update is not rolling it back**. Catching the exception here is for diagnosis, not advice to keep using a damaged object.

### A full queue is not a caller error

Return to the capacity-three queue in {ref}`chapter-testing` and {ref}`chapter-specification`. `offer` on a full queue is a **valid call**. It must return `False` and preserve the queue. A precondition demanding available space would remove exactly the case that needs checking. `poll` on an empty queue likewise returns `None` without changing it.

Save as `checked_queue.py`; run `uv run checked_queue.py`. The snapshot stores a tuple of integers, not a reference to the live list.

```python
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["icontract==2.7.3"]
# ///
"""Check the course queue's result and abstract contents at each call."""

from icontract import ensure, invariant, snapshot
from icontract.errors import ViolationError

CAPACITY = 3


@invariant(lambda self: len(self.items) <= CAPACITY, "capacity")
class Queue:
    """A FIFO of integer items; full offers are rejected without mutation."""

    def __init__(self, *, corrupt_rejection: bool = False) -> None:
        """Start empty, optionally enabling a faulty full-offer branch."""
        self.items: list[int] = []
        self._corrupt_rejection = corrupt_rejection

    @snapshot(lambda self: tuple(self.items), name="items")
    @ensure(lambda self, item, result, OLD:
            (result, tuple(self.items)) ==
            ((True, OLD.items + (item,)) if len(OLD.items) < CAPACITY
             else (False, OLD.items)), "append or preserve")
    def offer(self, item: int) -> bool:
        """Append if space exists; otherwise report a normal rejection."""
        if len(self.items) == CAPACITY:
            if self._corrupt_rejection:
                self.items[0] = item
            return False
        self.items.append(item)
        return True

    @snapshot(lambda self: tuple(self.items), name="items")
    @ensure(lambda self, result, OLD:
            (result, tuple(self.items)) ==
            ((OLD.items[0], OLD.items[1:]) if OLD.items else (None, ())),
            "return and remove the oldest item")
    def poll(self) -> int | None:
        """Remove the oldest item, or report an empty queue."""
        return self.items.pop(0) if self.items else None


if __name__ == "__main__":
    for faulty in (False, True):
        queue = Queue(corrupt_rejection=faulty)
        try:
            print([queue.offer(item) for item in (7, 9, 2, 4)])
            print([queue.poll() for _ in range(4)])
        except ViolationError as exc:
            print(exc)
            print(f"Contents after failed check: {queue.items}")
```

Predict which check catches replacement at capacity. Then try two independent mutations: change `pop(0)` to `pop()`; or, in the **offer** contract only, return the list itself from `@snapshot` and explicitly convert `OLD.items` to a tuple in the postcondition. For the second experiment keep the rest of the script, but insert the scratch call `Queue().offer(7)` after the class and before the demonstration. The aliased “old” list has already changed when the postcondition runs, so even this correct offer is diagnosed incorrectly. A tuple of integers preserves the values needed here; a tuple of mutable objects would not preserve their past internal state. Snapshots have a cost, so capture the abstract state the property needs, not necessarily the entire object graph.

Compare [the two rejections](#fig-rejection-contract) with [Chapter 4's response-only test](#fig-stateful-reference-model). Why can the contract report the replacement before a `poll` exposes it? Would that comparison still be reliable if the snapshot were just another reference to the same list?

```{code} text
:label: fig-rejection-contract
:caption: Two rejections, one unchanged queue

                 Before offer(4)

                    [7, 9, 2]
                         │
                  Capture snapshot
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
        Correct rejection      Faulty rejection

        Result: False          Result: False
        State: [7, 9, 2]       State: [4, 9, 2]
              │                     │
              ▼                     ▼
        Postcondition          Postcondition
           satisfied              violated
```

The saved tuple records the contents before `offer(4)`. Both method bodies produce `False` and leave three items, but only one preserves the contents. In the faulty case, the postcondition raises before that result reaches the caller. The check reports the change; it does not undo it.

```{tip} Audit the proposal: Don't exclude a valid call
An AI assistant suggests adding a precondition that `offer` may be called only when there is room. Has it fixed rejection or changed what the caller is allowed to do? Use the {ref}`reviewed requirement <req-prose-to-rule>` to decide.

Offering to a full queue is allowed. A postcondition that checks only the proposed return value would miss replacement of an existing item. To test both obligations, exercise a full queue and compare the saved logical sequence with the sequence after the call.
```

(queue-model-to-test)=
### From a model history to an implementation test

The {ref}`Alloy witness <fig-bounded-fifo-history>` for `showFullHistory` describes a capacity-three queue that fills, rejects an offer, and drains in order. We can turn that witness into a test by hand. Name its four item atoms `7`, `9`, `2`, and `4` in offer order. `Accepted` and `Rejected` become `true` and `false` in Java (`True` and `False` in Python). A poll with no item becomes `null` or `None`, respectively.

If we also compare states, we need a way to read the implementation state as a model state. That mapping is an **abstraction function**. For the Python queue, read `items` from front to back as a sequence. For a circular buffer, the physical array order would not necessarily be the queue order. Spare cells are not queued items.

Start with a fresh, empty queue. Each row describes one completed sequential call; do not turn an Alloy idle step or loop marker into an extra call.

| Step | Call | Expected Python result | Expected contents after the call |
|---:|---|---|---|
| 1 | `offer(7)` | `True` | `[7]` |
| 2 | `offer(9)` | `True` | `[7, 9]` |
| 3 | `offer(2)` | `True` | `[7, 9, 2]` |
| 4 | `offer(4)` | `False` | `[7, 9, 2]` |
| 5 | `poll()` | `7` | `[9, 2]` |
| 6 | `poll()` | `9` | `[2]` |
| 7 | `poll()` | `2` | `[]` |
| 8 | `poll()` | `None` | `[]` |

**Predict, then compare.** If a rejected offer replaces the oldest item, when do the contents first disagree with the model? If the caller could observe only return values and execution continued, when could it first tell? Run `uv run checked_queue.py` and compare its two executions with your prediction.

The correct Python run agrees with the witness. In the faulty run, the contents become `[4, 9, 2]` at step 4; `icontract` reports the violation and the demonstration does not poll that queue. In a response-only test without that contract, the fourth call would still return `False`. The next poll would reveal the mismatch by returning `4` instead of `7`. The Java regression in {ref}`chapter-testing` checks for this later evidence by draining the queue after rejection.

Starting with a model and selecting calls to exercise is **model-based testing**. **Trace validation** starts with a recorded execution instead. Given a complete sequential log of calls and responses from a known empty queue, take each recorded call in order, apply the abstract rule, and compare the expected and recorded responses. Stop at the first disagreement; if the log starts midway or has missing calls, you may not have enough evidence to give a verdict. For a nondeterministic model, the log need only match the observations of *some* permitted execution, not a particular witness chosen in advance.

A matching replay is evidence about that run at the points you observed. It does not cover duplicates, storage wraparound, or overlapping calls unless you exercise those cases and the model describes them. A refinement proof would establish a correspondence for all executions covered by its assumptions, rather than comparing a selected set of runs.

## 2. Offline: Replay a resource lifecycle

Each operation may succeed locally while the session as a whole is wrong. A file can be opened, used successfully, and never closed. To check this policy we need a history, not just the latest return value.

We'll use **logical handle IDs**, not paths: opening the same path through two distinct handles is not a repeated open. An observed open starts an obligation for that ID. A read is legal only while the handle is open. A matching close discharges the obligation; another open before the close is an immediate violation. Here the policy requires closure **before the declared end of the session**, not simply at some unspecified point in the future.

### Capture first, check later

Save the block as `file_lifecycle.py`. Its `record` command runs a small file reader and writes JSON Lines records after successful operations. Its `replay` command has no access to the input files or reader state: it consumes only the saved log. The dependency points to the [runtime verification PyContract project](https://github.com/pyrv/pycontract) at a specific Git revision, not a package selected by name alone.

```python
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "pycontract @ git+https://github.com/pyrv/pycontract.git@e378eed38699bcff33e2ae71426e6b161690cdfa",
# ]
# ///
"""Record a file session, or audit a saved JSON Lines trace without rerunning it."""

import argparse
from dataclasses import dataclass
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import TextIO

from pycontract import AlwaysState, HotState, Monitor, data, error, initial, ok
from pycontract import ErrorState, OkState


@dataclass(frozen=True)
class FileEvent:
    """A successful observed file operation on a logical handle."""

    operation: str
    handle: str


@dataclass(frozen=True)
class SessionEnd:
    """An explicit declaration that the observed session has finished."""


def decode(line: str) -> FileEvent | SessionEnd:
    """Decode a record; reject unsupported schemas rather than ignoring them."""
    match json.loads(line):
        case {"op": "end"}:
            return SessionEnd()
        case {"op": ("open" | "read" | "close") as operation, "handle": str() as handle}:
            return FileEvent(operation, handle)
        case _:
            raise ValueError(f"invalid trace record: {line.rstrip()}")


class FileLifecycle(Monitor):
    """Track one outstanding close per logical handle."""

    @initial
    class Listen(AlwaysState):
        """Stay active so future opens can create new obligations."""

        def transition(self, event: FileEvent) -> "FileLifecycle.OpenHandle | ErrorState | None":
            """Check protocol guards against the obligations before this event."""
            active = self.exists(FileLifecycle.OpenHandle, handle=event.handle)
            if event.operation == "open":
                if active:
                    return error(f"{event.handle}: repeated open")
                return self.OpenHandle(event.handle)
            if not active:
                return error(f"{event.handle}: {event.operation} without an open")
            return None

    @data
    class OpenHandle(HotState):
        """Record a close obligation that must be gone when the session ends."""

        handle: str

        def transition(self, event: FileEvent) -> OkState | None:
            """Discharge only this handle's obligation on its matching close."""
            if event.operation == "close" and event.handle == self.handle:
                return ok
            return None


def emit(log: TextIO, operation: str, handle: str) -> None:
    """Record an operation after the program has successfully performed it."""
    log.write(json.dumps({"op": operation, "handle": handle}) + "\n")


def record(path: Path, *, prefix: bool) -> None:
    """Run a reader; optionally stop recording before the last close."""
    with TemporaryDirectory() as directory, path.open("w", encoding="utf-8") as log:
        sample = Path(directory) / "sample.txt"
        sample.write_text("example\n", encoding="utf-8")
        with sample.open(encoding="utf-8") as first:
            emit(log, "open", "A")
            with sample.open(encoding="utf-8") as second:
                emit(log, "open", "B")
                first.readline()
                emit(log, "read", "A")
                second.readline()
                emit(log, "read", "B")
            emit(log, "close", "B")
        if not prefix:
            emit(log, "close", "A")
            log.write('{"op":"end"}\n')


def replay(path: Path) -> int:
    """Audit records in order; only a declared session end triggers end checks."""
    monitor = FileLifecycle()
    ended = False
    with path.open(encoding="utf-8") as log:
        for line in log:
            if ended:
                raise ValueError("records after the declared session end")
            event = decode(line)
            if isinstance(event, SessionEnd):
                ended = True
            else:
                monitor.eval(event)
    pending = sorted(state.handle for state in monitor.get_all_states()
                     if isinstance(state, FileLifecycle.OpenHandle))
    if ended:
        monitor.end()
    if monitor.errors_found():
        print("Violation observed")
        return 1
    if not ended:
        print(f"Incomplete observation; pending handles: {pending}")
    else:
        print("No violation in this completed session")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    subcommands = parser.add_subparsers(dest="command", required=True)
    capture = subcommands.add_parser("record")
    capture.add_argument("log", type=Path)
    capture.add_argument("--prefix", action="store_true")
    audit = subcommands.add_parser("replay")
    audit.add_argument("log", type=Path)
    args = parser.parse_args()
    if args.command == "record":
        record(args.log, prefix=args.prefix)
    else:
        raise SystemExit(replay(args.log))
```

```sh
uv run file_lifecycle.py record session.jsonl
uv run file_lifecycle.py replay session.jsonl
uv run file_lifecycle.py record prefix.jsonl --prefix
uv run file_lifecycle.py replay prefix.jsonl
```

Pause after the second open in the log. There are two active `OpenHandle` states in addition to the persistent listener. Closing B removes only B's state. The listener checks whether an ID is already active before creating a new obligation; `ok` removes the matching obligation without removing the listener. An unmatched event leaves a hot state active. The transport record is read once in file order; the monitor doesn't explore alternative histories.

| Experiment | Expected result |
|---|---|
| Replay `session.jsonl` | Both obligations discharged; no violation in the completed session |
| Replay `prefix.jsonl` | A still pending, even though the actual reader cleaned up outside the observation |
| Add `{"op":"end"}` on a new line in a copy of `prefix.jsonl` | Reports A still open at the declared end; this deliberately changes what the trace claims |
| Duplicate the first `open` record in a scratch log | Repeated open at the second record |
| Start a scratch log with `{"op":"read","handle":"A"}` | Read without an open |
| Repeat a `close` or reuse an ID after closing it | The former violates the policy; the latter starts a fresh obligation |

Before looking at [the three endings](#fig-file-lifecycle), predict which handles are still outstanding after `Close(B)`. What further evidence would justify a violation rather than a pending obligation?

```{code} text
:label: fig-file-lifecycle
:caption: Three endings for a handle trace

Observed event       Outstanding handles
Initial              {}
Open(A)              {A}
Open(B)              {A, B}
Read(A)              {A, B}
Read(B)              {A, B}
Close(B)             {A}
                       │
         ┌─────────────┼───────────────┐
         ▼             ▼               ▼
      Close(A)    Log truncated    SessionEnd
         │             │           declared now
         ▼             ▼               │
        {}          A pending          ▼
         │                         Violation:
         ▼                         A still open
      SessionEnd
         │
         ▼
      No violation
```

Sets show active handle obligations, not the persistent listener. After `Close(B)`, compare the completed recording (left), a truncated log (middle), and a scratch log that explicitly declares completion (right). The verdict is about the recording, not about whether the underlying reader actually leaked a handle.

The CLI returns a nonzero status for a reported violation. A zero status for an incomplete observation is **not** a clean-session verdict; read the summary. For online monitoring with the same state machine, send the `FileEvent` values directly from the instrumented calls to `eval`. Keep the meaning of `SessionEnd` unchanged. This would move detection earlier but would not add information about operations you didn't instrument.

### When is an unfinished obligation a violation?

| Evidence | What you can conclude |
|---|---|
| A second `Open(A)` with no intervening `Close(A)` | A violation on this prefix, assuming the event stream is complete and ordered |
| A matching `Close(A)` | That particular obligation is fulfilled; later opens can create new ones |
| `Open(A)` followed by a pause or truncated log | The close is pending; later observations could change the verdict |
| `Open(A)` followed by a trustworthy session end with no close | A violation of the *close-before-end* policy |

An end-of-file is not evidence that the program finished. `end()` means we've declared the observation complete for this property; that's why the code doesn't call it on an ordinary prefix. An unbounded eventuality such as `Open(A) ~> Close(A)` can fail along an infinite behavior. In the previous chapter TLC could describe an infinite counterexample with a loop. A runtime monitor cannot conclude that a finite wait will continue forever. These descriptions of evidence aren't a claim that PyContract implements a particular three-valued temporal logic.

## 3. A deadline makes waiting observable

“Every request eventually gets a response” and “every request gets a response **within five seconds**” differ even on a finite observation. With an inclusive deadline, a request at time 0 can still succeed at time 5. If you know the complete record up through time 6, absence of a timely response now constitutes a violation. A later response doesn't erase it.

Before checking [the deadline observations](#fig-response-deadline), predict whether a reply exactly at time 5 is late. If the application goes quiet, what would let the monitor decide that time has passed? Could an eventual reply erase an established violation?

```{code} text
:label: fig-response-deadline
:caption: Five observations around an inclusive deadline

0   1   2   3   4   5   6 s    Observation and verdict
                    ║
●───────────────●   ║          Reply at 4: timely
●───────────────────●          Reply at 5: timely
●───────────────────╫───●      Reply at 6: late
●───────────○       ║          Clock at 3: pending
●───────────────────╫───○      Clock at 6: missed
                    ║
              Inclusive deadline
```

Each row is a separate trace starting with a request at time 0. A filled endpoint after the request marks a reply; an open endpoint marks a clock observation without a reply. The deadline includes time 5. A clock event at time 6 establishes a miss only when the stream is complete and ordered through that observation.

Save as `deadlines.py`; run `uv run deadlines.py`. This small reference monitor uses only the standard library so you can see exactly when it decides. The input is a complete, nondecreasing stream through each reported time, with at most one outstanding request per ID. A clock event makes time visible when the application is otherwise quiet. The script uses synthetic time, not sleeps or production timing assumptions.

```python
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = []
# ///
"""Replay inclusive request deadlines with deterministic clock observations."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Request:
    """An accepted request starts a deadline for its ID."""

    when: int
    request_id: str


@dataclass(frozen=True)
class Response:
    """A response identifies the request it fulfills."""

    when: int
    request_id: str


@dataclass(frozen=True)
class Clock:
    """Advance observed time even when no request or response occurs."""

    when: int


type Event = Request | Response | Clock


def audit(events: list[Event]) -> tuple[list[str], list[str]]:
    """Return violations and still-pending IDs for this ordered trace prefix."""
    waiting: dict[str, int] = {}
    overdue: set[str] = set()
    violations: list[str] = []
    last_time = 0
    for event in events:
        if event.when < last_time:
            raise ValueError("observations must be in timestamp order")
        last_time = event.when
        for request_id, deadline in waiting.items():
            if event.when > deadline and request_id not in overdue:
                violations.append(f"{request_id}: deadline {deadline} missed")
                overdue.add(request_id)
        match event:
            case Request(when, request_id):
                if request_id in waiting:
                    raise ValueError(f"request ID already outstanding: {request_id}")
                waiting[request_id] = when + 5
            case Response(_, request_id):
                if request_id not in waiting:
                    raise ValueError(f"response without a request: {request_id}")
                del waiting[request_id]
                overdue.discard(request_id)
            case Clock():
                pass
    return violations, sorted(waiting.keys() - overdue)


if __name__ == "__main__":
    for trace in (
        [Request(0, "A"), Response(4, "A")],
        [Request(0, "A"), Response(5, "A")],
        [Request(0, "A"), Response(6, "A")],
        [Request(0, "A"), Clock(3)],
        [Request(0, "A"), Clock(6)],
        [Request(0, "A"), Request(1, "B"), Response(3, "B"), Clock(6), Response(7, "A")],
    ):
        violations, pending = audit(trace)
        print(f"violations={violations}; pending={pending}")
```

The first two responses meet the deadline; the third is late. With only `Clock(3)`, A is pending; with `Clock(6)`, the deadline has been missed. In the interleaved trace, B meets its own deadline and A's late reply doesn't clear the recorded violation. With no later event at all the monitor can't tell whether time has advanced. A production online monitor may need a timer callback; a post-hoc one may need a trusted end-of-window record. If a timely response can arrive *at the observer* after a clock event, this example's completeness assumption fails. Define whether your deadline refers to occurrence or reception and how you know all earlier events have arrived before deciding.

## 4. Return to the microwave: What did we actually measure?

Checking that `Cancel` sets the controller's heating flag to off is an online **operation contract**. An offline **trace monitor** can instead check every observed door/heating pair, and remember whether observed heating has yet to stop. Neither can infer physical behavior from commands alone.

Save as `microwave_replay.py` and run `uv run microwave_replay.py`. These deterministic fixtures stand in for saved, coherent snapshots. The two faulty event orders come from {ref}`chapter-modelchecking`; the normal countdown and finite nonprogress prefix exercise the other interpretations. No trace here claims to be real telemetry. The rule below is evaluated at samples, not between them.

```python
# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "pycontract @ git+https://github.com/pyrv/pycontract.git@e378eed38699bcff33e2ae71426e6b161690cdfa",
# ]
# ///
"""Replay controller or independent heating observations from the same fixtures."""

from dataclasses import dataclass

from pycontract import AlwaysState, ErrorState, Monitor, error, initial


@dataclass(frozen=True)
class Sample:
    """One coherent observation, keeping command and independent reading separate."""

    door_open: bool
    command_on: bool
    measured_on: bool


@dataclass(frozen=True)
class Observation:
    """What the monitor actually receives after choosing its signal."""

    door_open: bool
    heating: bool


class DoorSafety(Monitor):
    """Check the door invariant for each observed snapshot."""

    @initial
    class Inspect(AlwaysState):
        """Keep checking after valid and invalid samples alike."""

        def transition(self, event: Observation) -> ErrorState | None:
            """Report the unsafe combination if it is visible in this sample."""
            if event.door_open and event.heating:
                return error("open door with heating on")
            return None


def replay(samples: list[Sample], *, independent: bool) -> tuple[bool, str]:
    """Replay one prefix; report safety and the status of its shutoff obligation."""
    monitor = DoorSafety()
    saw_heat = False
    pending = False
    for sample in samples:
        heating = sample.measured_on if independent else sample.command_on
        monitor.eval(Observation(sample.door_open, heating))
        saw_heat |= heating
        pending = heating  # A later off discharges all preceding on observations.
    shutoff = "pending" if pending else ("fulfilled" if saw_heat else "not triggered")
    return monitor.errors_found(), shutoff


if __name__ == "__main__":
    off = Sample(False, False, False)
    on = Sample(False, True, True)
    open_off = Sample(True, False, False)
    open_on = Sample(True, True, True)
    fixtures = {
        "normal countdown": [off, on, off],
        "unsafe start": [open_off, open_on],
        "unsafe opening": [off, on, open_on],
        "nonprogress prefix": [off, on, on],
        "healthy opening": [off, on, open_off],
        "command/measurement disagreement": [off, on, Sample(True, False, True)],
    }
    for name, trace in fixtures.items():
        print(f"{name} / controller: {replay(trace, independent=False)}")
        print(f"{name} / measurement: {replay(trace, independent=True)}")
```

The pair printed is `(door violation observed, shutoff status)`. The unsafe starts and openings violate door safety. The normal countdown fulfills a shutoff obligation. The nonprogress prefix leaves it pending, not violated. In the last two fixtures, the controller-only monitor receives identical observations. Only the independent measurement distinguishes the safe sample from the unsafe one. To turn pending shutoff into a finite violation, specify a **different** property with a deadline and instrument time as in the previous exercise. A numerical deadline in that experiment would be a classroom parameter, not an appliance safety recommendation.

**Are your observations atomic?** If a controller emits `DoorOpened` and `HeatOff` separately for a single modeled transition, checking the invariant after each notification may confuse a reporting order with an actual intermediate state. Agree on what a snapshot means and where to take it. Do not batch events merely to hide an intermediate state that really is observable and matters to the requirement.

Using [the two observation paths](#fig-observation-projections), explain whether a more sophisticated controller-only monitor could distinguish these fixtures. What information would it need that the command log does not supply?

```{code} text
:label: fig-observation-projections
:caption: What can the monitor see?

                          Healthy run    Faulty run
                          ───────────    ──────────
Door                      Open           Open
Stop command              Off            Off
Measured heating          Off            ON

Command-only observer:    (open, off)  = (open, off)
                          Cannot distinguish the runs.

Measurement observer:     (open, off)  ≠ (open, on)
                          No violation   Violation
                          at this sample
```

The traces differ only in the final independent reading. The command log cannot distinguish them; the measurement can, but tells us nothing about behavior between samples.

:::{proof:proposition} Indistinguishable observations
:label: prop-monitor-observations

Let $\pi$ map executions to observation traces and let $P$ be the property. If $\pi(\tau_1)=\pi(\tau_2)$ but $P(\tau_1)\ne P(\tau_2)$, no monitor receiving only that trace can classify both executions correctly.
:::

:::{proof}
The monitor has the same input in both cases, so the verdict it produces from that input cannot be correct for both executions.
:::

This is a limit of the observation interface, not a shortcoming of PyContract.

## Engineering the observation path

Choose what counts as an observed operation: an attempted call, a successful return, a controller command, or a measured effect. The {ref}`microwave abstraction <microwave-modeling-boundaries>` uses one heating variable; the observer must decide whether it stands for a command, a report, or a measured effect. If an untrusted component, AI-generated or otherwise, writes its own monitor events, which failure might it omit? What independent observation could expose it?

Record correlation IDs, relevant timestamps, and an explicit session boundary when the property needs them. Consider where logs might lose or reorder records and whether a replay should report incomplete evidence rather than a false clean result. Boundaries matter on the monitor side too: the file monitor needs memory for outstanding handles, and queue snapshots copy state on each call.

An inline check adds latency and can change the schedule of a concurrent program. An asynchronous monitor reduces coupling but may see late or missing observations. Measure the impact rather than assuming monitoring is transparent. Finally, a **report** does not prevent the behavior or restore a safe state. If a design uses a watchdog or a fallback controller, evaluate that response, its latency, and what happens when the monitor itself is wrong or unavailable.

## Practice

1. **Contracts:** Add a withdrawal fee. State the new precondition and postcondition. Show a withdrawal that passes the old precondition but should be rejected under the new contract.
2. **Trace replay:** Extend the file protocol with read-only and writable handles. Find an illegal write and a pending close. Explain why dropping a `close` from a log is not proof that the program leaked a handle.
3. **Deadlines:** Compare response at time 5, response at 6, and no response with an observation ending at 5. What must the observer know before it can report a missed deadline in an out-of-order stream?
4. **Transfer:** Monitor the print-buffer lab from {ref}`chapter-modelchecking`. Require each completed job to have been submitted and each accepted job to be accounted for at a trustworthy session end. Which identifiers and event boundaries do you need?
5. **From observation back to specification:** Suppose a monitor reports that the microwave heated while the door was open, even though TLC found no door-safety violation in the configured model. Give three possible explanations. For each, say what evidence you would seek and which method you would use next. Start by checking whether the model and monitor mean the same thing by “heating.”
6. **COMP 435 extension:** In the retry example, design a monitor for duplicate delivery after observer restart or reuse of a message ID. Exhibit two executions it cannot distinguish and propose a minimal additional observation. Alternatively, measure contract and event-monitor overhead on the same workload and explain how instrumentation could change the schedules observed.
7. **Model-derived replay:** Use Alloy's `showDuplicate` witness instead of `showFullHistory`. Name the single item atom, predict the responses, and replay the calls on a fresh Java or Python queue. Why would a set be an inadequate reference model? Name one behavior the replay leaves untested. **COMP 435 extension:** For a circular buffer with a head index and item count, describe how to recover FIFO order and what initialization and each operation must preserve.

## One requirement, four kinds of evidence

Return to “the microwave must not heat while its door is open.” Each module asks a different question of a different artifact:

| Approach | Evidence | What that evidence doesn't establish |
|---|---|---|
| Interactive theorem proving | A checked argument that modeled actions preserve the invariant | That the abstraction accurately describes the implementation |
| Relational modeling and analysis | Instances or counterexamples in the selected scope | What happens outside those bounds or beyond the modeled constraints |
| State-machine modeling and model checking | A counterexample or completed check for the configured model | That deployed hardware and software follow that model |
| Runtime verification | A verdict on observed calls or trace events | What happened outside those observations or what will happen in future runs |

Testing can supply executions to check, and a runtime finding can send us back to revise the model, property, or instrumentation. For every result, ask: **What did we analyze? What did we ask it to establish? What assumptions made the answer possible? What remains unchecked?**

## Where we go next

A runtime finding can tell you where to look next. If a trace exposes behavior your model omits, revise the model and check whether other executions can produce the same failure. If the model checker finds a counterexample, turn its relevant steps into a regression test when you can reproduce them in the implementation. If the trace cannot distinguish a controller command from its physical effect, refine the instrumentation before drawing a stronger conclusion.

In the {ref}`chapter-summary`, we'll revisit the learning outcomes and compare how proofs, model checks, tests, and monitors contribute different kinds of evidence. Carry the microwave question forward: what combination of evidence would justify the door-safety claim, and what would still be uncertain?

## Further reading

- **Yliès Falcone, Klaus Havelund, and Giles Reger, [*A Tutorial on Runtime Verification*](https://pure.manchester.ac.uk/ws/portalfiles/portal/33443611/FULL_TEXT.PDF) (IOS Press, 2013).** Start with Sections 4 and 5, where a rover's resource-allocation rules motivate what its Java software needs to record. Compare tracking each resource grant with tracking each open file handle in our replay example. Then pick one requirement and compare how two of the tutorial's monitoring notations express it.
- **Christian Colombo and Gordon J. Pace, [*Runtime Verification: A Hands-On Approach in Java*](https://link.springer.com/book/10.1007/978-3-031-09268-8) (Springer, 2022).** Start with **Manual Monitoring** to see how checks like ours look in Java. **Symbolic Automata** offers another way to express monitor states and transitions that depend on event data. For extensions of the worked examples, read **Monitoring Real-Time Properties** alongside the deadline exercise and **Offline Runtime Verification** alongside file-trace replay. Institutional access may be required.
- **[Runtime Verification With TeSSLa](https://tessla.io/rv-tutorial/).** This optional tutorial instruments C code and checks the resulting timed event streams. Compare where it produces and timestamps events with where the Python examples record them. TeSSLa isn't required for this module.
