(chapter-softwareengineering)=

# Software Engineering Context

```{index}
single: ! software engineering
```

The {ref}`chapter-overview` showed how a microwave model could pass a check without establishing door safety. Now imagine you're deciding whether to release the controller. Even if the corrected model passes the door-safety check, you still need to know whether the software follows the model, whether the door sensor reports the right state, and whether the hardware actually stops heating. This chapter asks where to look for that evidence and when to revisit it.

```{note} Software engineering
*Software engineering* is the disciplined development, operation, and maintenance of software. It includes deciding what the system must do, designing and implementing it within constraints, and gathering evidence that it behaves as intended.
```

## Evidence across the development life cycle

```{index}
single: software life cycle
single: formal methods; software life cycle
```

These activities need not happen in a fixed order. A failed check can send a team back to the requirements; an incident after release can expose an assumption nobody wrote down.

| Activity | Question for the microwave team | Evidence to gather |
|---|---|---|
| Requirements | Does “stop heating” mean that the controller issues a command or that the hardware actually stops? | A reviewed requirement identifying what is measured, under which conditions, and by when. |
| Design | What happens if the door opens just as the user presses Start? | A state-machine model and a check of the permitted event orderings. |
| Implementation and integration | Does the controller react correctly to sensor inputs, and does the hardware respond? | Tests of the controller and instrumented tests of the integrated device. |
| Operation and maintenance | Does new firmware or a replacement sensor invalidate earlier evidence? | Rerun affected checks and tests; review runtime observations where instrumentation is available. |

```{index}
single: evidence
single: verification; evidence
```

Keep the requirement, the relevant model or component version, the assumptions, and the evidence linked. A model-checking result may still be correct for an old design and no longer support a decision about the current release.

```{index}
single: ! verification
single: ! validation
single: verification; validation distinction
single: specification; validation
```

:::{proof:definition} Verification and validation
:label: def-verification-validation

**Verification** asks whether the artifact under study satisfies a specified property. **Validation** asks whether the specification captures what people need and whether the model is adequate for that question.
:::

```{code} text
:label: fig-evidence-lifecycle
:caption: Evidence across the development life cycle

Requirements     Review what people need
     │
     ▼
Design           Analyze the model
     │
     ▼
Implementation   Test the code
     │
     ▼
Integration      Measure the device
     │
     ▼
Operation        Observe actual runs
     │
     ▼
Maintenance ───▶ Revisit affected assumptions and evidence
```

One route through the evidence, not a fixed development order. If a replacement door sensor reports Open later, predict which results still hold for the unchanged model and which measurements the release team should repeat.

## Software requirements

```{index}
single: nonfunctional requirement
```

The categories below are a way to organize requirements, not a partition. A single requirement can specify both a behavior and a timing constraint. In every category, ask what you would observe or inspect to tell whether the requirement was met.

### Functional requirements

```{index}
single: ! functional requirement
```

:::{proof:definition} Functional requirements

*Functional requirements* describe the specific functions or tasks that the software must perform. These requirements are directly related to the actions and behavior of the system.
:::

Examples:

- When Cancel is accepted, the controller shall end the current heating cycle.
- When the door sensor reports open, the controller shall not accept a request to start heating.

### Static nonfunctional requirements

```{index}
single: ! nonfunctional requirement; static
```

:::{proof:definition} Static nonfunctional requirements

*Static nonfunctional requirements* constrain artifacts such as the design, source, documentation, or release package. Some can be checked without executing the system.
:::

Examples:

- The release package shall include an inventory of the controller's runtime dependencies and their versions.
- The controller's application logic shall access the door sensor only through the designated hardware interface.

### Dynamic nonfunctional requirements

```{index}
single: ! nonfunctional requirement; dynamic
```

:::{proof:definition} Dynamic nonfunctional requirements

*Dynamic nonfunctional requirements* constrain qualities of the running system, such as response time or availability, under stated conditions.
:::

For example, the interval between the physical door opening and heating stopping must not exceed an agreed deadline under specified operating conditions. This is not the same as requiring heating to stop *eventually*, or measuring only how long it takes the controller to issue a command. To make the requirement checkable, agree on the deadline, the measurement points, and which failure conditions it covers. A model that represents time only as a sequence of actions cannot establish a bound in milliseconds without a justified connection to physical time.

(req-prose-to-rule)=
### From an informal requirement to a checkable rule

```{index}
single: requirement
single: requirement; checkable formulation
single: specification
```

Suppose a stakeholder says, “The queue should reject new items when it is full.” How many items make it full? Does rejection mean returning a value, throwing an exception, or waiting for space? Could the operation discard an old item as long as it reports that the queue was full?

| Revision | What the requirement now says | Decision made explicit |
|---|---|---|
| 1 | Reject an offer when the queue is full. | General intent |
| 2 | A queue with three items is full. An offer to a full queue returns `false`. | Capacity and observable result |
| 3 | An offer to a full queue returns `false` and leaves the ordered contents unchanged. | Failure behavior and preservation |
| 4 | For every valid queue state and every offered item, append the item at the tail and return `true` if there is room; otherwise return `false` and preserve the ordered contents. | Both branches and the cases they cover |

```{index}
single: precondition
```

Assume calls are sequential, items may repeat, and the queue starts the operation in a valid state (at most three items). Let $q$ be the sequence before the call, $q'$ its sequence afterward, and $x$ the offered item. Then the two rows below cover every valid input to the operation.

| Before the call | Required result | Required contents $q'$ |
|---|---|---|
| $q$ has fewer than three items | `true` | $q$ with $x$ appended at the tail |
| $q$ has exactly three items | `false` | The same sequence $q$ |

Returning `false` is only half of the rejection rule. For example, if the queue holds `[7, 9, 2]` and the caller offers `4`, returning `false` after replacing `7` with `4` still violates the rule. A full queue is a valid starting state, not a caller error. Confirm these choices with the stakeholder: a blocking or overwriting queue may be useful, but it would be a different requirement. The rule says nothing about overlapping calls.

```{tip} Before you formalize a requirement
1. **Scope:** Which states, inputs, and operations does it cover?
2. **Quantification:** Must every case satisfy it, or is one possible case enough?
3. **Preconditions:** What can the operation assume before it runs?
4. **Boundaries:** What happens exactly at a limit?
5. **Failure:** How is failure reported, and what must remain unchanged?
6. **Observation:** What would you need to see to tell whether the rule was met?
```

**Try it:** “Removing an item from an empty queue should fail.” Write two reasonable interpretations. What would the caller observe under each one, and what would happen to the queue?

### Separate controller requirements from appliance requirements

```{index}
single: microwave controller; requirement specification
single: requirement; controller versus appliance
single: requirement; observation boundary
```

“The microwave must not heat with its door open” is a requirement on the appliance. The controller can satisfy a related rule about its *command* without establishing that the heater obeys it. Keep the two claims separate when deciding what evidence to gather.

| Kind of claim | Example |
|---|---|
| State invariant | If the controller's door state is open, its heating command must be off. |
| Operation behavior | Start with the door open is a valid request that the controller must reject without changing state. |
| Required functionality | A Start request that meets the enabling conditions must turn the heating command on. Always rejecting Start preserves door safety but fails this requirement. |
| Progress | Once the heating command turns on, it must eventually turn off under the stated assumptions about timer events. |
| Physical safety | The appliance must not heat while the physical door is open. A command log alone cannot establish this. |

A contract can check whether the implementation met an obligation on a particular call. The controller still has to enforce its Start guard when those checks are disabled. A test can exercise the guard; a monitor can inspect recorded observations of it. Neither is a substitute for implementing it.

```{index}
single: ! functional core
single: ! imperative shell
```

One way to make these checks easier is to put the transition rules in a *functional core*: given a state and a requested action, compute the next state and the outcome without reading the terminal or writing a log. A thin *imperative shell* reads requests, applies the result, and sends information to the display and the trace recorder. Tests can exercise the transition rules without either adapter. The display and the trace are observations of the controller, not the controller itself.

## The software supply chain

```{index}
single: ! software supply chain
```

The software supply chain encompasses all the steps and components involved in
creating, distributing, and using software. It's analogous to a physical
product's supply chain, where raw materials are transformed into finished
goods. In software, these "raw materials" are source code, libraries,
frameworks, tools, and other software components.

Key stages in the software supply chain include:

1. Development: Writing source code, using libraries and frameworks.
2. Building: Compiling, linking, and packaging the software.
3. Distribution: Publishing and distributing the software (e.g., through
   package repositories).
4. Deployment: Installing and running the software in a production
   environment.
5. Maintenance: Updating and patching the software.

### Dependency management

```{index}
single: ! dependency management
```

Dependency management is a critical part of the supply chain.
Modern software development heavily relies on reusing existing code in the form
of libraries and frameworks (dependencies). Dependency management tools
automate the process of:

- Declaring Dependencies: Specifying which libraries a project needs.
- Resolving Dependencies: Finding and downloading the correct versions of
  required libraries and their own dependencies (transitive dependencies).
- Managing Versions: Handling different versions of libraries and ensuring
  compatibility.
- Building the Project: Integrating the dependencies into the build process.

```{index}
single: ! dependency management; lockfile
```

For example, Gradle projects declare dependencies in `build.gradle.kts`; npm projects declare them in `package.json`. An npm lockfile records the resolved dependency tree. Recording versions helps reproduce dependency selection, but it does not keep artifacts available or show that the chosen components are trustworthy.

Before reading the next two examples, predict whether losing access to Library E could break a clean build of the application. Which paths would you follow to find out?

```{code} text
:label: fig-transitive-dependencies
:caption: Direct and transitive dependencies

                Application
                /         \
               ▼           ▼
        Library A         Library B ──▶ Library D
               │           │
               └─────┬─────┘
                     ▼
               Library C 3.0
                     │
                     ▼
                 Library E
```

An illustrative resolved dependency graph, not the graph of either incident below. Each arrow points to a required component. Two paths reach the same version of C; recording that version does not show whether the artifact is available or whether it behaves correctly.

```{index}
single: dependency management; availability
single: dependency management; security
single: left-pad
single: Log4Shell
```

### Two failures, two different questions

- **Availability — `left-pad`.** In March 2016, [`left-pad` was unpublished from npm](https://blog.npmjs.org/post/141577284765/kik-left-pad-and-npm.html), disrupting builds that depended on it. A proof that the package pads strings correctly would not make its files available, and pinning a version does not help if that version cannot be retrieved. A separate availability measure is to retain approved build inputs in an artifact store and check that a clean build can use them.
- **Security — Log4Shell.** In December 2021, the [Apache Software Foundation documented a serious vulnerability in Log4j 2](https://security.apache.org/blog/cve-2021-44228/). A dependency inventory helps teams identify affected releases and check that updated artifacts actually reach deployment. A specification or proof of an application's business logic does not establish the security of libraries outside its scope.

Both cases involve a dependency, but they call for different evidence. Build checks can show that required artifacts were available in a particular environment. Dependency scanning can flag matches against known advisories. Neither establishes that a library implements a behavioral contract; a proof about that contract does not replace either practice.

## Formal methods in software engineering

```{note} Formal methods
*Formal methods* use mathematical specifications and analysis to state properties precisely and establish results about models, programs, or observed executions under explicit assumptions.
```

```{index}
single: formal methods
```

Start with a claim that matters and ask which uncertainty you need to reduce. If you're unsure what the requirement means, review scenarios with the people who depend on the system. If the risk comes from surprising event orderings, explore a small state-machine model before implementation. If the requirement must hold for arbitrarily many steps, consider an invariant proof. If the uncertainty is sensor timing or an integration assumption, measure it on the device. Several approaches may be needed for a single release decision.

The U.S. Office of the National Cyber Director's 2024 report [*Back to the Building Blocks*](https://bidenwhitehouse.archives.gov/wp-content/uploads/2024/02/Final-ONCD-Technical-Report.pdf) discusses formal methods alongside memory safety. The distinction is useful here: a memory-safe language can rule out certain memory errors, but it does not decide when a controller should accept Start. Conversely, a model check of door safety need not say anything about memory access. Each addresses a different claim.

```{important} Evidence has a scope
Before relying on a result, name the artifact and version, the requirement, the assumptions, and what the check did not cover. Apply the same rule to human-written and AI-generated artifacts: a successful check is useful only if it addresses the requirement you need.
```

(before-you-move-on)=
## Practice

1. A replacement door sensor reports Open later than the old one. Which earlier result might remain valid, and what evidence would you gather again before release?
2. A locked build fails because a transitive dependency is no longer available. What would help you reproduce the build? What different evidence would you need to assess the dependency's behavior?

## Where we go next

In {ref}`chapter-logic`, you'll learn to express conditions like “if the door is open, heating is off” precisely. In {ref}`chapter-testing`, you'll use such conditions to check selected and generated executions of an implementation.

## Further reading

- **NASA, [*Systems Engineering Handbook*](https://www.nasa.gov/reference/systems-engineering-handbook/).** Compare how the handbook treats technical requirements, product verification, and product validation. For the door-sensor exercise, ask which evidence belongs under each of the latter two activities.
- **NIST, [*Secure Software Development Framework*, version 1.1](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf).** Look for the practices on third-party components and protecting releases. Compare evidence about where a dependency came from with evidence about what it does.
- **U.S. Office of the National Cyber Director, [*Back to the Building Blocks*](https://bidenwhitehouse.archives.gov/wp-content/uploads/2024/02/Final-ONCD-Technical-Report.pdf).** Revisit the distinction between ruling out a class of memory errors and establishing a system-specific requirement such as door safety.
