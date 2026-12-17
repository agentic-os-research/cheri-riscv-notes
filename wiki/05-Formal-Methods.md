# 05 · Formal Methods

> **Abstract.** CHERI has an unusually strong formal-methods story: executable ISA
> specifications in **Sail**, machine-checked proofs of architectural security properties,
> and formal reasoning about capability monotonicity and reachable-capability monotonicity.

**Key references:** `armstrong2019isa`, `nienhuis2020formal`, `bauereiss2022verified`,
`skorstengaard2018reasoning`, `skorstengaard2019stktokens`, `georges2021cerise`,
`vanstrydonck2019linear` — see [papers.md](../references/papers.md).

CHERI has an unusually strong formal-methods story: the architecture is co-designed with an
**executable specification** and **machine-checked security proofs**, and the same specification
drives hardware testing. This tight loop between specification, proof, and implementation is one
of CHERI's most distinctive methodological contributions.

## 1. Sail ISA specification

**Sail** is a domain-specific language for ISA semantics; a single Sail model generates C/OCaml
emulators, documentation pseudocode, and theorem-prover definitions (`armstrong2019isa`). The
CHERI-RISC-V model ([`sail-cheri-riscv`](../references/repos-tools.md)) layers CHERI onto the
RISC-V International base model and serves as the **golden reference** for TestRIG differential
testing (→ [03 §6](03-CHERI-RISC-V.md)).

## 2. Proven architectural properties

The landmark result is **machine-checked reachable-capability monotonicity**: no execution can
increase the total authority reachable from the current register/memory state
(`nienhuis2020formal`). These proofs were integrated *into the design process* — properties were
re-checked as the ISA evolved, catching subtle definitional errors before silicon. Foundational
capability-machine theory (local capabilities, well-bracketed control flow) was developed in
parallel by Skorstengaard, Devriese, and Birkedal (`skorstengaard2018reasoning`,
`skorstengaard2019stktokens`).

## 3. Morello formal verification

For Arm **Morello**, the full production ISA was auto-translated from Arm's official ASL
specification into Sail, and **reachable-capability monotonicity was mechanically proved in
Isabelle/HOL for the entire architecture** (`bauereiss2022verified`) — among the largest
security proofs about a commercial ISA to date.

## 4. Verified software, C semantics & RTL verification

A rich line of programming-languages and hardware-verification research connects CHERI's ISA
guarantees to source languages and concrete RTL:
- **Mechanised CHERI C semantics.** Building on the Cerberus C semantics (`memarian2023cerberus`),
  `zaliva2024formal` defines the first formal mechanised semantics of CHERI C (in prose,
  executable Cerberus, and Coq), covering capabilities, provenance, and undefined behaviour;
  compositional symbolic execution for CHERI C is mechanised in Rocq by `loow2025compositional`.
- **Capability-machine program logics.** **Cerise** builds an Iris/Coq program logic and logical
  relation for proving safety against untrusted code (`georges2024cerise_jacm`); the same
  methodology underlies *uninitialized capabilities*, which make local-capability revocation
  efficient with a provably secure calling convention (`georges2021cerise`). **Cerisier** extends
  Cerise with modular reasoning for local enclave attestation (`rousseau2026cerisier`),
  **StkTokens** enforces well-bracketed control flow with linear capabilities
  (`skorstengaard2019stktokens`), and **linear capabilities** enable *fully abstract compilation*
  (`vanstrydonck2019linear`).
- **RTL formal verification.** **VeriCHERI** proves unbounded confidentiality and integrity
  properties directly on CHERI-RISC-V processor RTL (`duqueanton2024vericheri`), while
  `ploix2025comprehensive` and `rosemeyer2025formal` formally verify RTL observational correctness
  and capability safety of the `cheriot-ibex` processor against its Sail specification.

## 5. Methodological significance

CHERI demonstrates **ISA-level formal specification as a first-class co-design artifact**: the
spec is simultaneously the documentation, the emulator, the test oracle (via TestRIG), and the
object of security proofs. This "rigorous engineering" methodology (`nienhuis2020formal`) is
arguably as important a contribution as the capability mechanism itself, and is a central theme
of the [SoK outline](../sok/outline.md).

## See also
[CHERI Architecture](02-CHERI-Architecture.md) · [Security Evaluation](06-Security-Evaluation.md)
