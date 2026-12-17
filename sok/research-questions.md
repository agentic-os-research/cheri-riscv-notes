# Research Questions (with synthesized findings)

Guiding questions for the SoK / literature review, each paired with a **working answer**
synthesized from the current corpus. The checked-in
[`references.bib`](../references/references.bib) contains 318 BibTeX entries at commit
`87e6266` (2026-12-16). Findings are
provisional and cite stable citekeys from that file; deeper treatment lives in the linked wiki
pages. Coverage is tracked in the [related-work matrix](related-work-matrix.md).

> Legend: **F** = finding (current best synthesis) · **G** = open gap (→ [gap-analysis](gap-analysis.md)).

---

## RQ1 (Model) — What does CHERI guarantee, and how does it vary across versions/instantiations?

**F.** CHERI provides architectural **capabilities**: unforgeable, bounded, permission-carrying
pointers protected by a per-word **tag**, governed by three invariants — **provenance** (every
capability derives from a prior valid one), **monotonicity** (bounds/permissions only narrow), and
**guarded manipulation** (`woodruff2014cheri`, `watson2015cheri`). Guarantees are enforced on
*every* dereference, giving deterministic spatial safety and referential integrity. The model has
converged across ISA versions: by **ISAv9** (`watson2023isav9`) CHERI-MIPS is retired and
**CHERI-RISC-V is the sole concrete reference instantiation in that report**, with a
merged capability/integer register file and tag-clearing on non-monotonic operations.
The model's instantiations differ in encoding and integration —
Morello (Armv8-A, `grisenthwaite2023morello`), CHERI-RISC-V, and CHERIoT (RV32E,
`amar2023cheriot`) — but share the abstract model, which is **machine-checked** in Sail
(`nienhuis2020formal`, `bauereiss2022verified`). → [wiki 02](../wiki/02-CHERI-Architecture.md).

**G.** No single document formalizes the *cross-instantiation* guarantee differences; they are
distributed across TR-951, TR-987 and `sewell2021formal_arch`.

## RQ2 (RISC-V) — What is the state and maturity of CHERI-RISC-V?

**F.** CHERI-RISC-V is the **open, canonical** instantiation. It has: a **golden Sail model**
(`sail_cheri_riscv`) downstream of the official `rems_sailriscv` (with >230× simulation speedup via
**Pydrofoil**, `bolztereick2025pydrofoil`); multiple **soft cores** (Flute, Piccolo, Toooba;
lowRISC CVA6-CHERI; Microsoft `cheriot-ibex` and dual-issue `cheriot-kudu`); a full **LLVM/Clang
toolchain, CheriBSD (rel 26.07), CheriFreeRTOS, and CHERI-seL4/Microkit** (`watson_cheribsd_guide`,
`ctsrd_freertos`, `cheri_sel4`); and **differential random testing** via RVFI-DII/TestRIG
(`joannou2024testrig`) plus RTL formal verification (`duqueanton2024vericheri`,
`ploix2025comprehensive`). By draft release `v0.9.10.1-ar20261013` (Oct 2026), the RISC-V CHERI
Task Group specification organizes CHERI around **`RVY` base ISAs** (`RV32Y`/`RV64Y`, e.g.,
`RV64LYA`), `Zylg`/`Zyhybrid`, and `Smy`/`Ssy`/`Svyrg`/`Sdcheri` (`riscv_cheri_spec`), while
commercial silicon has arrived with Codasip's **X730** application core (`codasip_x730`,
`gao2026efficient`) and SCI Semiconductor's **ICENI** CHERIoT MCU (`cheriot_first_silicon2026`).
→ [wiki 03](../wiki/03-CHERI-RISC-V.md).

**G.** Formal RISC-V International ratification and a public conformance suite beyond TestRIG remain
open (→ missing-docs / G-STD).

## RQ3 (Software) — What is the real cost of adopting the pure-capability model?

**F.** Adoption cost is **surprisingly low but nonzero**. `CheriABI` (`davis2019cheriabi`) runs a
complete pure-capability POSIX userland enforcing provenance end-to-end; a KDE/Qt/X11 desktop port
changed only **~0.026%** of source lines (`watson2021desktop`), andCHeri C now has a mechanized
Coq/Cerberus semantics (`zaliva2024formal`). Linkage-based compartmentalization (`c18n`,
`gao2023library`, `gao2026efficient`) scales to **10K+ desktop compartments** and **500+
compartments in Chromium**, adapting V8's GC and JIT in <300 LOC. Residual cost concentrates in
**provenance-violating C idioms** and VM undefined-behavior assumptions (`liu2026pitfalls`), as well
as database engines with custom arena/pointer layouts (`meignanmasson2026database`). →
[wiki 04](../wiki/04-Software-Stack.md).

**G.** No systematic quantitative taxonomy of *which* idioms break and their fix cost across large
real codebases (G-PORT).

## RQ4 (Security) — What is empirically/formally demonstrated, and where do adversaries still win?

**F.** **Spatial** safety and pointer integrity are deterministic and formally supported
(`nienhuis2020formal`, `bauereiss2022verified`, `zaliva2024formal`), and **Mon CHÉRI** extends
capabilities to uninitialized memory at ~3.5% overhead (`gulmez2025moncheri`). An independent
Microsoft red-team retrospectively estimated that CHERI with CheriBSD's defaults would have
deterministically mitigated **~31%** of the vulnerabilities reported to MSRC in 2019 (204 of 655
memory-safety cases in its detailed count), and **≥ 2/3** in a scenario that adds stack/heap
initialization and Cornucopia-style temporal safety stopping 80% of use-after-free bugs
(`joly2020cheri_security`). **Temporal** safety requires **revocation** or lifetime metadata: sweeping schemes (`xia2019cherivoke`, `filardo2020cornucopia`,
`filardo2024cornucopia`) are now complemented on CHERI-RISC-V by colored capabilities (**PICASSO**
`gulmez2026picasso`; **FRESCO** `gulmez2026fresco` for stack UAR + heap UAF), poison capabilities
(**PoisonCap** `wang2026poisoncap`), and inline/reincarnated object IDs (**CHERI-D**
`wang2026cherid`, `wang2026reincarnate`), while CHERIoT provides deterministic hardware/RTOS heap
revocation (`amar2023cheriot_micro`, `amar2025cheriot_rtos`). Adversaries still succeed via
**software/runtime compartmentalization bugs** (`guzairov2026security`), **misconfigured defaults**
(`faily2025cheri_defence`), and **microarchitectural/speculative** channels — addressed on
CHERI-Toooba by speculation contracts (`fuchs2024safe_speculation`, `fuchs2025transient_thesis`),
**SCHERI** (`song2026scheri`), and **BLACKOUT** blinded capabilities (`elatali2025blackout`).
→ [wiki 06](../wiki/06-Security-Evaluation.md).

**G.** Speculative "capability forgery" on real **Morello silicon** remains unstudied publicly
(→ G-SPEC).

## RQ5 (Hardware) — What are the measured overheads and how do they scale?

**F.** The dominant costs are **capability width** (128-bit, halved by **CHERI Concentrate**
compression, `woodruff2019concentrate`, `joannou2019high`) and **tag storage**. On **Morello**,
`sun2025sweet_sour` characterizes 20 real applications and reports purecap overheads from
**negligible to ~165%** over hybrid code on SPEC CPU2017, driven mainly by
128-bit capability **memory traffic** and L1/L2 pressure. On **CHERI-RISC-V**, `rugg2023efficient`
evaluates FPGA area/power/performance across Piccolo, Flute, and superscalar RiscyOO/Toooba;
`riedel2025area` shows CHERIoT adds **+33 kGE (+57% core, ~1% SoC)** on Ibex in FreePDK45 versus
+24 kGE (+42% core, ~0.6% SoC) for a 16-region PMP; `naylor2025cheri_simt` demonstrates CHERI-SIMT
GPGPU protection at **1.6% runtime overhead**; and `gao2026efficient` evaluates `c18n` on Codasip's
commercial **X730** core. → [wiki 07](../wiki/07-Hardware-Implementations.md).

**G.** Independent ASIC area/power/frequency comparisons for application-class CHERI-RISC-V cores on
identical process nodes remain sparse (G-PERF).

## RQ6 (Comparative) — How does CHERI compare with alternative mechanisms?

**F.** CHERI is **deterministic, per-access, unforgeable, monotone** — distinguishing it from:
**memory tagging** (ARM MTE `arm_mte`, SPARC ADI `sparc_adi`), which is *probabilistic* (4-bit
tags, ~1/16 escape) and speculatively leakable (`tiktag2024`); **cryptographic pointer** schemes
(Arm PAC — speculatively forgeable, `pacman2022`; Intel C3, `lemay2021c3`); **disjoint-metadata
bounds** (MPX, SoftBound/CETS, HardBound) with higher overhead and no unforgeable provenance; and
**SFI/CFI**, which bound control flow or coarse domains rather than data-pointer safety. A 2026
side-by-side database study (`meignanmasson2026database`) directly quantifies the MTE-vs-CHERI
trade-off across six DBMSs: MTE imposes ~10% overhead with high portability, while CHERI delivers
stronger deterministic safety at 20–60% overhead. TEEs (SGX/Keystone/CCA, plus capability-enclave
extensions such as `gulmez2026prism`, `jackson2025chericrypt`, and `rousseau2026cerisier`) are a
**peer** protection domain (confidentiality/attestation), *orthogonal* to CHERI's memory-safety
model. → [wiki 13](../wiki/13-Design-Space.md) (Axes F/G in [taxonomy](taxonomy.md)).

**G.** Beyond the MTE-vs-CHERI database study (`meignanmasson2026database`), there is still **no
single peer-reviewed benchmark study** placing CHERI, MTE, PAC, C3, and MPX on the *same* general
workloads with one methodology (→ gap-analysis G-COMP).

## RQ7 (Industry) — What drives and blocks adoption?

**F.** Drivers: the UK **DSbD** programme (`dsbd_final2025`, `ukri2025dsbd_outcomes`), the **UKRI
CHERI Research Centre** (`ukri2025cheri_centre`, £21M transition backing), the **Morello**
evaluation platform (`grisenthwaite2023morello`), the **CHERI Alliance** (`cheri_alliance`,
`cheri_alliance2026assessment`), commercial silicon (Codasip **X730** `codasip_x730` and SCI
Semiconductor **ICENI** first silicon in Mar 2026 `cheriot_first_silicon2026`), and RISC-V `RVY`
standardization momentum (`riscv_cheri_spec`, `kurd2024standard`, `watson2025standardize`). A
15-team defence evaluation found real software ports feasible but surfaced **misconfiguration
attack surface** when CHERI defaults are wrong (`faily2025cheri_defence`). →
[wiki 08](../wiki/08-Industry-Ecosystem.md).

**G.** Second-source commercial silicon availability and formal `RVY` ratification remain open
(→ G-STD, G-ECON).

## RQ8 (Open problems) — What should a research agenda prioritize?

**F.** Highest-value open problems (fully developed in [gap-analysis](gap-analysis.md)):
(1) **temporal safety at scale** — production-grade revocation cost; (2) **speculative/side-channel**
security of capabilities on real silicon; (3) **comparative evaluation** methodology (CHERI vs
tagging/PAC/MPX); (4) **composition** of capabilities with orthogonal MAC/type-enforcement
(G1×G3/G4); (5) **managed languages/GC** on capabilities; (6) **standardization completeness** and a
conformance suite; (7) **formal coverage** of CHERI-RISC-V-specific properties.

---

_Each RQ maps to a wiki section and a reference set; keep this file synchronized with
[gap-analysis.md](gap-analysis.md) and the [related-work matrix](related-work-matrix.md)._
