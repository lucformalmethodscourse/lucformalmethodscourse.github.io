# Executable Java contracts

These examples accompany the Testing, Specification, and Runtime Verification chapters. `BoundedQueue` is the implementation tested against an independent list model and reused through the `CheckedQueue` boundary. `Account` distinguishes caller error from a faulty implementation.

With JDK 25, run from this directory:

```sh
./gradlew test
./gradlew run
```

Use `gradlew.bat` on Windows. The wrapper resolves valid8j, JUnit, and jqwik; no Python is needed. The demonstration reports an invalid withdrawal before updating the account and detects a faulty withdrawal that leaves 69 rather than 70. It then replays the capacity-three Alloy witness with three fresh queues. The checked correct queue matches all eight responses. On the faulty queue, the contract detects corruption at offer 4; the response-only replay first detects it at poll 5. These failures are intentional and do not make `run` fail.