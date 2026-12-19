Here is the complete inventory of embedded executable examples in `/Users/laufer/Work/writing/lucformalmethodscourse`, followed by a plan to move them out of the textbook repository into standalone companion repositories in `/Users/laufer/Work/teaching/cs335` (so the textbook repository stays focused on prose and publishing, while each executable companion owns its own build and CI).

---

# 1. Inventory of embedded executable examples

## A. Embedded project directory (1 project)

| Location in textbook repo | Contents | Chapters |
| --- | --- | --- |
| [`examples/contracts-java`](/Users/laufer/Work/writing/lucformalmethodscourse/examples/contracts-java) | Full Gradle 9.3 / JDK 25 project: `Account`, `BoundedQueue`, `CheckedQueue`, `ContractDemo`, `PalindromeTest`, `QueueExceptionTest`, `BoundedQueueTest`, `ContractsTest` (16 tests, valid8j 2.1.7, jqwik 1.10.2) | Ch. 4, Ch. 6 (witness), Ch. 8, App. A |

## B. Substantial inline executable scripts & models without a current companion repo (5 items)

| Chapter & lines | Language | Artifact | Lines | Existing repo in `cs335/`? |
| --- | --- | --- | ---: | --- |
| [`chapters/50-rtverification.md:98`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L98) | Python 3.13 + PyContract | `file_lifecycle.py` + JSONL fixtures (`prefix.jsonl`, `session.jsonl`) | 103 | None |
| [`chapters/50-rtverification.md:299`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L299) | Python 3.13 (stdlib) | `deadlines.py` (inclusive request-deadline monitor) | 75 | None |
| [`chapters/35-specification.md:258`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L258) | Alloy 6.2 | `bounded_queue.als` (dynamic FIFO queue + `showFullHistory` witness) | 73 | Uninitialized 15-line stub `boundedqueue-alloy/` (no `.git`, old Alloy 5/static `seq` sketch) |
| [`chapters/40-modelchecking.md:447`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md#L447) | TLA+ | `Retry.tla` (lost acknowledgment / retry) | 40 | None |
| [`chapters/35-specification.md:45`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L45) | Alloy 6.2 | `ownership.als` (+ 2 short follow-up blocks: inconsistent constraints, inventory bounds) | 20 + 11 + 8 | None |

## C. Inline listings already backed by a standalone repo in `/Users/laufer/Work/teaching/cs335` (or pure micro-snippets)

These do **not** need new repositories; they are either already backed by a companion repo or are short instructional snippets meant to be read inline:

| Chapter & lines | Language | Artifact | Backing repo in `cs335/` |
| --- | --- | --- | --- |
| [`chapters/30-testing.md:184,335,369`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L184) | Java | `PalindromeTest`, `BoundedQueueTest` excerpt, `QueueExceptionTest` | Currently `examples/contracts-java` (see Plan Step 1 below); `palindrome-jqwik-gradle` also exists as an older standalone repo |
| [`chapters/30-testing.md:436`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md#L436) | Java | 6-line `add(int x, int y)` illustration | Micro-snippet (keep inline) |
| [`chapters/32-theoremproving.md:26,96`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md#L26) | Lean 4 | `FirstProof.lean` (7L), `relay` transitivity (11L) | Micro-snippets (keep inline; `misc-lean` / `comp163examples-lean` exist if ever desired) |
| [`chapters/32-theoremproving.md:143`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/32-theoremproving.md#L143) | Lean 4 | `Microwave.lean` (55L) | [`microwave-lean`](/Users/laufer/Work/teaching/cs335/microwave-lean) |
| [`chapters/35-specification.md:183`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md#L183) | Alloy 6.2 | `dependencies.als` (33L) | [`buildsystem-alloy`](/Users/laufer/Work/teaching/cs335/buildsystem-alloy) |
| [`chapters/40-modelchecking.md:23`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md#L23) | TLA+ | `Jugs.tla` (38L) | [`diehard-tla`](/Users/laufer/Work/teaching/cs335/diehard-tla) |
| [`chapters/40-modelchecking.md:331`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/40-modelchecking.md#L331) | TLA+ | `LostUpdate.tla` (57L) | [`simpleconcurrency-tla`](/Users/laufer/Work/teaching/cs335/simpleconcurrency-tla) |
| [`chapters/50-rtverification.md:32,54`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md#L32) | Java | `Account.withdraw` (11L) & `CheckedQueue` (1L) excerpts | Currently `examples/contracts-java` (see Plan Step 1 below) |

---

# 2. Plan to move embedded examples to standalone repositories in `/Users/laufer/Work/teaching/cs335`

Removing `examples/` from the textbook repository gives a clean architectural boundary:
- **`lucformalmethodscourse.github.io`** = textbook prose, diagrams, bibliography, and MyST HTML/PDF build (no Gradle wrapper jars or application code in the book repo).
- **`/Users/laufer/Work/teaching/cs335/<name>`** (published under `lucformalmethodscourse/<name>`) = independently runnable, self-verified companion repositories with their own GitHub Actions CI.

## Step 1 — Extract `examples/contracts-java` → `/Users/laufer/Work/teaching/cs335/contracts-java` (Required)

- **Move** the entire `examples/contracts-java/` project cleanly into `/Users/laufer/Work/teaching/cs335/contracts-java` (matching the naming convention of `microwave-java`, `buildsystem-alloy`, `microwave-lean`).
- **Initialize Git** (`main` branch), add `LICENSE` (MIT, matching `microwave-java`), and add a GitHub Actions workflow (`.github/workflows/ci.yml`) running `./gradlew test` and `./gradlew run` on JDK 25 (checking all 16 tests pass and the demo exits 0 with expected step-4/step-5 output).
- **Remove** `examples/contracts-java/` from the textbook repo.
- **Update textbook links** in:
  - [`chapters/30-testing.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/30-testing.md)
  - [`chapters/50-rtverification.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md)
  - [`chapters/80-software.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/80-software.md)
  - [`chapters/85-resources.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/85-resources.md)
  pointing to `https://github.com/lucformalmethodscourse/contracts-java`.

## Step 2 — Extract Chapter 8 Python monitors → `/Users/laufer/Work/teaching/cs335/rv-monitors-py` (Recommended)

- **Create** `/Users/laufer/Work/teaching/cs335/rv-monitors-py` as a compact `uv`-managed Python 3.13 project containing:
  - `file_lifecycle.py` + `fixtures/` (`prefix.jsonl`, `session.jsonl`, `unclosed-end.jsonl`, `repeated-open.jsonl`, `read-without-open.jsonl`)
  - `deadlines.py`
  - `tests/test_monitors.py` (`pytest` suite verifying clean sessions, pending prefixes, expected violations, and all six deadline traces)
  - `pyproject.toml`, `uv.lock`, `README.md`, `LICENSE`, and `.github/workflows/ci.yml` (`uv run --locked --python 3.13 pytest`).
- **Keep** the readable inline listings in [`chapters/50-rtverification.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md) (so students can still read or run them standalone via `uv run`), while linking to `rv-monitors-py` as the authoritative, CI-tested companion with ready-to-use fixtures.

## Step 3 — Upgrade `/Users/laufer/Work/teaching/cs335/boundedqueue-alloy` (Recommended)

- **Promote** the existing non-git stub `/Users/laufer/Work/teaching/cs335/boundedqueue-alloy` into a proper Alloy 6.2 companion repository matching `buildsystem-alloy`'s structure (`Makefile`, `models/bounded_queue.als` containing the exact Chapter 6 dynamic FIFO model with `Capacity`, `RejectedOfferKeepsContents`, `EmptyPollReturnsNoItem`, `TwoItemFIFO`, `showEmptyPoll`, `showOrderedPolls`, `showDuplicate`, and `showFullHistory`, plus `README.md`, `LICENSE`, and CI).
- **Link** it from [`chapters/35-specification.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/35-specification.md), [`chapters/50-rtverification.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/50-rtverification.md) (the model-derived replay section), and [`chapters/85-resources.md`](/Users/laufer/Work/writing/lucformalmethodscourse/chapters/85-resources.md).

## Step 4 — Decide on the remaining small inline models (Optional / low priority)

| Candidate | Recommendation | Rationale |
| --- | --- | --- |
| `ownership.als` (Ch. 6, 20L) | **Keep inline** (do not create a separate repo) | Short enough for students to paste directly into the Alloy Analyzer during Module 2 setup verification (`chapters/80-software.md`). |
| `Retry.tla` (Ch. 7, 40L) | **Keep inline** (or later add a `retry-tla` repo if expanded into a lab) | Self-contained 40-line listing; creating a repo now adds maintenance overhead for minimal gain. |
| `FirstProof.lean` / `relay` (Ch. 5, 7L + 11L) | **Keep inline** | Introductory micro-proofs meant to be typed directly into VS Code InfoView. |

---

# 3. Trade-offs & alignment points

1. **Repo naming for Step 1:** `contracts-java` is concise and already matches our internal name, though it now also hosts `PalindromeTest` and `QueueExceptionTest`. If you prefer a broader name, `testing-contracts-java` or `examples-java` are alternatives—`contracts-java` or `examples-java` are the cleanest.
2. **GitHub remote creation:** Moving repos into `/Users/laufer/Work/teaching/cs335/` locally is immediate, and once you create the corresponding empty repos under `github.com/lucformalmethodscourse/` (or let me create them via GitHub tools if you'd like), the textbook links will resolve live and `links.yml` will pass.
3. **Textbook repo CI:** Once `examples/contracts-java` is extracted, the textbook repo needs **zero** Java/Python example CI of its own—every companion repo runs its own focused CI on its own commits.

Let me know:
- Which steps you want to include (Step 1 only, Steps 1–2, or Steps 1–3)?
- Your preferred repo names (e.g., `contracts-java`, `rv-monitors-py`, `boundedqueue-alloy`)?

No files or repositories have been modified. Please toggle to Act mode when you're ready for me to execute the extraction.