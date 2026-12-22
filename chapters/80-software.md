(appendix-software)=

# Appendix: Course Software

**Work locally by default.** The worked examples are small enough that you don't need cloud computing to run them. Start with Git, a terminal, and an editor. Then install each tool when you reach the corresponding part of the course. If you can't install software on your device or don't have reliable access to one, see *Getting help* below.

## What to install and when

| When | Install or obtain | What the build or script supplies |
| --- | --- | --- |
| Getting started | Git and an editor; VS Code is recommended | — |
| Module 0: {ref}`chapter-testing` | JDK 25 | Gradle wrapper, jqwik, JUnit Jupiter, and valid8j |
| Module 1: {ref}`chapter-theoremproving` | Lean 4 through Elan; the Lean 4 extension for interactive work | — |
| Module 2: {ref}`chapter-specification` | Alloy 6 Analyzer (or `make setup` in `buildsystem-alloy`) | — |
| Module 3: {ref}`chapter-modelchecking` | Reuse JDK 25; obtain the TLC JAR | — |
| Module 4: {ref}`chapter-rtverification` | Reuse JDK 25; install `uv` and Git | valid8j via Gradle wrapper; Python 3.13 and PyContract via `uv` |

Use the versions listed in the chapters when reproducing their results. The first setup or run may need internet access to fetch tools and dependencies. You don't need MyST or the book's publishing tools to run the examples.

## Common development environment

Install [Git](https://git-scm.com/install/) if `git --version` doesn't work in your terminal. Use an editor and a terminal you are comfortable with. [Visual Studio Code](https://code.visualstudio.com/) is a good default, especially for Lean's interactive proof view. Add extensions only as you need them. When following commands in the book, open the terminal in the directory containing the example files.

The [course repositories](https://github.com/lucformalmethodscourse) are public; you don't need a GitHub account to read or clone them. When working from a repository, follow its README. When it includes the Gradle Wrapper (`gradlew` or `gradlew.bat` on Windows), prefer `./gradlew test`: the wrapper downloads and uses the Gradle version specified by the repository, so you don't need a separate Gradle installation.

## Module 0: Software testing

```{index}
single: Java; tool setup
```

Install [JDK 25](https://adoptium.net/temurin/releases/?version=25), not just a Java runtime: compiling the tests requires `javac`. Check `java -version` and `javac -version`. You don't need to install Gradle separately: both [`examples/contracts-java`](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/tree/main/examples/contracts-java) in the textbook source checkout and [microwave-java](https://github.com/lucformalmethodscourse/microwave-java) include a Gradle wrapper that resolves jqwik, JUnit Jupiter, and valid8j automatically.

`examples/contracts-java` contains all four introductory Java examples from {ref}`chapter-testing` and {ref}`chapter-rtverification`: `PalindromeTest`, `QueueExceptionTest`, the shared `BoundedQueue` and `BoundedQueueTest`, and the `Account` and `CheckedQueue` contract checks.

**Check your setup:** From `examples/contracts-java`, run `./gradlew test` (or `gradlew.bat test` on Windows). Open `build/reports/tests/test/index.html` and confirm that all **16 tests** passed: seven in `PalindromeTest`, one in `QueueExceptionTest`, four in `BoundedQueueTest`, and four in `ContractsTest`. Gradle counts each property once, not each generated trial. A successful build with zero tests does not verify the setup. You can also run `./gradlew --version` to confirm which JDK Gradle uses.

## Module 1: Interactive theorem proving

```{index}
single: Lean; installation and execution
```

Follow the [official Lean installation guide](https://lean-lang.org/install/) to set up Lean and the Lean 4 extension for VS Code. Elan manages Lean versions; in an existing project, use the toolchain selected by its `lean-toolchain` file. The chapter was checked with Lean 4.36.0 and needs only Lean core, not Mathlib.

**Check your setup:** Save the first `applyImplication` example from {ref}`chapter-theoremproving` as `FirstProof.lean`. In VS Code, move the cursor through the proof to see the goal change in InfoView; after the final tactic, there should be no goals left. For an independent terminal check with the chapter's toolchain, run:

```sh
elan run leanprover/lean4:v4.36.0 lean FirstProof.lean
```

## Module 2: Relational modeling and analysis

```{index}
single: Alloy Analyzer; installation and execution
```

Download the standalone [Alloy Analyzer](https://alloytools.org/download.html). Use Alloy 6.2.0 to match the worked runs. Open the Analyzer itself for interactive exploration: editor syntax highlighting doesn't run a solver or let you inspect the resulting instances. If you download the JAR, launch it with `java -jar` followed by the downloaded filename.

For the dependency-graph lab in [buildsystem-alloy](https://github.com/lucformalmethodscourse/buildsystem-alloy), you can also use its `Makefile` with GNU Make and `curl`: `make setup` downloads Alloy 6.2.0, `make check-all` runs all three stages headlessly, and `make gui MODEL=unrestricted` opens the Analyzer interactively.

**Check your setup:** Open `ownership.als` from {ref}`chapter-specification`. Execute `showOwnership` and inspect its instance in the Visualizer. Then execute `twoProcesses`: the counterexample should show two processes owning the same resource. That counterexample is the expected result, not an installation failure.

## Module 3: State-machine modeling and model checking

```{index}
single: TLC; installation and execution
```

Reuse the JDK from Module 0. Get `tla2tools.jar` from [TLA+ release v1.7.4](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4) to match the chapter's TLC 2.19 runs. The [TLA+ extension for VS Code](https://github.com/tlaplus/vscode-tlaplus) is useful for editing and running models. Use the downloaded JAR when you want to reproduce a run with the exact TLC version from the chapter.

**Check your setup:** Save `Jugs.tla` and `Jugs.cfg` from {ref}`chapter-modelchecking` next to the JAR. Run the chapter's command from that directory:

```sh
java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC -workers 1 -config Jugs.cfg Jugs.tla
```

`Invariant Unsolved is violated` is the expected result: the trace shows how to reach the puzzle's goal. If TLC checks a different property or finds no violation, first confirm that you used the configuration that includes `Unsolved`.

## Module 4: Runtime verification

```{index}
single: PyContract; execution setup
```

Install [`uv`](https://docs.astral.sh/uv/getting-started/installation/) and check `uv --version`. Keep Git available for the pinned PyContract source dependency. `uv` resolves Python 3.13 for both the standalone scripts in {ref}`chapter-rtverification` (using their complete `# /// script` blocks) and the microwave's locked `rv` project. Don't install the libraries globally or substitute a similarly named package for the pinned one.

**Check your setup:** With JDK 25, run `./gradlew test` and `./gradlew run` in `examples/contracts-java` in the textbook source checkout. The account and queue demo reports expected failures. Then save `file_lifecycle.py` and prepare the fixtures from {ref}`chapter-rtverification`:

```sh
uv run file_lifecycle.py session.jsonl
uv run file_lifecycle.py prefix.jsonl
```

The complete fixture reports no violation; the prefix leaves a handle **pending**. For the microwave, follow the [companion's setup](https://github.com/lucformalmethodscourse/microwave-java) to build its launcher. Both Java projects resolve valid8j through Gradle. On Windows, use `gradlew.bat`; the microwave README gives the Windows launcher path.

## Getting help

If a command isn't found, start with your terminal's `PATH`. If a command finds the wrong tool version, check which executable your terminal or editor picked. If the tool runs but the result differs from the book, check your working directory, the files you copied, and the configuration you supplied. Some examples intentionally produce failed checks or counterexamples; compare the diagnostic with the chapter's expected result before changing the setup.

When asking for help, include your operating system and architecture, tool version, exact command, relevant file or repository revision, and the expected and actual results. Paste the diagnostic as text if possible.

If you can't work locally, contact the instructor early to find an alternative for the current module. Check [Loyola's campus computing resources](https://www.luc.edu/its/dms/computerlabssoftware/) before relying on a lab machine for a specific tool. [GitHub Codespaces](https://docs.github.com/en/codespaces/troubleshooting/troubleshooting-included-usage) can help with terminal-based examples, but has usage limits and isn't the default route for the graphical Alloy exercises. See {ref}`appendix-syllabi` for examples of course communication and remote participation policies.

## Contributing to course examples

Use the repository linked from the chapter to locate the relevant example and its instructions. If you find a reproducible setup problem, a missing boundary case, or a counterexample worth sharing, an issue or pull request can be a useful course contribution. Check whether you're looking at a fork; if issues are disabled, follow the upstream link to the original repository. See {ref}`appendix-syllabi` for an example of course participation expectations.
