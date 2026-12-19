# Course Java testing and contract examples

These examples accompany the Testing, Specification, and Runtime Verification chapters:

- `PalindromeTest`: example-based, table-driven, and property-based tests for a stateless recognizer.
- `QueueExceptionTest`: testing an expected exception on `java.util.Queue.remove()`.
- `BoundedQueue` and `BoundedQueueTest`: stateful property-based testing of a capacity-three FIFO queue against an independent list model.
- `Account`, `CheckedQueue`, `ContractsTest`, and `ContractDemo`: executable design by contract with valid8j, distinguishing caller errors from implementation defects and replaying the Alloy full-queue witness on the same `BoundedQueue`.

With JDK 25, run from this directory:

```sh
./gradlew test
./gradlew run
```

Use `gradlew.bat` on Windows. The included Gradle wrapper resolves valid8j, JUnit Jupiter, and jqwik; no separate Gradle installation or Python environment is needed. `test` runs all 16 checks (seven in `PalindromeTest`, one in `QueueExceptionTest`, four in `BoundedQueueTest`, and four in `ContractsTest`).

`run` reports an invalid withdrawal before updating the account and detects a faulty withdrawal that leaves 69 rather than 70. It then replays the capacity-three Alloy witness with three fresh queues. The checked correct queue matches all eight responses. On the faulty queue, the contract detects corruption at offer 4; the response-only replay first detects it at poll 5. These failures are intentional and do not make `run` fail.
