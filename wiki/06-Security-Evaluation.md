# 06 · Security Evaluation

> **Abstract.** How well does CHERI actually defend? This page collects empirical and
> analytical security evaluations: memory-safety coverage, temporal-safety approaches,
> compartmentalization efficacy, adversarial studies, side-channels, and comparisons with
> alternative mitigations.

**Key references:** `joly2020cheri_security`, `xia2019cherivoke`, `filardo2020cornucopia`,
`filardo2024cornucopia`, `watson2015cheri`, `nienhuis2020formal` — see
[papers.md](../references/papers.md).

How well does CHERI actually defend? This page separates **architectural guarantees** (proved,
enforced by hardware) from **software-dependent** protections (contingent on how capabilities are
used). The headline empirical result is a retrospective estimate by Microsoft's MSRC: with
CheriBSD's default configuration, CHERI would have **deterministically mitigated about 31%** of
the vulnerabilities reported to MSRC in 2019, **over 43%** with automatic stack and heap
initialisation, and **at least 67%** in a scenario where a Cornucopia-style temporal-safety
mechanism also stopped 80% of use-after-free bugs (`joly2020cheri_security`). These are the report's summary
figures, stated against all vulnerabilities reported to MSRC that year; its detailed count gives
the 31% as 204 of 655 cases classified as memory-safety issues.

## 1. Threat model & guarantees

Architecturally, CHERI guarantees **provenance validity** and **capability monotonicity**
(proved: `nienhuis2020formal`): software cannot forge or amplify authority. What this *buys* —
spatial safety, temporal safety, compartment isolation — depends on the compiler and runtime
correctly *assigning* bounds and *revoking* stale capabilities. CHERI is thus best understood as
a hardware *foundation* on which memory-safety and compartmentalisation policies are built.

## 2. Spatial memory safety

Because every pointer carries hardware-enforced bounds and permissions, out-of-bounds reads/writes
and pointer-injection are caught deterministically at the point of use, including at **sub-object**
granularity (`chisnall2015pdp11`). This is the most mature and complete of CHERI's protections.

## 3. Temporal memory safety & uninitialised memory

Use-after-free is harder because bounds alone do not detect reuse. CHERI addresses it with
**revocation** and capability metadata extensions:
- **Sweeping revocation (Cornucopia lineage).** **CHERIvoke** characterised the cost of sweeping
  memory to invalidate dangling capabilities (`xia2019cherivoke`); **Cornucopia** built a practical
  heap quarantine + capability sweep using shadow bits (`filardo2020cornucopia`); and **Cornucopia
  Reloaded** added load-side barriers for stronger semantics at lower overhead on Morello
  (`filardo2024cornucopia`, `gutstein2022memory`).
- **Hardware-assisted temporal extensions (2025–2026).** Recent CHERI-RISC-V designs on
  CHERI-Toooba/CheriBSD avoid heavy memory sweeps or quarantine overheads: **PICASSO** introduces
  colored capabilities and a hardware provenance-validity table for bulk UAF retraction at ~5%
  SPEC overhead (`gulmez2026picasso`); **FRESCO** extends capability coloring with a Rocq-verified
  escape analysis and color segmentation to cover both **stack use-after-return** and heap UAF
  (`gulmez2026fresco`); **PoisonCap** introduces a poison capability format for strict UAF,
  initialisation safety, and hierarchical allocators (`wang2026poisoncap`); and **CHERI-D** /
  **CHERI-D Reincarnate** use inline object IDs and ID reincarnation with multicore coherent
  caching (`wang2026cherid`, `wang2026reincarnate`).
- **Uninitialised memory.** **Mon CHÉRI** adds *conditional capabilities* (enforcing
  write-before-read policies) to CHERI-RISC-V at ~3.5% overhead (`gulmez2025moncheri`).

## 4. Compartmentalisation efficacy

CHERI enables fine-grained privilege separation *within* an address space, shrinking the blast
radius of a compromised component (`watson2015cheri`, `gao2026efficient`). The security benefit
scales with compartment granularity, traded against domain-transition cost
(→ [04 §4](04-Software-Stack.md)). However, OS/runtime compartmentalisation wrappers must be
engineered carefully: `guzairov2026security` demonstrates four practical compartmentalisation
bypasses on CheriBSD and Morello Linux arising from runtime/OS implementation bugs and proposes
mitigations.

## 5. Adversarial / red-team studies

Independent scrutiny includes the **Microsoft MSRC** ISA security analysis
(`joly2020cheri_security`), the **DSbD**-funded Morello evaluation ecosystem including defence
porting assessments (`faily2025cheri_defence`, → [08](08-Industry-Ecosystem.md)), and practitioner
analyses (`xcellerator2026phrack`). CHERI's formal proofs (`nienhuis2020formal`,
`bauereiss2022verified`) provide assurance that complements empirical red-teaming.

## 6. Side-channels & microarchitecture

CHERI is an *architectural* integrity mechanism and does **not** by itself prevent
microarchitectural side channels (e.g. Spectre-class speculative leaks). `fuchs2024safe_speculation`
and `fuchs2025transient_thesis` demonstrate speculative capability attacks on CHERI-Toooba and
define architectural speculation contracts; **SCHERI** (`song2026scheri`) develops a formal
framework and processor design proving end-to-end secure speculation under the constant-time
policy; and **BLACKOUT** (`elatali2025blackout`) adds *blinded capabilities* on CHERI-Toooba to
fault on non-data-oblivious operations (1.5% overhead). For physical memory attacks, **CHERI-Crypt**
adds transparent memory encryption of sealed capabilities on CHERI-RISC-V (`jackson2025chericrypt`).

## 7. Comparative analysis

| Mechanism | Spatial | Temporal | Granularity | Notes |
| --- | --- | --- | --- | --- |
| **CHERI** | ✔ (HW bounds) | ✔ w/ revocation | per-pointer / sub-object | ISA-level, provenance-checked |
| Arm MTE | partial (probabilistic) | partial | 16-byte tag | lock-and-key colouring |
| Arm PAC/BTI | ✗ | ✗ | pointer signing / CFI | integrity of specific pointers |
| Intel MPX | ✔ (bounds regs) | ✗ | per-pointer | high overhead, deprecated (`oleksenko2018intel`) |
| SoftBound/CETS | ✔ / ✔ | disjoint metadata | compiler-based (`nagarakatte2009softbound`, `nagarakatte2010cets`) |

CHERI's distinction is *architectural, unforgeable, monotone* capabilities checked on every
access, versus probabilistic (MTE) or narrowly-scoped (PAC) or high-overhead disjoint-metadata
(MPX/SoftBound) alternatives. See [01 §4](01-Capability-Foundations.md) for the antecedents. The
full design-space matrix — memory tagging (MTE/vMTE, SPARC ADI), Intel C3 cryptographic
capabilities, TEEs (a peer, not a part), CFI/shadow stacks, and the speculative-execution frontier
— is developed in [13 · Design Space & Related Mechanisms](13-Design-Space.md).

## See also
[Software Stack](04-Software-Stack.md) · [Formal Methods](05-Formal-Methods.md) ·
[Gap Analysis](../sok/gap-analysis.md)
