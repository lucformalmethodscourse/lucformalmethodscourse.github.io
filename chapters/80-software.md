(appendix-software)=

# Appendix: Course Software

**Work locally by default.** The worked examples are small enough that you don't need cloud computing to run them. Start with Git, a terminal, and an editor. Then install each tool when you reach the corresponding part of the course. If you can't install software on your device or don't have reliable access to one, see *Getting help* below.

## What to install and when

| When | Install or obtain | What the build or script supplies |
| --- | --- | --- |
| Getting started | Git and an editor; VS Code is recommended | — |
| Part I: {ref}`chapter-testing` | JDK 21 and Gradle for the setup below | jqwik and the JUnit Jupiter assertion API |
| Module 1: {ref}`chapter-theoremproving` | Lean 4 through Elan; the Lean 4 extension for interactive work | — |
| Module 2: {ref}`chapter-specification` | Alloy 6 Analyzer | — |
| Module 3: {ref}`chapter-modelchecking` | Reuse Java; obtain the TLC JAR | — |
| Module 4: {ref}`chapter-rtverification` | `uv`; keep Git available | Python 3.12 (if needed), `icontract`, and PyContract |

Use the versions listed in the chapters when reproducing their results. The first setup or run may need internet access to fetch tools and dependencies. You don't need MyST or the book's publishing tools to run the examples.

## Common development environment

Install [Git](https://git-scm.com/install/) if `git --version` doesn't work in your terminal. Use an editor and a terminal you are comfortable with. [Visual Studio Code](https://code.visualstudio.com/) is a good default, especially for Lean's interactive proof view. Add extensions only as you need them. When following commands in the book, open the terminal in the directory containing the example files.

The [course repositories](https://github.com/lucformalmethodscourse) are public; you don't need a GitHub account to read or clone them. When working from a repository, follow its README and use its build wrapper if it provides one. For example, [hello-jqwik-gradle](https://github.com/lucformalmethodscourse/hello-jqwik-gradle) is a separate example with its own Gradle wrapper; Use ./gradlew test in repositories that provide a wrapper; use the installed gradle command for the standalone setup below.

## Part I: Software testing

Install a JDK, not just a Java runtime: compiling the tests requires `javac`. The examples require **Java 21 or newer**; Java 25 is recommended for new work. [Eclipse Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21) is the minimum course baseline. Install [Gradle](https://gradle.org/install/) for the standalone setup below. Check `java -version`, `javac -version`, and `gradle --version`. The last command tells you which Java installation Gradle uses; your editor can select a different one.

To run the three standalone classes from {ref}`chapter-testing`, create a folder for the project. In it, create `src/test/java/` and save the full class blocks as `PalindromeTest.java`, `BoundedQueueTest.java`, and `QueueExceptionTest.java` in that directory. Save this `build.gradle.kts` at the project root:

```kotlin
plugins {
    java
}

group = "edu.luc.comp335"
version = "1.0.0"

java {
    sourceCompatibility = JavaLanguageVersion.of(21)
    targetCompatibility = JavaLanguageVersion.of(21)
}

repositories {
    mavenCentral()
}

dependencies {
    // jqwik discovers and runs the @Example and @Property methods.
    testImplementation("net.jqwik:jqwik:1.9.2")
    // The queue examples use Jupiter assertions; the engine runs them.
    testImplementation("org.junit.jupiter:junit-jupiter-api:5.11.3")
    testRuntimeOnly("org.junit.jupiter:junit-jupiter-engine:5.11.3")
}

tasks.named<Test>("test") {
    useJUnitPlatform()
}
```

Course repositories may include a Gradle wrapper (./gradlew). When cloning a course example, prefer `./gradlew test` over the installed `gradle` command; the wrapper downloads the correct Gradle version automatically.
**Check your setup:** Run `gradle test` from the directory containing `build.gradle.kts`. All three classes should be discovered and pass before you change the code. Gradle counts tests, not the generated trials within a property. A successful build with zero tests does not verify the setup.

## Module 1: Interactive theorem proving

Follow the [official Lean installation guide](https://lean-lang.org/install/) to set up Lean and the Lean 4 extension for VS Code. Elan manages Lean versions; in an existing project, use the toolchain selected by its `lean-toolchain` file. The chapter was checked with Lean 4.36.0 and needs only Lean core, not Mathlib.

**Check your setup:** Save the first `applyImplication` example from {ref}`chapter-theoremproving` as `FirstProof.lean`. In VS Code, move the cursor through the proof to see the goal change in InfoView; after the final tactic, there should be no goals left. For an independent terminal check with the chapter's toolchain, run:

```sh
elan run leanprover/lean4:v4.36.0 lean FirstProof.lean
```

## Module 2: Relational modeling and analysis

Download the standalone [Alloy Analyzer](https://alloytools.org/download.html). Use Alloy 6.2.0 to match the worked runs. Open the Analyzer itself: editor syntax highlighting doesn't run a solver or let you inspect the resulting instances. If you download the JAR, launch it with `java -jar` followed by the downloaded filename.

**Check your setup:** Open `ownership.als` from {ref}`chapter-specification`. Execute `showOwnership` and inspect its instance in the Visualizer. Then execute `twoProcesses`: the counterexample should show two processes owning the same resource. That counterexample is the expected result, not an installation failure.

## Module 3: State-machine modeling and model checking

Reuse the JDK from Part I. Get `tla2tools.jar` from [TLA+ release v1.7.4](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4) to match the chapter's TLC 2.19 runs. The [TLA+ extension for VS Code](https://github.com/tlaplus/vscode-tlaplus) is useful for editing and running models. Use the downloaded JAR when you want to reproduce a run with the exact TLC version from the chapter.

**Check your setup:** Save `Jugs.tla` and `Jugs.cfg` from {ref}`chapter-modelchecking` next to the JAR. Run the chapter's command from that directory:

```sh
java -XX:+UseParallelGC -cp tla2tools.jar tlc2.TLC -workers 1 -config Jugs.cfg Jugs.tla
```

`Invariant Unsolved is violated` is the expected result: the trace shows how to reach the puzzle's goal. If TLC checks a different property or finds no violation, first confirm that you used the configuration that includes `Unsolved`.

## Module 4: Runtime verification

Install [`uv`](https://docs.astral.sh/uv/getting-started/installation/) and check `uv --version`. Save each script from {ref}`chapter-rtverification` with its complete `# /// script` metadata block. `uv run` uses Python 3.12 for these scripts and resolves their declared dependencies in isolation. Keep Git available for the pinned PyContract source dependency. Don't install the libraries globally or substitute a similarly named package for the pinned one.

**Check your setup:** Save `withdrawal.py` and `file_lifecycle.py` from the chapter, then run:

```sh
uv run withdrawal.py
uv run file_lifecycle.py record session.jsonl
uv run file_lifecycle.py replay session.jsonl
```

The withdrawal script accepts the valid withdrawal and detects the deliberate faults at operation boundaries. The recording command writes an event log; replay checks that saved log in a separate process and reports no violation in the completed session. The chapter also shows how to replay a prefix, where a still-open handle is **pending**, not evidence of a clean or failed completed session.

## Getting help

If a command isn't found, start with your terminal's `PATH`. If a command finds the wrong tool version, check which executable your terminal or editor picked. If the tool runs but the result differs from the book, check your working directory, the files you copied, and the configuration you supplied. Some examples intentionally produce failed checks or counterexamples; compare the diagnostic with the chapter's expected result before changing the setup.

When asking for help, include your operating system and architecture, tool version, exact command, relevant file or repository revision, and the expected and actual results. Paste the diagnostic as text if possible.

If you can't work locally, contact the instructor early to find an alternative for the current module. Check [Loyola's campus computing resources](https://www.luc.edu/its/dms/computerlabssoftware/) before relying on a lab machine for a specific tool. [GitHub Codespaces](https://docs.github.com/en/codespaces/troubleshooting/troubleshooting-included-usage) can help with terminal-based examples, but has usage limits and isn't the default route for the graphical Alloy exercises. See the current {ref}`appendix-syllabi` for course communication and remote participation.

## Contributing to course examples

Use the repository linked from the chapter to locate the relevant example and its instructions. If you find a reproducible setup problem, a missing boundary case, or a counterexample worth sharing, an issue or pull request can be a useful course contribution. Check whether you're looking at a fork; if issues are disabled, follow the upstream link to the original repository. See the current {ref}`appendix-syllabi` for participation expectations.
