# COMP 335/435 Formal Methods: Course Design

Loyola University Chicago

This instructor-facing document records the intended scope, candidate examples, and application ideas for the four principal learning modules. The landing page motivates the course; the Overview introduces the concepts and roadmap; the module chapters teach the techniques. Keep authoritative executable examples in tested source files or example repositories, rather than maintaining a second executable copy here.

## Shared foundations and teaching goals

Software engineering, discrete mathematics, and testing support all four modules. Property-based testing is a bridge from executable properties to formal analysis, not a fifth module. Design by contract is a specification discipline; its runtime application belongs in Module 4. Synthesis is a related topic, not a promised module.

Use the microwave as the introductory example and the main first case study in model checking. Revisit it elsewhere when it clarifies a comparison; use queues, graphs, and resource lifecycles when they fit the technique better. A useful shared sequence is: pose a question, make it precise, examine a result or failure, and explain what remains unchecked.

End each module with the same questions: What artifact was analyzed? What property was stated? What assumptions or bounds were used? What did the result establish, and what did it leave open?

### Example and application status

The fenced snippets below are preserved working drafts, not validated reference examples. Each module lists what must change or be checked before publication. The application lists are a planning inventory: they describe candidate questions, not verified outcomes or claims of tool use. Before presenting a named project as a case study, cite its primary source and identify the tool, artifact, property, and assumptions. Select only a few applications for each module; retain the rest here for project ideas.

## Module 1: Interactive theorem proving

**Tool:** Lean

**Learning goal:** Construct a machine-checked proof and explain which definitions and assumptions justify its conclusion.

Start with propositions as types and proofs as terms, then move from implication and negation to quantified statements and induction. Use an invariant-preservation proof to connect induction with reachable states. Introduce dependent types after students have a reason to express a constraint such as a vector's length in its type.

### Candidate example: transitive reachability

**Before publication:** The example assumes transitivity and proves a consequence of it; it does not prove transitivity or verify a kernel. Interpret the relation as explicitly modeled reachability rather than ordinary access, which need not be transitive. Revise the comments to describe introduction of a negation, then machine-check the final example in the course Lean environment.

```lean4
import Mathlib.Tactic

-- Objective: Prove transitivity of capability confinement with minimal assumptions:
-- `CanAccess` is any transitive relation over subjects/processes `S`.
example {S : Type} (CanAccess : S → S → Prop)
    (h_trans : ∀ {a b c}, CanAccess a b → CanAccess b c → CanAccess a c)
    (untrusted kernel secret : S) :
    ¬ CanAccess untrusted secret →
    CanAccess kernel secret →
    ¬ CanAccess untrusted kernel := by
  -- assume untrusted can reach kernel (proof by contradiction)
  intro h_no_direct h_kernel_secret h_untrusted_kernel
  -- derive that untrusted can reach secret via transitivity
  have h_leak : CanAccess untrusted secret := h_trans h_untrusted_kernel h_kernel_secret
  -- contradict the isolation invariant
  exact h_no_direct h_leak
```

**What the evidence means:** A checked proof establishes the formal proposition relative to its definitions and assumptions. It can cover an unbounded domain without enumerating cases, but it does not show that the formal statement captures the intended requirement or that an implementation matches the model.

### Related Computer and Operating Systems Topics

* Page Table & Virtual Memory Management: Proving address-translation invariants, non-overlapping physical frame allocations, and strict process isolation across multi-level page tables (similar to the seL4 and CertiKOS kernel proofs).  
* Instruction Set Architecture (ISA) & Pipeline Semantics: Formally verifying that out-of-order execution, speculative execution, or register renaming preserves the sequential architectural state defined by an ISA (such as RISC-V).  
* File System Crash Consistency: Proving that journaling or copy-on-write (CoW) file system operations preserve structural invariants and recover to a valid state after arbitrary power-loss crashes (analogous to FSCQ).

### Cyber-Physical & Embedded Systems Applications

* Flight Control & Autopilot Laws: Formally proving stability, envelope protection, and reachability bounds for continuous-time dynamical systems and PID/MPC controllers.  
* Verified Compilers & Code Generation: Ensuring that control models (e.g., Simulink/Lustre) compile down to C or assembly without introducing semantic bugs (similar to CompCert).  
* Cryptographic & Over-the-Air (OTA) Firmware Bootloaders: Proving memory safety and cryptographic signature verification for secure embedded boot sequences.  
* Real-Time Operating System (RTOS) Microkernels: Verifying functional correctness, isolation, and absence of buffer overflows in embedded kernels (analogous to seL4).  
* Collision Avoidance & Hybrid Systems: Proving safety invariants for autonomous vehicle braking maneuvers or aircraft collision-avoidance advisories (ACAS X) using hybrid logic.  
* Floating-Point & Fixed-Point Numerical Accuracy: Bounding rounding and quantization errors in sensor-fusion filters (such as Kalman filters) running on resource-constrained microcontrollers.

## Module 2: Relational modeling and analysis

**Tool:** Alloy

**Learning goal:** Develop a relational specification, interpret an instance or counterexample, and explain what the analysis scope limits.

Start with familiar ideas from entity–relationship or UML class diagrams, then introduce Alloy's precise relational constraints. Generate an instance before checking assertions. Introduce relational join and transitive closure where the graph example needs them, then use mutable relations to connect structure to behavior. The existing bounded queue is a candidate for the extended example.

### Candidate example: directed graph

**Before publication:** The current `fact DAG` excludes cyclic behaviors by assumption; `run` asks for a satisfying behavior, not a preservation proof. Start with an empty graph, separate acyclicity into an assertion, and check it against unrestricted edge addition. Then revise the operation and rerun both the check and a nontrivial instance query. Record the object and temporal scopes and the expected results.

```alloy6
sig Node {
  var edges: set Node
}

fact DAG {
  // No node can reach itself through one or more hops
  always (no n: Node | n in n.^edges)
}

pred step {
  // Either add an edge or leave the graph unchanged
  some u, v: Node | edges' = edges + (u -> v)
  or edges' = edges
}

run { always step and eventually some edges } for 4 Node
```

**What the evidence means:** A satisfying instance shows what the constraints permit. A counterexample shows what the constraints fail to rule out. Finding no counterexample within the selected scope is not a proof for arbitrary object counts.

### Related Computer and Operating Systems Topics

* Weak Memory Models & Cache Coherence Protocols: Modeling load/store buffers, store atomicity, and happens-before relations (such as x86-TSO or ARM relaxed memory) to find counterexample litmus tests that violate sequential consistency.  
* Capability-Based Security & Access Control Matrices: Checking transitivity, revocation, and confinement invariants across OS processes, file descriptors, and capability tables to ensure no unauthorized privilege escalation can occur.  
* Deadlock & Resource Allocation Graphs: Modeling dynamic lock acquisition hierarchies, threads, and mutable ownership relations (var) to detect circular-wait cycles in kernel subsystems.

### Cyber-Physical & Embedded Systems Applications

* Automotive Electronic Control Unit (ECU) & CAN Bus Topologies: Modeling message routing, bus arbitration priorities, and gateway configurations to detect deadlocks or dropped safety messages.  
* IoT & Smart-Grid Access Control Policies: Checking role-based and attribute-based permissions across heterogeneous sensors, actuators, and edge gateways to prevent unauthorized actuation.  
* Reconfigurable Robotics & Modular Hardware Architectures: Verifying structural invariants when modular robots or spacecraft subsystems dynamically attach, detach, or fail over.  
* Railway Interlocking & Switchyard Configurations: Modeling track layouts, signal states, and route-locking rules to ensure two trains can never be routed onto conflicting track segments.  
* Medical Device Mode-Logic & UI State Machines: Exploring all reachable configuration states of infusion pumps or pacemakers to catch hazardous mode confusion.  
* Distributed Sensor Network & Mesh Routing Protocols: Finding small-scope topology edge cases where dynamic link failures partition critical telemetry paths.

## Module 3: State-machine modeling and model checking

**Specification language:** TLA+ · **Model checker:** TLC

**Learning goal:** Specify a state machine, check safety and progress separately, and explain the effect of model bounds and fairness assumptions.

Use the existing microwave example first: compare a run that omits the intended safety check with one that checks it and exposes a violation. Introduce `Init`, `Next`, and `Spec` through concrete actions, then investigate progress and fairness. Follow with the ticket vending machine and an example with explicit concurrency.

### Candidate example: cyclic counter

**Before publication:** Keep the counter only if it provides a compact fairness exercise. Without weak fairness, indefinite stuttering can prevent the counter from reaching five. Configure TLC to check the state invariant and temporal property explicitly, and demonstrate the liveness result with and without the fairness assumption. Use starvation freedom or eventual response as liveness examples; treat reachability of a deadlocked state separately.

```tla
---- MODULE Counter ----
EXTENDS Naturals
VARIABLE x

Init == x = 0
Next == (x < 5 /\ x' = x + 1) \/ (x = 5 /\ x' = 0)
Spec == Init /\ [][Next]_x /\ WF_x(Next)

Safety   == x \in 0..5
Liveness == []<>(x = 5)
====
```

**What the evidence means:** A completed exhaustive TLC check applies to the configured finite model and the properties selected for checking. A counterexample shows a behavior the model permits. Neither result by itself establishes whether the implementation or environment behaves like the model.

### Related Computer and Operating Systems Topics

* Lock-Free Synchronization & Concurrency Primitives: Exhaustively checking compare-and-swap (CAS) loops, read-copy-update (RCU) grace periods, and futex wait queues for ABA problems, lost wakeups, and starvation under arbitrary thread interleavings.  
* Hardware Cache Coherence State Machines (MESI/MOESI): Verifying that directory-based or snooping cache controllers satisfy single-writer/multiple-reader (SWMR) safety invariants and liveness under asynchronous bus messages.  
* OS Process Scheduling & Preemptive Context Switching: Modeling multi-core run queues, priority inheritance, and interrupt masking to verify deadlock freedom and bounded wait times.

### Cyber-Physical & Embedded Systems Applications

* Fault-Tolerant Avionics & Spaceflight Consensus: Verifying Byzantine fault-tolerant clock synchronization and triple-modular redundancy (TMR) voting protocols across flight computers.  
* Autonomous Vehicle Fleet & V2X Coordination: Checking intersection-management protocols and cooperative adaptive cruise control (CACC) against race conditions and dropped packets.  
* RTOS Scheduling & Inter-Process Communication (IPC): Exhaustively verifying priority-inheritance protocols, lock-free ring buffers, and interrupt handlers for race conditions and priority inversion.  
* Distributed Battery Management Systems (BMS): Modeling cell-balancing state machines and emergency contactor shutoff protocols under asynchronous sensor faults.  
* Industrial SCADA & PLC Failover Protocols: Verifying primary-backup controller handoffs in power plants or manufacturing lines to guarantee bumpless transfer without actuator glitches.  
* Wireless Sensor Network MAC & Duty-Cycling Protocols: Checking time-slotted channel hopping (TSCH) protocols for liveness and bounded message latency under packet loss.

## Module 4: Runtime verification

**Planned tools:** `icontract` for executable contracts; PyContract for event-stream monitoring. Retain TeSSLa as optional further exploration rather than a third required tool.

**Learning goal:** Specify and check properties of observed executions, and distinguish a violation from a pending obligation or an unobservable event.

Teach operation-level checks before trace-level checks. Use preconditions, postconditions, and invariants to connect contracts to testing and Hoare-style reasoning, while distinguishing a checked invocation from a proof about all invocations.

### Candidate example: account withdrawal

**Before publication:** Declare a snapshot for the pre-call balance used by `OLD.balance`. Run a valid withdrawal and failing cases for the precondition and postcondition; explain which checks run and what each failure means.

```python
from icontract import invariant, require, ensure

@invariant(lambda self: self.balance >= 0)
class Account:
    def __init__(self, balance: int = 0) -> None:
        self.balance = balance

    @require(lambda self, amount: 0 < amount <= self.balance)
    @ensure(lambda self, amount, OLD: self.balance == OLD.balance - amount)
    def withdraw(self, amount: int) -> None:
        self.balance -= amount
```

### Candidate example: file lifecycle

**Before publication:** Rewrite the monitor against the chosen PyContract version; the draft's `opened` method refers to an out-of-scope `event`. Test a valid lifecycle, a repeated open, and an unfinished obligation at trace end. Explain why a repeated open can be detected immediately but a missing close is not necessarily a violation until a declared deadline or the end of a finite trace.

```python
from pycontract import Monitor, data, initial

@data
class Open:
    file: str

@data
class Close:
    file: str

class FileLifecycle(Monitor):
    @initial
    def track(self, event):
        match event:
            case Open(f):
                return self.opened(f)

    def opened(self, f):
        match event:
            case Open(g) if g == f:
                return self.error(f"{f} opened twice without closing")
            case Close(g) if g == f:
                return self.ok()
```

**What the evidence means:** A monitor evaluates the states and events it receives. A clean trace does not cover future or unobserved behaviors, and a report is not a corrective action. Instrumentation and any enforcement or fallback mechanism must be designed and evaluated separately.

### Related Computer and Operating Systems Topics

* System Call Interposition & Kernel-User Boundary Contracts: Enforcing @require/@ensure preconditions on pointer validity, buffer bounds, and privilege flags at the syscall or device-driver interface.  
* Dynamic Memory Allocator (malloc/free) & Ownership Monitors: Tracking allocation, pointer-passing, and deallocation event streams (PyContract) at runtime to catch use-after-free, double-free, and memory-leak violations.  
* Device Driver Protocol & Interrupt Lifecycle Compliance: Monitoring the exact temporal ordering of hardware register reads/writes, DMA transfers, and interrupt acknowledgments against hardware specification state machines.

### Cyber-Physical & Embedded Systems Applications

* Simplex Architecture Safety Monitors for Autonomous Systems: Monitoring an unverified AI/ML perception or path-planning controller at runtime and switching to a verified safety controller if physical bounds are violated.  
* Sensor Plausibility & Hardware-Interface Contracts: Enforcing @require/@ensure contracts on raw LiDAR, IMU, and GPS drivers to catch out-of-range readings, NaNs, or stale timestamps before they corrupt state estimation.  
* Drone Geofencing & Flight-Envelope Watchdogs: Using temporal trace monitors (PyContract) to verify that altitude, velocity, and battery-drain sequences remain within regulatory and physical limits during flight.  
* Robotic Arm Force, Torque & Workspace Limiters: Continuously checking actuator commands and joint-angle histories against safety invariants to trigger immediate e-stops before physical collisions occur.  
* Medical Closed-Loop Devices (e.g., Artificial Pancreas): Monitoring insulin-delivery event streams to enforce maximum cumulative dosage rules over sliding time windows.  
* Hardware-in-the-Loop (HIL) & Digital Twin Testing: Instrumenting test harnesses with temporal monitors to automatically detect timing violations and protocol deviations during simulated fault injection.