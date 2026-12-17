# 11 · Arm Morello & CHERI-Armv8-A (background / comparison)

> **Abstract.** **Morello** is Arm's CHERI-enabled Armv8-A prototype: the largest, most
> performant CHERI implementation to date and the field's main high-performance evaluation
> platform. This page treats CHERI-Armv8-A as *background and comparison* for the RISC-V work —
> the architecture (Arm DDI0606), its formal verification, software enablement, measured
> performance, speculative-security findings, and a side-by-side with **CHERI-RISC-V**, including
> the design decisions that flowed *from* Morello *into* the RISC-V ISA.

**Key references:** `arm2022morello_spec`, `watson2020dsbd_ip`, `grisenthwaite2023morello`,
`bauereiss2022verified`, `watson2023morello_perf`, `sun2025sweet_sour`, `watson2023morello_secgoals`,
`fuchs2024safe_speculation`, `ukri2025dsbd_outcomes` — see
[specs-standards.md](../references/specs-standards.md), [papers.md](../references/papers.md).

CHERI is an *architecture-neutral* protection model with two mature ISA embeddings: **CHERI-RISC-V**
(this KB's primary focus, → [03](03-CHERI-RISC-V.md)) and **CHERI-Armv8-A**, realised in silicon as
**Morello**. Morello matters here for three reasons: it is the only application-class CHERI CPU
fabricated at a modern process node and clock; its ISA was **formally verified** at production
scale; and its design co-evolved with CHERI-RISC-V, so the two ISAs are best understood together.

## 1. The Morello programme

Morello is a **Neoverse-N1-derived**, quad-core, superscalar out-of-order SoC on a development
board, designed by **Arm** under the UK's **Digital Security by Design (DSbD)** programme and
shipped in the hundreds from January 2022 for evaluation (`arm2022newsroom_milestone`,
`cambridge_morello_page`). It extends a high-performance Armv8.2-A core with CHERI capabilities
throughout the register file, pipeline, MMU, and memory system — a deliberate demonstration that
capabilities can be added to a real application-class microarchitecture rather than a research soft
core (`grisenthwaite2023morello`). The programme traces to Robert Watson's CHERI work at Cambridge
and Richard Grisenthwaite's DSbD advocacy at Arm (`grisenthwaite2019dsbd_talk`).

## 2. CHERI-Armv8-A: the architecture

The normative specification is the **Arm Architecture Reference Manual Supplement: Morello for
A-profile Architecture**, Arm **DDI0606** (`arm2022morello_spec`). Its capability model is the same
essential IP as CHERI-RISC-V — 128-bit compressed capabilities, a 1-bit validity **tag** per
capability-sized word, guarded manipulation, monotonic bounds/permission reduction — codified as
**DSbD Capability Essential IP** (`watson2020dsbd_ip`, UCAM-CL-TR-953). CHERI ISAv8 (the Cambridge
architecture reference of the same era) was explicitly *synchronised* with Morello so that the Arm
and abstract-CHERI definitions agree (→ [02](02-CHERI-Architecture.md)). Programmers see two
capability special registers — **PCC** (program-counter capability) and **DDC** (default data
capability) — bounding instruction fetch and legacy integer-pointer accesses respectively.

## 3. Formal verification

Morello is the most rigorously specified commercial ISA extension ever shipped. Its full
instruction semantics exist as a machine-readable **Sail** model, and Cambridge/Arm proved
**capability monotonicity and fundamental reachable-capability-monotonicity** properties hold of
the *actual* architecture definition — not a simplified abstraction — in `bauereiss2022verified`
(ESOP 2022). Sewell's **"Engineering with Full-scale Formal Architecture"** situates this alongside
the Armv8-A and RISC-V models as one continuous formal-architecture effort (`sewell2021formal_arch`,
→ [05 §3](05-Formal-Methods.md)). This is a key comparison asset: the RISC-V and Arm CHERI variants
share verification infrastructure.

## 4. Software enablement

Morello runs a full CHERI software stack (→ [04](04-Software-Stack.md)):

- **CheriBSD** — the reference OS, with pure-capability and hybrid ABIs, capability revocation, and
  library compartmentalisation (`watson_cheribsd_guide`).
- **CHERI Clang/LLVM/LLD** — CHERI-RISC-V builds use the CTSRD-CHERI repository (`ctsrd_llvm`),
  while Morello builds use a separate fork maintained by the Morello project (see the
  [tools index](../references/repos-tools.md#arm-morello--cheri-armv8-a)); the CHERI C/C++
  programming guide covers both (`watson2020chericcpp`).
- **Morello Linux** — a purecap Linux effort with the **PCuABI** pure-capability user ABI and a
  Debian-derived userland (`morello_linux_site`).
- **Android on Morello** — a headless, purecap port of Android 11 running on Arm's fixed virtual
  platform (FVP), demonstrating a large real-world codebase under CHERI (`arm2022morello_sw`).

## 5. Performance characterisation

Morello is where CHERI's real hardware costs are measured. Cambridge's early microarchitecture
study reports SPEC-class results and isolates capability overheads (`watson2023morello_perf`,
UCAM-CL-TR-986). An independent 2025 characterisation, **"Sweet or Sour CHERI"**, attributes most
purecap overhead to the extra **memory traffic** of 128-bit capabilities (negligible to ~165% over
hybrid code on SPEC CPU2017, depending on pointer intensity) rather than core logic
(`sun2025sweet_sour`, IISWC 2025). Wider pointers can create similar memory pressure on any
128-bit-capability ISA, RISC-V included, but the magnitude and dominant causes depend on the
workload and implementation. Caveat: Morello is a *prototype*, not a product, and its
measurements should not be used to predict the cost of later implementations
(`watson2023morello_perf`).

## 6. Speculative-execution security

CHERI is an *architectural* integrity mechanism and does not by itself close microarchitectural
side channels (→ [06 §6](06-Security-Evaluation.md)). The active frontier is whether speculation can
**forge** a capability transiently. Cambridge's **Architectural Contracts for Safe Speculation**
(`fuchs2023arch_contracts`) and **Safe Speculation for CHERI** (`fuchs2024safe_speculation`) define
a **Capability Speculation Contract (CSC)** and demonstrate a **Meltdown-CF** ("capability forgery")
transient attack — notably on the **CHERI-Toooba RISC-V** FPGA core, *not* on Morello silicon — with
the CSC mitigation now feeding the CHERI-RISC-V drafts (`fuchs2025transient_thesis`). Morello's own
**architectural security goals and known limitations** are documented candidly in
`watson2023morello_secgoals` (UCAM-CL-TR-982).

## 7. Morello vs CHERI-RISC-V

| Axis | **Morello (CHERI-Armv8-A)** | **CHERI-RISC-V** (→ [03](03-CHERI-RISC-V.md)) |
| --- | --- | --- |
| Base ISA | Armv8.2-A (Neoverse-N1 class) | RV32/RV64 (Sail-defined) |
| Realisation | Fabricated SoC + board (2022) | FPGA soft cores; ASIC tapeouts in progress |
| Performance class | Application-class, GHz, OoO | Embedded → application-class |
| Spec form | Arm DDI0606 (`arm2022morello_spec`) | Cambridge ISA report + RISC-V TG draft |
| Governance | Arm (proprietary ISA) | Open RISC-V CHERI Task Group / standardisation |
| Capability model | 128-bit capabilities; shared Essential IP (`watson2020dsbd_ip`) | Same model; 128-bit capabilities on RV64, 64-bit on RV32 (`woodruff2019concentrate`) |
| Formal model | Sail + proofs (`bauereiss2022verified`) | Sail + proofs (`nienhuis2020formal`) |
| Special registers | PCC, DDC | PCC, DDC |

**Design influences flowing Morello → RISC-V.** The two ISAs were co-designed, and experience with
Morello changed later CHERI-RISC-V drafts. Two documented examples: non-monotonic capability
manipulations now **clear the tag** rather than raise an exception, and **DDC/PCC no longer relocate**
legacy (integer-pointer) accesses — simplifications adopted after Morello (→ [02](02-CHERI-Architecture.md)
ISA-version notes). The relationship is a peer co-evolution, not a port in either direction.

## 8. Outcomes, adoption, and assessments

The DSbD programme's own **outcomes report** compiles evidential claims for CHERI's memory-safety
benefit at scale (`ukri2025dsbd_outcomes`); an NSA *Next Wave* article gives a US-government-facing
summary of CHERI and Morello (`watson2023nextwave`); and a 2025 NATO-venue analysis weighs the
**blockers, enablers, and security implications** of adopting CHERI/Morello in defence systems
(`faily2025cheri_defence`). Together these mark Morello's transition from research prototype to a
platform whose costs and benefits are being assessed for procurement.

## See also
[CHERI Architecture](02-CHERI-Architecture.md) · [CHERI-RISC-V](03-CHERI-RISC-V.md) ·
[Formal Methods](05-Formal-Methods.md) · [Hardware Implementations](07-Hardware-Implementations.md) ·
[Design Space & Related Mechanisms](13-Design-Space.md) · [Industry & Ecosystem](08-Industry-Ecosystem.md)
