# SoK: Hardware Capabilities and the Memory-Safety Design Space
### A CHERI-RISC-V-Centered Systematization

> **Status: working draft (Phase 9 scaffold; not submission-ready).** Prose is synthesized
> from the project corpus and wiki pages 00–15. The checked-in
> [`references.bib`](../references/references.bib) contained 318 BibTeX entries at commit
> `87e6266` (2026-12-16) and holds 316 since Phase 11 merged two duplicate pairs; inline
> `citekeys` resolve there. The comparative structure is
> drafted, but source/metadata verification, systematic coverage, and submission-specific
> figures remain open (see [outline.md](outline.md), [venues.md](venues.md), and
> [`meta/status.md`](../meta/status.md)).

---

## Abstract

Memory-safety errors remain a major problem in C/C++ systems despite decades of mitigations
(`sok_eternal_war2013`). **CHERI** (Capability Hardware Enhanced RISC
Instructions) revives a 1960s idea — the unforgeable **capability** — as an architectural,
hardware-enforced primitive for deterministic bounds and pointer-provenance checks; temporal
safety still requires revocation. This SoK systematizes the CHERI literature through the lens of its
**open instantiation, CHERI-RISC-V**, and makes two contributions beyond existing CHERI overviews.
First, we situate CHERI in the **protection-mechanism design space** — comparing it head-to-head with
memory tagging (ARM MTE, SPARC ADI), cryptographic pointers (Arm PAC, Intel C3), disjoint-metadata
bounds checking (Intel MPX, SoftBound), software fault isolation, and control-flow integrity — and
argue that CHERI's defining property is *deterministic, monotone, per-access* enforcement. Second,
we ground CHERI in the **access-control assurance lineage**, distinguishing three complementary
paradigms — capabilities, ACLs, and **mandatory policy** (lattice MAC and type enforcement) — and
showing that composing CHERI's capabilities with mandatory policy is largely unexplored.
We derive a prioritized research agenda from a **versioned, human-curated** bibliography and
describe, but do not claim to operate, a human-gated monitoring design.

## 1. Introduction

The "eternal war in memory" persists: attackers and defenders have co-evolved for decades, yet
memory-corruption bugs still dominate exploited vulnerabilities (`sok_eternal_war2013`). Most
deployed defenses are *probabilistic* (ASLR, stack canaries) or *narrow* (DEP/W^X, partial CFI),
raising the cost of exploitation without closing the underlying class. CHERI takes a different route:
it changes the **architecture** so that pointers can be unforgeable **capabilities** carrying
bounds and permissions, checked in hardware on every access (`woodruff2014cheri`, `watson2015cheri`).
In *pure-capability* code every pointer is a capability; *hybrid* code keeps integer pointers,
checked against a default data capability, and adopts capabilities selectively.

CHERI is inherently a **hardware** mechanism — it depends on tagged memory and ISA-level guarded
manipulation; there is no "software CHERI." Its trajectory now runs through **RISC-V**: as of ISA
version 9, CHERI-RISC-V is the sole concrete reference instantiation *in that ISA report*
(`watson2023isav9`), with a formal golden model and a RISC-V standardization effort
(`kurd2024standard`, `riscv_cheri_spec`). This makes
*now* the right moment to systematize: the model has stabilized, an evaluation platform exists
(Arm's Morello, `grisenthwaite2023morello`), and the surrounding design space (memory tagging,
pointer authentication) has matured in parallel.

**Contributions.** (C1) A two-axis situating of CHERI in the **design space** and the **assurance
lineage**. (C2) A crisp *deterministic-vs-probabilistic* comparative framing. (C3) A
**CHERI-RISC-V**-centric synthesis. (C4) A versioned human-curated corpus and a proposed
human-gated maintenance method.
(C5) An evidence-backed **research agenda**. These distinguish the work from first-party CHERI
overviews (`watson2019introcheri`, `watson2024cheri_scale`) and from the pre-CHERI memory-safety SoK
(`sok_eternal_war2013`).

## 2. Methodology

**Corpus.** The checked-in [`references.bib`](../references/references.bib) holds 316 BibTeX
entries (318 at commit `87e6266`, 2026-12-16, before Phase 11 merged two pairs that described the
same work; see [`meta/status.md`](../meta/status.md)) spanning primary architecture papers, formal-methods
work, software/systems evaluations, hardware measurements, historical government/standards
technical reports, and the comparative design space. The [taxonomy](taxonomy.md) (Axes A–G)
organizes the analysis; the
[related-work matrix](related-work-matrix.md) classifies a representative selection, not every
entry. The six curated reference views score their selected entries 0–3 for
CHERI-RISC-V relevance; the canonical BibTeX file itself does not encode those scores or
per-item taxonomy tuples. Together they provide a versioned corpus snapshot, not a
reproducible systematic-search log.

**Proposed maintenance method (C4).** [Phase 10's design](../automation/design.md)
specifies a candidate-to-proposal flow, with human approval before any change enters the
canonical bibliography:

```text
sources.yaml -> discover -> filter/dedup -> enrich -> review proposal
                   optional rebuildable candidate state       |
                                                   human approval
                                                         |
                                             references.bib + selected
                                             reference views / wiki
```

No discovery worker, scheduler, durable monitoring state, triage interface, or exporter is
implemented. The optional candidate state is not authoritative: the checked-in BibTeX file
is the canonical citation inventory. A repeatable search strategy, inclusion log, and
deployment evidence would be needed before presenting this design as a working pipeline.

**Scope & threats to validity.** We include peer-reviewed work, primary specifications, and
authoritative technical reports; vendor and non-peer-reviewed material also appears in the
corpus and requires claim-by-claim provenance review before submission. Known biases:
(i) **venue bias** toward systems-security conferences;
(ii) **vendor-source** optimism on performance/adoption; (iii) **document-availability** gaps —
unretrieved or unverified sources (e.g., Volume 2 of the 18th NISSC 1995 proceedings; an
unverified "vMTE" citation) are tracked in the categorized
living list in [`meta/status.md`](../meta/status.md). We do not fabricate citations; unverified DOIs
are flagged.

## 3. Background: the assurance lineage

CHERI is often introduced as a memory-safety mechanism, but it is best understood as the latest turn
in a fifty-year **access-control** story. Anderson's 1972 study framed the **reference monitor** —
a mediation mechanism that is *always invoked, tamper-proof, and verifiable* (`anderson1972planning`)
— the very properties CHERI realizes in silicon. Three **distinct, complementary paradigms** emerged
for deciding who may touch what:

- **Capabilities** (G1): authority is a possessed, unforgeable reference (Dennis–Van Horn,
  `dennis1966programming`; realized in the CAP, Plessey System 250, and later KeyKOS/EROS/seL4). The
  software form is the **object-capability** model (`miller2006robust`), and its most direct systems
  ancestor is **Capsicum** (`watson2010capsicum`) — whose lead author went on to lead CHERI.
- **ACLs / discretionary access control** (G2): owner-managed permission lists attached to objects —
  the column view of Lampson's access matrix, whose row view is the capability list
  (`lampson1971protection`). Capabilities and ACLs are thus dual representations with different
  delegation, revocation, and ambient-authority properties, not independent axes.
- **Mandatory policy** (G3/G4): system-imposed rules that users cannot override. **Lattice** labels
  express confidentiality (Bell–LaPadula, `bell1976unified`) and integrity (Biba,
  `biba1977integrity`), codified by the TCSEC "Orange Book" (`ncsc1985tcsec`); **type enforcement**
  expresses policy as a domain×type matrix (Boebert–Kain, `boebert1985integrity`; LOCK;
  DTE-for-UNIX, `badger1995dte`) and is the direct ancestor of SELinux. A recent survey of the
  *information-integrity* strand finds it advancing but still lacking standardization in
  terminology and application (`harley2021integrity`), underscoring that CHERI's hardware
  *memory-safety* integrity is an orthogonal, complementary guarantee.

**RBAC** and **ABAC** (G5/G6) are policy-*administration* models layered above these mechanisms
(`ferraiolo2001proposed`, `nist2014sp800162`), not a fourth enforcement paradigm.

Capabilities faded in the 1980s–90s for pragmatic reasons (revocation difficulty, the economics of
TLB-based virtual memory, and the rise of commodity MMUs), not because the model was unsound. CHERI's
insight is a **hybrid**: keep the MMU, but add capabilities *within* the virtual address space,
compressed to fit modern pointers. A key SoK observation (C1) is that CHERI is **orthogonal** to MAC
and type enforcement: a system could enforce memory safety with capabilities *under* a mandatory
policy — a composition almost no one has studied ([gap-analysis](gap-analysis.md) G-COMPOSE). Full
lineage: [wiki 01](../wiki/01-Capability-Foundations.md), [wiki 14](../wiki/14-Assurance-Lineage.md).

## 4. The CHERI model (RQ1)

A CHERI capability is a fat pointer twice the width of an integer address — 128 bits on 64-bit
architectures such as RV64 and Morello, 64 bits on RV32 and CHERIoT — plus an out-of-band tag
bit. It encodes an address, **bounds**, **permissions**, and object-type/seal fields
(`woodruff2014cheri`, `woodruff2019concentrate`). Three invariants define the
model: **provenance** (a valid capability derives only from another valid capability),
**monotonicity** (operations may only *narrow* rights), and **guarded manipulation** (the ISA clears
the tag on any non-conforming modification). The 1-bit **tag** is held in tagged memory and is the
root of unforgeability: overwriting a capability with ordinary data clears its tag, rendering it
non-dereferenceable.

The model has **converged**. Across ISA versions v7→v9 the abstract semantics stabilized;
`watson2023isav9` retires CHERI-MIPS, adopts a merged capability/integer register file, and makes
**CHERI-RISC-V the sole concrete reference**. Three instantiations share the model: **Morello**
(Armv8-A prototype, `grisenthwaite2023morello`), **CHERI-RISC-V**, and **CHERIoT** (RV32E embedded,
`amar2023cheriot`). Crucially, the model is not merely prose: it is **machine-checked** in Sail
(`nienhuis2020formal`), with security proofs extended to Morello's production-scale ISA
(`bauereiss2022verified`). → [wiki 02](../wiki/02-CHERI-Architecture.md).

## 5. CHERI-RISC-V: the open instantiation (RQ2)

CHERI-RISC-V is the center of gravity for open capability hardware. Its components:

- **Formal golden model.** A CHERI extension of the official RISC-V Sail model
  (`sail_cheri_riscv` atop `rems_sailriscv`), from which simulators and the RVFI-DII test interface
  are generated.
- **Cores.** Open soft cores (Flute, Piccolo, Toooba) and lowRISC's CVA6-CHERI provide FPGA-class
  implementations; CHERIoT's Ibex-based core targets microcontrollers.
- **Toolchain & OS.** A complete LLVM/Clang toolchain and the **CheriBSD** userland enforce the
  pure-capability ABI end-to-end.
- **Testing.** **TestRIG** with direct instruction injection performs differential random testing of
  CHERI-RISC-V cores against the Sail model (`joannou2024testrig`).

Maturity is **advanced-prototype → early commercial silicon**. By October 2026 (`v0.9.10.1-ar20261013`),
the RISC-V CHERI Task Group specification organizes CHERI around **`RVY` base ISAs** (`RV32Y`/`RV64Y`,
e.g., `RV64LYA`), `Zylg`/`Zyhybrid`, and `Smy`/`Ssy`/`Svyrg`/`Sdcheri` (`riscv_cheri_spec`,
`kurd2024standard`), while formal ratification remains in progress. → [wiki 03](../wiki/03-CHERI-RISC-V.md).

## 6. Software & compartmentalization (RQ3)

The pivotal software result is **CheriABI** (`davis2019cheriabi`): a complete pure-capability POSIX
process environment in which *every* pointer — including inside the C runtime and system-call
interface — is a bounded, provenance-checked capability. Adoption cost is low in aggregate: porting a
full **KDE/Qt/X11 desktop** to CheriABI changed roughly **0.026%** of source lines
(`watson2021desktop`). Beyond safety, capabilities make **compartmentalization** cheap: linkage-based
compartmentalization (`c18n`, `gao2023library`, `gao2026efficient`) turns each dynamic library into
an isolated compartment via sealed capabilities, scaling to **10K+ desktop compartments** (500+ in
Chromium) and adapting the V8 JavaScript engine (GC and JIT) in fewer than 300 LOC; fast
protection-domain crossing avoids kernel mediation (`watson2016fast`). Related systems use CHERI
capabilities to deprivilege GPU drivers (`metzger2025deprivileging`), isolate `fork` in a
single-address-space OS (`kressel2025ufork`), and slice MMIO safely (`doku2025capio`). Residual
friction concentrates in **provenance-violating idioms** and C undefined-behavior assumptions in
language VMs (`liu2026pitfalls`). A systematic **idiom taxonomy** remains open
([gap-analysis](gap-analysis.md) G-PORT). → [wiki 04](../wiki/04-Software-Stack.md).

## 7. Formal foundations (RQ4/RQ8)

CHERI is among the most heavily **formally engineered** architectures in existence. The ISA is
specified in **Sail** and given rigorous semantics (`nienhuis2020formal`, accelerated >230× for
simulation by **Pydrofoil** `bolztereick2025pydrofoil`); whole-ISA formal architecture spans
Armv8-A, RISC-V and Morello simultaneously (`sewell2021formal_arch`); **machine-checked security
proofs** cover Morello's production-scale ISA (`bauereiss2022verified`); and **CHERI C** now has a
mechanized Cerberus and Coq semantics (`zaliva2024formal`, `loow2025compositional`).
Capability-machine *reasoning principles* — logical relations, well-bracketed control flow,
local/linear capabilities, and enclave attestation — are established by StkTokens, Cerise, and
Cerisier (`skorstengaard2019stktokens`, `georges2021cerise`, `georges2024cerise_jacm`,
`rousseau2026cerisier`), while RTL formal verification has reached CHERI-RISC-V cores
(`duqueanton2024vericheri`, `ploix2025comprehensive`, `rosemeyer2025formal`). What remains open is
mechanized verification of the emerging `RVY` standard and end-to-end verified OS stacks
([gap-analysis](gap-analysis.md) G-FORMAL). → [wiki 05](../wiki/05-Formal-Methods.md).

## 8. Security evaluation (RQ4)

**Spatial** safety and referential integrity are deterministic consequences of the model, and
conditional capabilities (**Mon CHÉRI**, `gulmez2025moncheri`) extend protection to uninitialized
memory (~3.5% overhead). An independent Microsoft red-team analysis retrospectively estimated
that CHERI with CheriBSD's defaults would have **deterministically mitigated ~31%** of the
vulnerabilities reported to MSRC in 2019 (204 of 655 memory-safety cases in its detailed count),
over 43% with automatic stack/heap initialization, and **≥ 2/3** in a scenario where
Cornucopia-style temporal safety also stopped 80% of use-after-free bugs (`joly2020cheri_security`).
**Temporal** safety, however, is *not* automatic: dangling capabilities remain dereferenceable until
**revoked** or invalidated. CHERIvoke characterized revocation cost (`xia2019cherivoke`);
**Cornucopia** and **Cornucopia Reloaded** implement heap quarantine and load-barrier sweeping
(`filardo2020cornucopia`, `filardo2024cornucopia`); and recent hardware-assisted CHERI-Toooba
designs introduce colored capabilities (**PICASSO** `gulmez2026picasso`; **FRESCO**
`gulmez2026fresco` covering both stack UAR and heap UAF), poison capabilities (**PoisonCap**
`wang2026poisoncap`), and inline/reincarnated object IDs (**CHERI-D** `wang2026cherid`,
`wang2026reincarnate`). Adversaries still succeed via **software/runtime compartmentalization
flaws** (`guzairov2026security`), **unrevoked** temporal bugs, and **microarchitectural/speculative**
channels — the last addressed by speculation contracts (`fuchs2024safe_speculation`,
`fuchs2025transient_thesis`), **SCHERI** (`song2026scheri`), and **BLACKOUT** blinded capabilities
(`elatali2025blackout`). → [wiki 06](../wiki/06-Security-Evaluation.md).

## 9. The protection design space (RQ6) — comparative centerpiece

CHERI is one point in a crowded design space. The SoK's organizing claim (C2) is a
**deterministic-vs-probabilistic** dichotomy:

- **Memory tagging** — ARM **MTE** (`arm_mte`) and SPARC **ADI** (`sparc_adi`, which *shipped first*,
  in 2015) color memory with small (4-bit) tags. Enforcement is **probabilistic** (~1/16 chance an
  out-of-bounds access collides with the right tag) and, at hyperscale, this residual escape rate and
  the operational cost of tag management limit plain MTE's assurance. Tags are also **speculatively
  leakable** (`tiktag2024`). "vMTE" (MTE in virtualized/guest-VM contexts) is *informal shorthand*,
  **not** a canonical Arm feature name (→ missing-docs).
- **Cryptographic pointers** — Arm **PAC** signs pointers but carries no explicit bounds and is
  **speculatively forgeable** (`pacman2022`); Intel **C3** encodes bounds/permissions into a
  *ciphertext* pointer, avoiding out-of-band tag RAM (`lemay2021c3`).
- **Disjoint-metadata bounds** — MPX, HardBound, SoftBound/CETS keep shadow metadata; higher overhead
  and no unforgeable provenance (`oleksenko2018intel`).
- **SFI / language sandboxing** and **CFI/shadow stacks** bound *coarse domains* or *control flow*,
  not fine-grained data-pointer safety — complementary to, not substitutes for, CHERI.
- **TEEs / confidential computing** (SGX, Keystone, Arm CCA) are a **peer** protection domain —
  confidentiality and attestation — *orthogonal* to CHERI's memory-safety model. Placing TEEs
  "inside" CHERI (or vice-versa) is a category error; they compose as peers.

The comparison is about *which property each mechanism checks*, not one universal ranking:

| Mechanism | Enforced boundary | What the current evidence cannot establish |
| --- | --- | --- |
| CHERI (`watson2023isav9`, `filardo2024cornucopia`) | Tagged, bounded capability dereferences | Temporal safety without revocation; immunity to speculative channels (`fuchs2024safe_speculation`). |
| MTE / ADI (`arm_mte`, `sparc_adi`) | Allocation-granule tag match | An unambiguous per-pointer bounds guarantee; tag collisions can pass a check. |
| PAC / C3 (`pacman2022`, `lemay2021c3`) | Pointer authentication / cryptographic pointer representation | A single shared property: PAC and C3 have different bounds and attacker models. |
| MPX / SoftBound (`oleksenko2018intel`, `nagarakatte2009softbound`) | Bounds through separate metadata/checks | CHERI-style unforgeable pointer provenance or equal overhead on common workloads. |
| SFI / CFI (`rlbox2020`, `abadi2005cfi`) | Sandbox domains / control-flow targets | Per-data-pointer spatial safety from those restrictions alone. |
| TEEs (`keystone2020`) | Enclave confidentiality and isolation | CHERI-like pointer safety from enclave boundaries alone; the goals are complementary. |

Among the mechanisms compared here, CHERI's distinctive bundle is **architectural,
unforgeable, monotone, per-access** capabilities with **provenance**. The trade is width
and tag storage (§10). A 2026 side-by-side empirical evaluation across six production database
systems (`meignanmasson2026database`) provides the first direct MTE-vs-CHERI workload comparison
(MTE ~10% overhead with high portability vs. CHERI 20–60% overhead with deterministic safety),
while a broader cross-mechanism benchmark study spanning CHERI, MTE, PAC, C3, and MPX remains an
open gap ([gap-analysis](gap-analysis.md) G-COMP); the Axis-F matrix
([related-work-matrix](related-work-matrix.md)) is a scaffold for that study. →
[wiki 13](../wiki/13-Design-Space.md).

## 10. Hardware & performance (RQ5)

Two costs dominate. **Capability width** (twice the address width: 128-bit on RV64 and Morello,
64-bit on RV32) is tamed by **CHERI Concentrate** compression,
which packs bounds relative to the address using a floating-point-like encoding
(`woodruff2019concentrate`, `joannou2019high`). **Tag storage** requires a tagged-memory path (a tag
cache/table). On **Morello**, `sun2025sweet_sour` characterizes 20 real applications across three
ABIs: on SPEC CPU2017, purecap code costs from **negligible to ~165%** more than hybrid code,
driven mainly by 128-bit capability **memory traffic** and L1/L2 pressure, and the authors project
that modest microarchitectural improvements could cut these costs significantly. On **CHERI-RISC-V**, `rugg2023efficient` characterizes FPGA area/power/performance across
Piccolo, Flute, and superscalar RiscyOO/Toooba; `riedel2025area` reports +33 kGE (+57% core, ~1%
SoC) for `cheriot-ibex` in FreePDK45; `naylor2025cheri_simt` and `cheng2025adaptive` extend CHERI
to SIMT GPGPUs (1.6% runtime overhead) and heterogeneous accelerators; and `gao2026efficient`
evaluates Codasip's commercial **X730** core. Independent ASIC comparisons across application-class
CHERI-RISC-V cores remain sparse ([gap-analysis](gap-analysis.md) G-PERF).
→ [wiki 07](../wiki/07-Hardware-Implementations.md).

## 11. From lab to fab (RQ7)

CHERI's industrialization is unusually concrete for an academic architecture. The UK **DSbD**
programme (`dsbd_final2025`, `ukri2025dsbd_outcomes`) and the **UKRI CHERI Research Centre**
(`ukri2025cheri_centre`) funded the **Morello** board and commercial transition, the **CHERI
Alliance** coordinates ecosystem work (`cheri_alliance`, `cheri_alliance2026assessment`), and
vendors — Codasip's **X730** (`codasip_x730`) and SCI Semiconductor's **ICENI** (first silicon
returned Mar 2026, `cheriot_first_silicon2026`) — have brought CHERI-RISC-V and CHERIoT to silicon.
A 15-team **defence evaluation** ported real software to Morello and found the model workable but
surfaced a new failure mode: **misconfiguration attack surface** when CHERI defaults are wrong
(`faily2025cheri_defence`). The gating barriers are ecosystem economics, second-source silicon,
toolchain completeness, and a ratified, interoperable extension standard (`riscv_cheri_spec`,
`kurd2024standard`, `watson2025standardize`). → [wiki 08](../wiki/08-Industry-Ecosystem.md).

## 12. Embedded: CHERIoT (RQ2/RQ7)

At the microcontroller end, **CHERIoT** re-derives CHERI for RV32E with a compressed 64-bit
encoding (ISA v1.0 released Nov 2025, `cheriotisa`), single-issue (`cheriot_ibex`) and dual-issue
(`cheriot_kudu`) cores, static Rego firmware auditing (`cheriot_audit`), and a clean-slate
heap-revocation RTOS (`amar2023cheriot`, `amar2023cheriot_micro`, `amar2025cheriot_rtos`,
`chisnall2025programmers_guide`, `chisnall2026cheriot_queue`), achieving complete memory safety on
low-cost devices and reaching commercial silicon in SCI Semiconductor's **ICENI**
(`cheriot_first_silicon2026`). → [wiki 09](../wiki/09-CHERIoT-Embedded.md).

## 13. Open problems & research agenda (RQ8)

From [gap-analysis.md](gap-analysis.md), prioritized: **(1)** a comparative benchmark harness
(G-COMP) scoring CHERI vs MTE/PAC/MPX on coverage×overhead×compatibility; **(2)** production-scale
**revocation** (G-TEMP); **(3)** **silicon-level speculation** security, including capability forgery
on real Morello (G-SPEC); **(4)** **composition** of capabilities with mandatory MAC/type-enforcement
(G-COMPOSE); **(5)** **standardization + conformance** (G-STD); **(6)** a **porting-idiom taxonomy**
(G-PORT) and **managed-runtime/GC** study (G-MANAGED). Each is evidence-backed and maps to an RQ.

## 14. Related work

First-party CHERI documentation is authoritative on the architecture, but the proposed
contribution here is a different synthesis:

| Prior work | Main scope | Distinction this draft must substantiate |
| --- | --- | --- |
| `watson2019introcheri` | First-party CHERI model and motivation | Independent comparison with alternative mechanisms and the access-control lineage (C1). |
| `watson2024cheri_scale` | Programme-wide CHERI progress | Explicit Axis-F/G classification and a CHERI-RISC-V-focused evidence map (C1/C3). |
| `sok_eternal_war2013` | Memory-safety attacks and defenses before mature CHERI platforms | Updated capability, tagging, and pointer-authentication evidence with comparable threat models (C2). |
| `watson2025standardize` | Memory-safety standardization position | Evidence boundaries, unresolved conformance questions, and a research agenda rather than a ratification claim (C5). |

The [related-work matrix](related-work-matrix.md) maps representative papers to RQs and
taxonomy axes; its coverage heatmap is approximate, not a count from a documented
systematic search. C4 remains a *proposed* maintenance method until the human-gated
workflow is implemented and evaluated.

## 15. Conclusion

CHERI is not a new mitigation bolted onto C; it is the **return of the capability** as an
architectural primitive, made practical by a hybrid design and delivered through the open RISC-V ISA.
Placed against the wider design space, its distinguishing virtue is **determinism**; placed against
the assurance lineage, its distinguishing opportunity is **composition** with orthogonal mandatory
controls. The remaining work is comparative, production-scale, and standards-driven; the
versioned corpus provides a baseline for tracking it, while automated maintenance is still a
design.

---

_Draft maintained alongside [outline.md](outline.md), [research-questions.md](research-questions.md),
[gap-analysis.md](gap-analysis.md), [taxonomy.md](taxonomy.md),
[related-work-matrix.md](related-work-matrix.md), and [venues.md](venues.md)._
