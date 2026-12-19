---
subtitle: From Requirements to Evidence
numbering:
  title: false
---

# Formal Methods for Software Engineers

<!-- Start of PDF preface excerpt -->

*Welcome! Willkumme! ¡Bienvenidos/as! Benvenuti/e!*

**How do we know our software works?**

This open textbook introduces formal methods as practical tools for software engineers. You'll learn to turn requirements into precise properties, gather evidence about whether software satisfies them, and explain what that evidence leaves open.

We implement the programs under investigation in Java and use Python to analyze recorded executions. Lean, Alloy, and TLA+ let us reason about abstractions of the same systems. The microwave controller runs through the book: a passing test, a checked proof, and an observed trace each answer a different question about it.

The book grew out of [COMP 335/435: Formal Methods in Software Engineering](https://catalog.luc.edu/search/?search=comp+335) in the [Department of Computer Science](https://www.luc.edu/cs/) at [Loyola University Chicago](https://www.luc.edu/). It is written for advanced undergraduate and graduate students, practicing software engineers, and independent learners with a background in programming and discrete mathematics.

```{tip}
**Spring 2027 Edition.** This open textbook is continuously updated. Contributions, corrections, and suggestions are welcome.
Please submit [issues](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/issues)
and [pull requests](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/pulls).
```

## Why study formal methods?

**Your program passes every test you've written. What might you still have missed?**

Passing tests gives you evidence about the cases you tried. It doesn't tell you what happens when two requests arrive in an order you didn't anticipate, or when someone presses Cancel just as a device changes state. **Formal methods** use mathematics to state what a system must do and to check whether a design, program, or observed execution meets those requirements.

Different engineering choices address different risks. In September 2024, [Google reported](https://security.googleblog.com/2024/09/eliminating-memory-safety-vulnerabilities-Android.html) that memory-safety issues accounted for 24% of Android vulnerabilities, down from 76% in 2019, as the team shifted new development toward memory-safe languages. But memory safety alone can't tell you whether a program refunds the right amount or whether a controller shuts off when it should. Those are requirements you have to state and check.

The same question comes up when an AI assistant writes the code. Generating a plausible solution and checking that it meets a requirement are different tasks. A proof assistant such as Lean can check a formal proof regardless of who wrote it. But if the implementation and the specification make the same mistake, what would alert you?

### See it in action: the microwave oven

A microwave oven should never heat with the door open. That's a *safety* requirement. Once heating starts, it should eventually stop. That's a *liveness* requirement.

In our first model of the microwave, heating with the door open is possible. Yet the initial model-checking run reports no errors. **What did we forget to ask the checker?** Try the demo or continue to the {ref}`chapter-overview` to see what a successful check actually tells you.

- [Presentation slides](https://docs.google.com/presentation/d/1JiV463yvAvAq0gPybtmtVe4dumtHiEEf_r6eV1Mo4KE/edit?slide=id.g30ad3e90926_0_44#slide=id.g30ad3e90926_0_44)
- [Model source](https://github.com/lucformalmethodscourse/microwave-tla)

### What you'll do

- **Prove it — interactive theorem proving.** Use Lean to construct and check proofs of precisely stated properties.
- **Model it — relational modeling and analysis.** Use Alloy to describe objects and their relationships, then look for examples and counterexamples within a chosen scope.
- **Explore its behavior — state-machine modeling and model checking.** Describe how a system changes in TLA+, then use TLC to look for sequences of actions that violate a requirement in a finite model.
- **Watch it run — runtime verification.** Use executable contracts and event monitors to check what a program does during observed executions.

Along the way, you'll build on discrete mathematics and use these techniques alongside example-based and property-based testing.

### What you'll take with you

Whether you build web services, embedded systems, or software with an AI assistant, you'll learn to ask: **What exactly must be true, and how do I know it is?** You'll practice choosing evidence that fits the question and explaining what that evidence leaves open.

If you've ever shipped code and wondered “but what did I miss?”, **this book gives you better tools than hope.** As Ignatian engineers, we have a responsibility to consider who depends on our software, what could go wrong, and what evidence of correctness those people deserve.

### How we use languages and tools

Java is our primary implementation language: the goal is to test, specify, and observe the same statically typed program rather than rewrite it for each method. Python is a good fit for analysis tools such as monitors that read recorded executions. Lean, Alloy, and TLA+ let us reason about mathematical models of those systems.

Focus on the requirement, the behavior under investigation, and what the evidence lets you conclude. You don't need to learn how to build a terminal interface, configure a logger, or set up build automation to complete the core exercises.

### Go further with undergraduate research

Curious how formal methods and AI meet in practice? Our [AI4FM project](https://ai4fm.cs.luc.edu/) studies how language models can help people write and check formal specifications. Undergraduate and graduate students contribute to the research, and you don't need prior formal methods experience to get involved.

### Where to begin

- Start with the {ref}`chapter-overview` for the concepts, learning outcomes, and a roadmap through the book.
- Revisit the {ref}`chapter-summary` to compare methods and see how they work together.
- See {ref}`appendix-software` for setup options.
- Consult {ref}`appendix-syllabi` for an example of how to use the book in a combined undergraduate and graduate course.

## Build status and repository

Latest version

: {course-version}`Unknown`

Build status

: [GitHub Actions](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions)

+++ {"no-pdf": true}

[![GitHub Pages](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/main.yml) [![Release PDF](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml/badge.svg)](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/actions/workflows/pdf.yml)

+++

Repository

: [github.com/lucformalmethodscourse/lucformalmethodscourse.github.io](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io)

Releases

: The latest PDF is available at
  [GitHub Releases](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/releases/latest)

## AI Disclosure

This book combines original writing and programming with strategic use of AI assistants via
intentional prompting. AI assistance is not a verification step; examples are checked against
compilers, build configurations, and tests so readers can reproduce the corresponding results.

We may also share selected prompts and analyses; see [related work on ChatGPT and systems programming](https://figshare.com/articles/preprint/Conversations_with_ChatGPT_about_C_Programming_An_Ongoing_Study/22257274). If you spot an error in the book or an example, please [open an issue](https://github.com/lucformalmethodscourse/lucformalmethodscourse.github.io/issues).

## Reusing these materials

You may share and adapt the original textbook content, exercises, and diagrams under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Konstantin Läufer, link to [this book](https://lucformalmethodscourse.github.io/) and the license, and indicate any changes.

The [MIT License](https://opensource.org/license/mit) covers original code examples and formal specifications, including those embedded in the book, as well as build scripts and infrastructure. Third-party materials retain their respective licenses.

### How to cite this book

Läufer, Konstantin. *Formal Methods for Software Engineers: From Requirements to Evidence*. Spring 2027 edition. Figshare, December 2026.

<!-- Keep the reserved DOI as text so MyST does not fetch citation metadata before publication. -->
DOI: `10.6084/m9.figshare.35353159` · [Figshare record](https://figshare.com/articles/book/Formal_Methods_for_Software_Engineers_From_Requirements_to_Evidence/35353159)

```bibtex
@book{laufer2026formal,
  author    = {L{\"a}ufer, Konstantin},
  title     = {Formal Methods for Software Engineers: From Requirements to Evidence},
  edition   = {Spring 2027},
  publisher = {Figshare},
  year      = {2026},
  month     = dec,
  doi       = {10.6084/m9.figshare.35353159},
  url       = {https://doi.org/10.6084/m9.figshare.35353159}
}
```

For updates, see the [online edition](https://lucformalmethodscourse.github.io/).
