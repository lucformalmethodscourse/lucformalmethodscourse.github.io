I have reviewed the updated **Spring 2027 Edition** of `formalmethods.pdf` and saved the updated 40-session curriculum map as **`Curriculum Mapping-v6`**.

### Key Updates Detected in `formalmethods.pdf` (Spring 2027 Edition)
* **Runtime Verification tooling (`valid8j`):** Chapter 8 and the software appendix now use **`valid8j`** (via Gradle on JDK 25) for online executable contracts in Java alongside **`PyContract`** (Python 3.13 via `uv`) for offline event-stream monitoring, with `TeSSLa` as optional exploration.
* **Testing & Chapter Structure:** The chapter sequence now matches the renumbering (**Preface** unnumbered, **Ch. 1–9**, and **Ch. 10–12** appendices), with **§1.7.1** (*Course Pacing and Activities*) integrated into the Overview and **Ch. 4** pairing `jqwik` (`@Example` and `@Property`) with JUnit Jupiter Assertions and JaCoCo.
* **Evidence-Audit Capstone:** Chapter 9 formalizes the **"Choose and combine evidence"** audit framework across all four modules and testing.

---

### Updated SE 2014 Curriculum Mapping Table (40.0 Instructional Hours @ 50 min/session)

| Reference | Title | Bloom level (k,c,a) | Essential vs. Desirable (E/D) | Hours (est.) | COMP 335/435 Coverage |
| :--- | :--- | :---: | :---: | :---: | :--- |
| FND.mf.1–3 | Functions, relations, sets; Basic logic (propositional & predicate); Proof techniques (inductive) | a | E | 2.0 | Ch. 3 (Discrete structures recap; reachability & inductive invariant bridge); Ch. 5 (Lean 4 proofs) |
| FND.ef.4 | Systems development (e.g., security, safety, performance, effects of scaling, feature interaction) | k | E | 1.0 | Ch. 1–2 (Safety vs. liveness, software supply chain, Android memory safety) |
| CMP.ct.5 | Assertions, design by contract, and defensive programming | a | E | 2.5 | Ch. 8 (Runtime verification with `valid8j` executable contracts in Java) |
| CMP.ct.10 | Concurrency primitives (e.g., semaphores and monitors) | a | E | 2.5 | Ch. 7 (Concurrent systems in TLA+, concurrency group activity) |
| MAA.md.1 | Modeling principles (e.g., decomposition, abstraction, generalization, projection/views, use of formal approaches) | c | E | 2.0 | Ch. 1, 6, 7 (Abstraction & modeling across Alloy 6 and TLA+) |
| MAA.md.2 | Preconditions, postconditions, invariants, and design by contract | c | E | 2.5 | Ch. 1, 3, 8 (State invariants, action contracts, `leftpad` formal spec activity) |
| MAA.md.3 | Introduction to mathematical models and formal notation | k | E | 2.0 | Ch. 3, 5–7 (Translating informal requirements to formal notation) |
| MAA.tm.2 | Behavioral modeling (e.g., state diagrams, use case analysis, interaction diagrams, FMEA, fault trees) | a | E | 3.5 | Ch. 1, 7 (State-machine modeling in TLA+, behavioral modeling group activity) |
| MAA.af.1 | Analyzing form (e.g., completeness, consistency, and robustness) | c | E | 1.5 | Ch. 1, 6 (Vacuous satisfaction, checking what Alloy constraints permit/exclude) |
| MAA.af.2 | Analyzing correctness (e.g., static analysis, simulation, and model checking) | a | E | 5.5 | Ch. 6–8 (Alloy bounded analysis, TLA+/TLC model checking, `PyContract` RV) |
| MAA.af.4 | Formal analysis (e.g., theorem proving) | k | E | 4.0 | Ch. 5 (Interactive theorem proving in Lean 4, Activity 2; labeled `MAA.af.3` in SE2014 B.4) |
| REQ.rv.6 | Formal requirements analysis | — | D | 1.5 | Ch. 1–2, 6–7 (Formalizing safety/liveness and resource-ownership requirements) |
| DES.dd.4 | Design notations (e.g., class/object diagrams, UML, state diagrams, formal specification) | c | E | 2.0 | Ch. 6–7 (Relational & state-machine design specifications) |
| DES.ev.3 | Formal design analysis | — | D | 2.0 | Ch. 6–7 (Analyzing FIFO queue, resource sharing, dependency-graph designs) |
| VAV.fnd.1 | V&V objectives and constraints | k | E | 2.0 | Ch. 2, 4, 9 (Test oracles, lifecycle evidence, method-selection & evidence-audit workshop) |
| VAV.tst.1 | Unit testing and test-driven development | a | E | 0.5 | Ch. 4 (Example-based unit testing with `jqwik` `@Example` / JUnit Jupiter Assertions) |
| VAV.tst.3 | Coverage analysis and structure-based testing | a | E | 0.5 | Ch. 4 (JaCoCo line & branch coverage) |
| VAV.tst.11 | Testing tools and automation | a | E | 1.5 | Ch. 4 (Property-based & stateful testing with `jqwik` `@Property`) |
| SEC.dev.5 | Security-related verification and validation | a | E | 0.5 | Ch. 1, 2 (Supply-chain/dependency scanning, safety-critical V&V) |
| PRF.com.4 | Presentation skills | a | E | 0.5 | Ch. 9 / End of term (Individual/group presentation: required for grad, extra credit for undergrad) |
| **Total** | | | | **40.0** | *(40 × 50-minute sessions = 2,000 contact minutes)* |

---

### Updated Pacing & Group Activity Schedule (40 × 50-Minute Sessions = 2,000 Minutes)

| Sessions (50 min) | Contact Minutes | Chapters / Module | Group Activities (1h each) & Assessments |
| :--- | :--- | :--- | :--- |
| **5** | 250 min | **Preface & Ch. 1–3** (Overview, SE Context, Discrete Structures) | **Activity 1 (Ch. 2–3):** `leftpad` formal specification; Projects 0a, 0b |
| **3** | 150 min | **Ch. 4: Software Testing** (`jqwik` `@Example`/`@Property`, JUnit Assertions, JaCoCo) | Projects 1a, 1b |
| **5** | 250 min | **Ch. 5: Lean 4** (Interactive Theorem Proving) | **Quiz 1**; **Activity 2 (Ch. 5):** Inductive invariant / step-preservation proof |
| **7** | 350 min | **Ch. 6: Alloy 6** (Relational Modeling & Analysis) | **Test 1**; **Activity 3 (Ch. 6):** Formal software design with Alloy; Group Project 2 |
| **10** | 500 min | **Ch. 7: TLA+ / TLC** (State-Machine Modeling & Model Checking) | **Quiz 2**; **Activities 4 & 5 (Ch. 7):** Behavioral modeling + Concurrency; Projects 3 & 4 |
| **6** | 300 min | **Ch. 8: Runtime Verification** (`valid8j`, `PyContract`, optional `TeSSLa`) | **Test 2**; **Activity 6 (Ch. 8):** Executable contracts & offline trace monitoring |
| **4** | 200 min | **Ch. 9: Summary** + Presentations & Finals | **Activity 7:** Method-Selection & Evidence-Audit Workshop; Presentations; **Quiz 3** |
| **40** | **2,000 min** | **Total (40.0 instructional hours)** | **7 Group Activities + 3 Quizzes + 2 Tests + 7 Projects** |

*(Note: **§1.7.1** in `formalmethods.pdf` currently reflects the 45-hour / 15-week table, so you may want to sync it with this 40-session breakdown.)*

📝 Want me to output a term-agnostic version of this 40-session pacing table as a raw Markdown block so you can paste it straight into **§1.7.1**?