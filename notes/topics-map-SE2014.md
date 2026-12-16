# COMP 335/435 Formal Methods: Mapping of Course Topics to SE2014 Knowledge Areas

This document maps *COMP 335/435: Formal Methods in Software Engineering* at Loyola University Chicago against the [ACM/IEEE SE 2014 Curriculum Guidelines for Undergraduate Degree Programs in Software Engineering](https://www.acm.org/binaries/content/assets/education/se2014.pdf) and its sample formal methods course (Appendix B.4).

Designed for CS/SE juniors, seniors, and graduate students who enter with discrete mathematics and core computer science foundations, COMP 335/435 treats introductory software engineering context, discrete structures, and unit testing (Chapters 2–4) as a brisk three-week level-setting ramp—pivoting early to property-based/stateful testing (`jqwik`) and inductive invariant proofs.

The remaining 12 weeks cover four complementary verification approaches—interactive theorem proving in **Lean 4** (Ch. 5), relational modeling in **Alloy 6** (Ch. 6), state-machine model checking in **TLA+/TLC** (Ch. 7), and runtime verification with `icontract` and `PyContract` (Ch. 8). Across the full 15-week term, these modules are paired with seven 1-hour group activities, culminating in a capstone method-selection and evidence-audit workshop (Ch. 9).

The following table provides the SEEK-aligned mapping for a total of 45 instructional hours @ 50 min/hr.

| Reference | Title | Bloom level (k,c,a) | Essential vs. Desirable (E/D) | Hours (est.) | COMP 335/435 Coverage |
| --- | --- | --- | --- | --- | --- |
| FND.mf.1–3 | Functions, relations, sets; Basic logic (propositional & predicate); Proof techniques (inductive) | a | E | 2.5 | Ch. 3 (Discrete structures recap; reachability & inductive invariant bridge); Ch. 5 (Lean 4 proofs) |
| FND.ef.4 | Systems development (e.g., security, safety, performance, effects of scaling, feature interaction) | k | E | 1.5 | Ch. 1–2 (Safety vs. liveness, software supply chain, Android memory safety) |
| CMP.ct.5 | Assertions, design by contract, and defensive programming | a | E | 3.0 | Ch. 8 (Runtime verification with `icontract` executable contracts) |
| CMP.ct.10 | Concurrency primitives (e.g., semaphores and monitors) | a | E | 3.0 | Ch. 7 (Concurrent systems in TLA+, concurrency group activity) |
| MAA.md.1 | Modeling principles (e.g., decomposition, abstraction, generalization, projection/views, use of formal approaches) | c | E | 2.5 | Ch. 1, 6, 7 (Abstraction & modeling across Alloy 6 and TLA+) |
| MAA.md.2 | Preconditions, postconditions, invariants, and design by contract | c | E | 3.0 | Ch. 1, 3, 8 (State invariants, action contracts, `leftpad` formal spec activity) |
| MAA.md.3 | Introduction to mathematical models and formal notation | k | E | 2.0 | Ch. 3, 5–7 (Translating informal requirements to formal notation) |
| MAA.tm.2 | Behavioral modeling (e.g., state diagrams, use case analysis, interaction diagrams, FMEA, fault trees) | a | E | 4.0 | Ch. 1, 7 (State-machine modeling in TLA+, behavioral modeling group activity) |
| MAA.af.1 | Analyzing form (e.g., completeness, consistency, and robustness) | c | E | 2.0 | Ch. 1, 6 (Vacuous satisfaction, checking what Alloy constraints permit/exclude) |
| MAA.af.2 | Analyzing correctness (e.g., static analysis, simulation, and model checking) | a | E | 6.0 | Ch. 6–8 (Alloy bounded analysis, TLA+/TLC model checking, `PyContract` RV) |
| MAA.af.4 | Formal analysis (e.g., theorem proving) | k | E | 4.5 | Ch. 5 (Interactive theorem proving in Lean 4, Activity 2; labeled `MAA.af.3` in SE2014 B.4) |
| REQ.rv.6 | Formal requirements analysis | — | D | 1.5 | Ch. 1–2, 6–7 (Formalizing safety/liveness and resource-ownership requirements) |
| DES.dd.4 | Design notations (e.g., class/object diagrams, UML, state diagrams, formal specification) | c | E | 2.0 | Ch. 6–7 (Relational & state-machine design specifications) |
| DES.ev.3 | Formal design analysis | — | D | 2.0 | Ch. 6–7 (Analyzing FIFO queue, resource sharing, dependency-graph designs) |
| VAV.fnd.1 | V&V objectives and constraints | k | E | 2.0 | Ch. 2, 4, 9 (Test oracles, lifecycle evidence, method-selection & evidence-audit workshop) |
| VAV.tst.1 | Unit testing and test-driven development | a | E | 0.5 | Ch. 4 (Example-based unit testing with JUnit recap) |
| VAV.tst.3 | Coverage analysis and structure-based testing | a | E | 0.5 | Ch. 4 (JaCoCo line & branch coverage) |
| VAV.tst.11 | Testing tools and automation | a | E | 1.5 | Ch. 4 (Property-based & stateful testing with `jqwik` `@Property`) |
| SEC.dev.5 | Security-related verification and validation | a | E | 0.5 | Ch. 1, 2 (Supply-chain/dependency scanning, safety-critical V&V) |
| PRF.com.4 | Presentation skills | a | E | 0.5 | Ch. 9 / Week 15–16 (Individual/group presentation: required for grad, extra credit for undergrad) |
| **Total** | | | | **45.0** | *(45 instructional hours × 50 min = 2,250 min)* |