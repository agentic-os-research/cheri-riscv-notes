# 13 · Design Space & Related Mechanisms (comparison)

> **Abstract.** CHERI is one point in a large design space of hardware and software mechanisms
> for memory safety and isolation. This page maps that space as the SoK's **primary comparison
> matrix** — memory-tagging architectures (the leading axis), pointer-integrity and cryptographic
> pointer encodings, intra-process isolation, software fault isolation and language-based safety,
> control-flow integrity, temporal-safety allocators, information-flow and capability OSes,
> trusted execution environments (a **peer**, not a part, of CHERI), and the speculative-execution
> frontier — and states, for each, how it relates to CHERI.

**Key references:** `pump2015`, `arm_mte`, `sparc_adi`, `lemay2021c3`, `pacitup2019`,
`tiktag2024`, `sok_eternal_war2013`, `abadi2005cfi`, `fuchs2024safe_speculation` — see
[papers.md](../references/papers.md), [specs-standards.md](../references/specs-standards.md).

CHERI's contribution is best judged against the alternatives it competes with, complements, or
subsumes. Szekeres et al.'s **"SoK: Eternal War in Memory"** (`sok_eternal_war2013`) provides the
taxonomy backbone — spatial safety, temporal safety, pointer integrity, control-flow integrity —
and every mechanism below is a different way of covering some subset of those rows. CHERI is an
**architectural, unforgeable, monotone, per-pointer** capability checked in hardware on every
access; the recurring question is what each alternative trades against that.

> **Framing guardrails.** (1) CHERI is *inherently hardware-based* — it depends on tagged memory
> and ISA enforcement; there is no "software CHERI." (2) Trusted Execution Environments /
> Confidential Computing are a **peer** confidentiality technology, **orthogonal** to CHERI's
> memory-safety/authority model — never a CHERI component (§8).

## 1. Memory-tagging architectures — the primary axis

Tagged architectures attach metadata to memory or pointers and enforce it in hardware. This is the
closest and most important comparison class for CHERI, spanning fully-programmable research designs
to commercial "lock-and-key" colouring.

### 1a. Research tagged architectures

| Mechanism | Granularity / tag | Relation to CHERI |
| --- | --- | --- |
| **PUMP** (`pump2015`) | per-word, software-programmable micropolicies | CHERI is one fixed policy in PUMP's general design space |
| **Micro-Policies** (`micropolicies2015`) | formally verified tag monitors | verification frame for tag-based enforcement |
| **HDFI** (`hdfi2016`) | 1-bit per-word on RISC-V | much coarser, much cheaper; RISC-V data-flow isolation |
| **TIMBER-V** (`timberv2019`) | tagged RISC-V enclaves | same substrate, TEE goal (§8) not memory safety |
| **Dover / CoreGuard** (`dovercoreguard2017`) | PUMP-style PIPE coprocessor on RISC-V | closest industrial policy-programmable competitor |
| **lowRISC tagged memory** (`lowrisc_tagged_mem`) | per-word tags, RISC-V | Cambridge-ecosystem coarse-tag comparison |
| **Califorms** (`califorms2019`) | byte-granular in-cacheline metadata | alternative metadata-storage encoding |
| **No-FAT** (`nofat2021`) | inferred allocation sizes, no tags | ~8% spatial-safety baseline without out-of-band tags |

### 1b. Commercial lock-and-key tagging (MTE, SPARC ADI)

- **Arm MTE (Armv8.5-A)** (`arm_mte`) — 4-bit tags per 16-byte granule in out-of-band tag RAM,
  with synchronous / asynchronous / asymmetric modes; deployed on Android (Pixel 8+). Its guarantee
  is **probabilistic**: a random tag collides with probability **1/16 (~6.25%)**, so a determined
  adversary can brute-force a valid tag. Google Project Zero's *MTE As Implemented*
  (`mte_projectzero2023`) documents the practical properties, and **TikTag** (`tiktag2024`)
  speculatively leaks MTE tags (>95% in <4 s). **At hyperscale, plain MTE is limited**: a
  fixed 1/16 escape probability, per-access tag-check latency, and tag-DRAM cost make it a
  probabilistic hardening measure rather than a deterministic security boundary across a large
  adversarial fleet — one of the strongest motivations for CHERI's *deterministic* capabilities.
- **vMTE** — *not* a canonical Arm architecture feature name, but informal industry shorthand for
  MTE enabled in **virtualized / hypervisor-guest** environments (guest-VM tag enablement via the
  Armv8-A virtual-memory / VHE machinery). It extends MTE's reach into virtualized fleets but does
  not change its underlying probabilistic 4-bit model. *(No standalone Arm spec; see the
  [missing-docs list](../meta/status.md).)*
- **SPARC ADI / Silicon Secured Memory** (`sparc_adi`) — Oracle's **first shipped** commercial
  memory tagging (SPARC M7, 2015, Solaris 11.3), **predating ARM MTE by ~5 years**: a 4-bit version
  tag in virtual-address bits [63:60], page-granular, mismatch → SIGSEGV. Same probabilistic
  lock-and-key model as MTE, at coarser (page) granularity.
- **IBM System/38 / AS/400 lineage** (`houdek1981system38`, `soltis1996inside`, → [01 §2](01-Capability-Foundations.md))
  — the earliest *shipped* tagged-pointer capability hardware (1978/1980), the deterministic
  ancestor of the whole tagged-architecture line.

**CHERI vs. tagging, in one line:** MTE/ADI colour memory *probabilistically* and carry no bounds
or permissions; CHERI carries **deterministic bounds + permissions + provenance** in an unforgeable
capability. A 2026 side-by-side empirical evaluation across six production database systems (Redis,
LevelDB, SQLite, MySQL, DuckDB, LadyBugDB) quantifies this trade-off directly: MTE incurs ~10%
overhead with high portability, whereas CHERI provides stronger deterministic spatial/provenance
guarantees at 20–60% overhead and higher porting effort (`meignanmasson2026database`). See the
[SoK taxonomy table](../sok/taxonomy.md).

## 2. Pointer integrity & cryptographic pointer encodings

- **Arm PAC** ("PAC it up" / PARTS, `pacitup2019`) — signs spare pointer bits with a MAC; provides
  *integrity of specific pointers* but no bounds/permissions, and the code is brute-forceable —
  **PACMAN** (`pacman2022`) does so speculatively. Weaker threat model than CHERI.
- **Intel C3 — Cryptographic Capability Computing** (`lemay2021c3`) — encodes bounds/permissions in
  a **ciphertext pointer** using lightweight cryptography, so forgery is computationally hard
  *without* out-of-band tag RAM. This is the most direct *alternative encoding* of a capability:
  no tag-storage cost, but it cannot enforce CHERI's full permission model and is weaker against
  padding/alignment attacks. A key branch of the SoK taxonomy.

## 3. Intra-process / in-process isolation

Mechanisms that partition one address space into domains (the compartmentalisation problem CHERI
targets in hardware, → [04 §4](04-Software-Stack.md)):

- **Intel MPK/PKU** — ERIM (`erim2019`), Hodor (`hodor2019`), libmpk (`libmpk2019`); bypassed by
  signal/alias attacks in **PKU Pitfalls** (`pkupitfalls2020`). Coarse (16 keys), and mutable keys
  are the weakness CHERI removes at the ISA level.
- **Donky** (`donky2020`) — an ISA extension for in-process isolation on **RISC-V** and x86; a
  design point between coarse MPK and per-pointer CHERI, and an important CHERI-RISC-V baseline.
- **VM-hardware views** — Dune (`dune2012`), xMP (`xmp2019`), SMV (`smv2016`) use page-table / EPT
  switching for per-domain views; orthogonal mechanism, higher switch cost.
- **OS-abstraction compartments** — lwC (`lwc2016`), Wedge (`wedge2008`), OpenSSH privilege
  separation (`provos2003privsep`); the manual engineering CHERI aims to automate.

## 4. Software fault isolation & language-based safety

- **SFI / sandboxing** — Wahbe et al. (`wahbe1993`), Native Client (`nativeclient2009`), and the
  Wasm-based **RLBox** (`rlbox2020`) and Spectre-hardened **Swivel** (`swivel2021`). Software bounds
  without hardware; CHERI provides the same isolation with lower overhead and no rewriting.
- **Language-based safety** — Cyclone (`cyclone2002`), CCured (`ccured2005`), **Checked C**
  (`checkedc2018`), and Rust — with the caveat that most Rust crates carry transitive `unsafe`
  (`rust_unsafe2020`), so CHERI *complements* Rust by protecting unsafe/FFI boundaries. Fil-C
  (`filc2024`) is emerging grey literature (no peer-reviewed venue). These require source changes;
  CHERI works on existing C/C++ with recompilation.

## 5. Control-flow integrity & shadow stacks

CFI (`abadi2005cfi`) and hardware shadow stacks (Intel CET, Arm BTI/PAC) enforce *valid
control-flow targets* but **not** spatial/temporal data safety. CHERI capability integrity subsumes
CFI for pointer targets *within capability bounds*; the two are complementary defence layers.

## 6. Temporal safety: allocators vs. revocation

Use-after-free defences that compete with CHERI's revocation (**CHERIvoke/Cornucopia**,
→ [06 §3](06-Security-Evaluation.md)):

| Approach | Mechanism | vs. CHERI |
| --- | --- | --- |
| **MarkUs** (`markus2020`) | mark-and-sweep quarantine | GC-style vs. capability revocation |
| **FFmalloc** (`ffmalloc2021`) | one-time allocation (no reuse) | software-only, address-space cost |
| **MineSweeper** (`minesweeper2022`) | hybrid metadata | direct Cornucopia comparison |
| **DangSan** (`dangsan2017`) | multi-log pointer tracking | scalable detection, high memory cost |

## 7. Information-flow & software capability OSes

- **DIFC OSes** — Asbestos (`asbestos2005`), HiStar (`histar2006`), Flume (`flume2007`), DStar
  (`dstar2008`): label-based information-flow control. CHERI can enforce finer (per-pointer) policy
  than per-process labels.
- **Software capability OSes** — seL4, Barrelfish/Multikernel (`barrelfish2009`), Genode
  (`feske_genode`), Fuchsia/Zircon (`fuchsia_zircon_handles`), on the microkernel argument of
  Liedtke (`liedtke1995`). These implement capabilities in *software*; CHERI makes the same
  discipline cheap in *hardware* (→ [12 §5](12-Capabilities-in-Practice.md)).

## 8. Trusted Execution Environments — a peer, not a part

> TEEs / Confidential Computing are a **peer** of CHERI: they provide *confidentiality-oriented*
> isolation (attestation, memory encryption, VM/enclave boundaries), which is **orthogonal** to
> CHERI's memory-safety and authority model. They are **not** CHERI components and CHERI is not a
> TEE.

Representative RISC-V and cross-platform TEEs: **Sanctum** (`sanctum2016`), **Keystone**
(`keystone2020`), **Penglai** (`penglai2021`), **Komodo** (`komodo2017`), Intel **SGX**
(`sgx_hasp2013`, `sgx_explained2016`), and **Arm CCA** (`armcca2022`). Crucial distinction: a TEE
protects an enclave *from the OS/hypervisor* but cannot prevent **intra-enclave** memory corruption
— which CHERI can. The two compose (memory-safe code *inside* a confidential VM), but neither
subsumes the other.

## 9. Speculative execution vs. capabilities

Speculation can undermine every mechanism above. Foundational attacks: **Meltdown**
(`meltdown2018`), **Spectre** (`spectre2019`). Capability-specific frontier: **Safe Speculation for
CHERI** (`fuchs2024safe_speculation`) defines the **Capability Speculation Contract** and shows a
transient capability-forgery attack (Meltdown-CF) on CHERI-Toooba, now mitigated in the CHERI-RISC-V
drafts (→ [11 §6](11-Arm-Morello.md)). Capability-adjacent bypasses **PACMAN** (`pacman2022`) and
**TikTag** (`tiktag2024`) break PAC and MTE respectively via speculation, reinforcing that
*probabilistic* schemes degrade under speculation where *deterministic capabilities + a speculation
contract* hold.

## 10. Where CHERI sits — unified view

| Mechanism class | Spatial | Temporal | Ptr integrity | CFI | Deterministic? | Source-transparent? |
| --- | --- | --- | --- | --- | --- | --- |
| **CHERI** | ✔ | ✔ (revocation) | ✔ | partial | **✔** | recompile |
| Memory tagging (MTE/ADI) | partial | partial | ✗ | ✗ | ✗ (1/16) | recompile |
| Intel C3 | ✔ | partial | ✔ | ✗ | crypto-hard | recompile |
| Arm PAC | ✗ | ✗ | ✔ (pointers) | partial | ✗ (brute-force) | recompile |
| MPK / in-proc isolation | domain-level | ✗ | ✗ | ✗ | ✔ (coarse) | code changes |
| SFI / Wasm | domain-level | ✗ | ✗ | ✔ | ✔ | rewrite/retarget |
| CFI + shadow stack | ✗ | ✗ | ✗ | ✔ | ✔ | recompile |
| Language (Rust/Checked C) | ✔ | ✔ | ✔ | n/a | ✔ | rewrite/port |
| TEEs (peer, §8) | enclave | ✗ | ✗ | ✗ | ✔ | varies |

CHERI is distinctive in covering spatial + temporal + pointer integrity **deterministically** while
remaining **source-compatible** (recompile, hybrid ABI). No single alternative occupies that
corner; that is the SoK's core positioning claim (→ [taxonomy](../sok/taxonomy.md),
[related-work matrix](../sok/related-work-matrix.md)).

## See also
[Capability Foundations](01-Capability-Foundations.md) ·
[Capabilities in Practice](12-Capabilities-in-Practice.md) ·
[Security Evaluation](06-Security-Evaluation.md) · [Arm Morello](11-Arm-Morello.md) ·
[Assurance & Access-Control Lineage](14-Assurance-Lineage.md)
