# Gap Analysis & Research Agenda

Systematized gaps in the CHERI literature and in CHERI itself — the raw material for the SoK's
"open problems" section. Each gap has an **ID**, an **evidence** basis (what the corpus does/does
not show), and a **priority** (H/M/L) for a research agenda. Synchronize with
[research-questions.md](research-questions.md) and [`meta/status.md`](../meta/status.md).

> Two kinds of gap: **(K)nowledge** gaps = under-studied in the literature; **(A)rtifact/(D)oc**
> gaps = documents we could not retrieve or verify; see the categorized living list in
> [`meta/status.md`](../meta/status.md).

---

## Priority-H (agenda-defining)

### G-TEMP · Temporal safety at production scale _(K)_
**Evidence.** Spatial safety is deterministic, but temporal safety needs **revocation** or
lifetime metadata: CHERIvoke characterized sweep cost (`xia2019cherivoke`); Cornucopia and
Cornucopia Reloaded added heap quarantine and **load barriers** (`filardo2020cornucopia`,
`filardo2024cornucopia`); and a 2026 wave of CHERI-Toooba/CheriBSD designs introduces colored
capabilities (**PICASSO** `gulmez2026picasso`; **FRESCO** `gulmez2026fresco`, which also covers
stack use-after-return), poison capabilities (**PoisonCap** `wang2026poisoncap`), and inline or
reincarnated object IDs (**CHERI-D** `wang2026cherid`, `wang2026reincarnate`).
**Gap.** These hardware-assisted temporal schemes are evaluated on FPGA softcores and single-node
workloads; no production-scale (hyperscale/long-running silicon) evaluation of revocation
overhead, memory amplification, and tail latency exists yet, nor is temporal metadata part of the
draft `RVY` base specification. **Priority: H.**

### G-SPEC · Speculative & side-channel security of capabilities _(K)_
**Evidence.** `fuchs2024safe_speculation` and `fuchs2025transient_thesis` demonstrate speculative
capability attacks *and* architectural speculation contracts on CHERI-Toooba (RISC-V FPGA);
**SCHERI** (`song2026scheri`) proves end-to-end constant-time speculative security for a
capability processor; **BLACKOUT** (`elatali2025blackout`) enforces data-oblivious computation via
blinded capabilities; and comparators show tagging/PAC are speculatively broken (`tiktag2024`,
`pacman2022`).
**Gap.** No public study of transient-execution / "capability forgery" on **real Morello silicon**
or commercial CHERI-RISC-V silicon; no unified side-channel model for tag and capability
microarchitecture across implementations. **Priority: H.**

### G-COMP · Apples-to-apples comparative evaluation _(K)_
**Evidence.** The design space is systematized (memory tagging, crypto pointers, disjoint
metadata, SFI, CFI, TEEs — [wiki 13](../wiki/13-Design-Space.md)). A 2026 study
(`meignanmasson2026database`) provides the **first side-by-side empirical comparison of Arm MTE
(~10% overhead) vs. CHERI (20–60% overhead)** across core data structures and six production
database systems (Redis, LevelDB, SQLite, MySQL, DuckDB, LadyBugDB).
**Gap.** Beyond database workloads and the MTE-vs-CHERI pair, no single peer-reviewed study places
CHERI, MTE, PAC, C3, and MPX on the **same general-purpose benchmark suite** with one methodology
(security coverage × overhead × compatibility). This SoK's Axis-F matrix is a scaffold for such a
study. **Priority: H.**

### G-STD · Standardization & conformance _(K/D)_
**Evidence.** By October 2026 (`v0.9.10.1-ar20261013`), the RISC-V CHERI Task Group specification
has organized CHERI around `RVY` base ISAs (`RV32Y`/`RV64Y`, e.g. `RV64LYA`), `Zylg`/`Zyhybrid`,
and `Smy`/`Ssy`/`Svyrg`/`Sdcheri` (`riscv_cheri_spec`), while CHERIoT released its stable ISA v1.0
(`cheriotisa`).
**Gap.** Formal RISC-V International ratification remains in progress; this corpus does not
document a public **conformance/compliance test suite** beyond TestRIG (`joannou2024testrig`) or a
cross-vendor ABI stability guarantee between `RVY` and CHERIoT v2.0. **Priority: H.**

## Priority-M

### G-COMPOSE · Composing capabilities with orthogonal access control _(K)_
**Evidence.** The assurance lineage distinguishes three complementary paradigms — capabilities,
ACLs, and mandatory policy, both lattice MAC and **type enforcement** (`boebert1985integrity`,
`badger1995dte`) — [wiki 14](../wiki/14-Assurance-Lineage.md).
The CHERI Alliance and Cambridge have released experimental **CHERI-seL4** and **CHERI-Microkit**
prototypes (`cheri_sel4`) combining seL4 kernel capability isolation with CHERI user-space memory
safety.
**Gap.** Almost no peer-reviewed work studies **CHERI × MAC/TE/RBAC composition** (e.g.,
capabilities for memory safety *under* a mandatory policy), and CHERI-seL4 remains an unverified
prototype without a peer-reviewed joint design/verification paper. **Priority: M.**

### G-PORT · Porting-cost taxonomy _(K)_
**Evidence.** Aggregate porting cost is low for general C/C++ (`davis2019cheriabi`,
`watson2021desktop`, `gao2026efficient`), while `liu2026pitfalls` categorizes VM-specific C
undefined-behavior pitfalls in porting CRuby and `alhindi2025chericake` / usability studies note compiler
diagnostic friction.
**Gap.** No systematic quantitative taxonomy of provenance-breaking idioms, their frequency across
large heterogeneous codebases, and per-idiom remediation cost. **Priority: M.**

### G-MANAGED · Managed languages, JITs and GC on capabilities _(K)_
**Evidence.** CHERI JNI enforced capability boundaries at JNI (`chisnall2017cherijni`),
`gutstein2022memory` adapted JavaScriptCore, `gao2026efficient` adapted the V8 JavaScript engine
(GC and JIT) to `c18n` in <300 LOC, and `liu2026pitfalls` ported CRuby.
**Gap.** High-throughput copying/generational GCs, concurrent JIT code generation, and fine-grained
sub-heap capability bounds inside managed heaps still lack systematic cross-runtime evaluation.
**Priority: M.**

### G-PERF · CHERI-RISC-V-specific performance transparency _(K/D)_
**Evidence.** Beyond Morello (`sun2025sweet_sour`, negligible to ~165% purecap overhead on SPEC CPU2017) and
compression analysis
(`woodruff2019concentrate`), `rugg2023efficient` characterizes FPGA area/power/performance across
Piccolo, Flute, and RiscyOO/Toooba; `riedel2025area` reports FreePDK45 synthesis for
`cheriot-ibex` (+33 kGE / +57% core, ~1% SoC); `naylor2025cheri_simt` reports 1.6% runtime
overhead for CHERI-SIMT GPGPUs; and `gao2026efficient` benchmarks Codasip's commercial X730
CHERI-RISC-V core.
**Gap.** Independent, apples-to-apples ASIC area/power/frequency/performance characterizations of
application-class **CHERI-RISC-V** cores (CVA6-CHERI, Codasip X730, Toooba) on comparable process
nodes remain sparse. **Priority: M.**

### G-FORMAL · Verification coverage for CHERI-RISC-V specifically _(K)_
**Evidence.** Whole-ISA models and Morello proofs exist (`nienhuis2020formal`,
`bauereiss2022verified`, `sewell2021formal_arch`), CHERI C has a mechanized Coq/Cerberus semantics
(`zaliva2024formal`), Cerise/Cerisier/StkTokens prove capability-machine and attestation
properties (`georges2024cerise_jacm`, `rousseau2026cerisier`, `skorstengaard2019stktokens`), and
RTL verification has been demonstrated for CHERI-RISC-V (**VeriCHERI** `duqueanton2024vericheri`)
and `cheriot-ibex` (`ploix2025comprehensive`, `rosemeyer2025formal`).
**Gap.** Full whole-ISA mechanized proofs of the emerging **`RVY` standard** (`riscv_cheri_spec`)
and end-to-end verified OS/compartmentalization stacks (e.g., formally verified CHERI-seL4 or
verified revocation) on CHERI-RISC-V remain open. **Priority: M.**

## Priority-L / watch-list

- **G-ECON** · Ecosystem economics: adoption incentives, second-source silicon beyond ICENI/X730,
  and long-term support (`cheri_alliance2026assessment`) _(K)_.
- **G-MTE-HS** · Whether "vMTE" (MTE in virtualized/guest-VM contexts) meaningfully changes the
  hyperscale probabilistic-safety calculus — note **vMTE is not a canonical Arm feature name** _(K/D)_.

---

## Research agenda (prioritized)

1. **A comparative benchmark harness** (G-COMP) — one workload suite scoring CHERI vs MTE/PAC/MPX on
   coverage × overhead × compatibility. *Highest leverage; directly SoK-adjacent.*
2. **Production revocation study** (G-TEMP) — revocation at scale with tail-latency accounting.
3. **Silicon-level speculation security** (G-SPEC) — transient-execution analysis on Morello + a
   CHERI-RISC-V core.
4. **Composition semantics** (G-COMPOSE) — capabilities under mandatory policy (MAC/TE); a
   CHERI + seL4 / CHERI + SELinux-style study.
5. **Standardization + conformance suite** (G-STD).
6. **Porting-idiom taxonomy** (G-PORT) and **managed-runtime** study (G-MANAGED).

## Documents affecting this analysis
_See the categorized living list in [`meta/status.md`](../meta/status.md). Highest-impact absences:
Bell-LaPadula Vol II accession, CSC-STD-001-83 URL, unverified
vMTE/gVisor/Fuchsia citations, and Morello-silicon speculation._
