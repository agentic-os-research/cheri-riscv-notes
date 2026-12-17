# 15 · Secure Hardware Architectures — and Why They Didn't Flourish

> **Abstract.** CHERI is often presented as a break with the flat-address, MMU-paged status quo. It
> is better understood as the latest entry in a **60-year lineage of security-focused hardware** —
> descriptor machines, ring-segmented systems, tagged architectures, and capability processors — most
> of which were architecturally sound yet **failed to flourish**. This page surveys that lineage
> (Burroughs, Multics, the tagged-architecture debate, IBM System/38 → AS/400, the Intel iAPX 432,
> the M-Machine, PSOS and the VAX security kernel) and, crucially, analyses **why** each did or did
> not succeed. The failure causes — performance, VLSI immaturity, ecosystem lock-in, the economics of
> assurance, and flag-day migration — form the design brief CHERI is explicitly engineered against.
> Complements the capability history in [01](01-Capability-Foundations.md), the assurance tradition in
> [14](14-Assurance-Lineage.md), and the modern mechanisms in [13](13-Design-Space.md).

**Key references:** `barton1961new`, `organick1973computer`, `feustel1973tagged`,
`saltzer1974protection`, `berstis1980security`, `houdek1981system38`, `organick1983programmer`,
`ungar1984soar`, `gehringer1985tagged`, `colwell1988performance`, `karger1990vmm`, `soltis1996inside`,
`neumann2003psos` — see [papers.md](../references/papers.md),
[theses-books.md](../references/theses-books.md).

Where [01](01-Capability-Foundations.md) traces the *capability idea* and
[14](14-Assurance-Lineage.md) the *assurance/policy* tradition, this page is about **hardware
mechanism**: the machines that built compartmented memory, hardware kernel/user separation, and
tagging into silicon — and the market and engineering forces that mostly buried them. The through-line
is a single uncomfortable fact: **being secure by construction has never been sufficient to win.**

## 1. Descriptor & stack machines: Burroughs B5000/B6700

The **Burroughs B5000** (1961, `barton1961new`) is arguably the first computer designed for safety by
construction. It had **no user-visible assembly language** (systems were written in ALGOL/ESPOL), a
hardware **stack** discipline, and **descriptors** — hardware-checked references carrying a base and a
**bound**. Later B6500/B6700 machines added **tagged words** (a hardware tag distinguishing data,
descriptors and control words), so ordinary code could not fabricate or corrupt a pointer
(`organick1973computer`). Descriptors are, in all but name, **bounds-checked capabilities**.

**Did it flourish?** Partly — and durably in a niche. The large-systems line survives today as Unisys
ClearPath MCP in banking and government. But it never displaced the IBM/DEC mainstream. **Why not:**
a closed, ALGOL-centric, premium-priced ecosystem with no binary compatibility with the dominant
platforms; the descriptor/stack discipline was seen as constraining by assembly-oriented programmers;
and the safety was a side effect that the market never explicitly paid for. **CHERI lesson:** bounds
in hardware work — but only survive if the *migration cost is near zero* for existing software.

*(The Soviet **Elbrus** line (Babayan, ITMiVT) independently pursued a Burroughs-style tagged,
descriptor-based secure architecture and thrived only inside the USSR — the same "sound but
ecosystem-bound" pattern. A verifiable primary citation is still outstanding; see
[status.md](../meta/status.md).)*

## 2. Segmentation & rings: Multics and hardware kernel/user separation

**Multics** generalised the binary kernel/user split into **eight hardware protection rings** — a
graded privilege gradient — layered over **hardware segmentation** with per-segment ACLs, on the GE
645 / Honeywell 6180 (`organick1972multics`, `saltzer1974protection`). This is the canonical
realisation of **hardware-enforced privilege separation** and least privilege in a shipping system,
and the direct source of the design principles later codified by Saltzer & Schroeder
(`saltzer1975protection`, → [01 §2](01-Capability-Foundations.md)).

**Did it flourish?** No — it was eclipsed by **UNIX**, self-described as a deliberately simplified
reaction to Multics. **Why not:** Multics was large, slow and expensive, tuned for costly mainframes
just as minicomputers democratised computing; and Karger & Schell's penetration study
(`karger1974multics`) plus their 30-year retrospective (`karger2002thirty`) showed even ring
protection could be subverted, so the *assurance* did not justify the *cost*. The ring model shrank
to the two/four privilege levels of commodity CPUs. **CHERI lesson:** coarse hardware privilege
levels are cheap enough to survive; fine-grained protection has to be *at least as cheap* to compete —
which is why CHERI targets intra-address-space granularity **without** a mode switch per boundary.

## 3. The tagged-architecture debate — and why tags lost (twice)

**Feustel's "On the Advantages of Tagged Architecture"** (1973, `feustel1973tagged`) is the classic
case *for* per-word hardware tags: type safety, protection, debugging, and self-describing data, built
on Rice R-2 and Burroughs experience. Tags recurred in Lisp machines and, notably, in Berkeley
**SOAR — Smalltalk On A RISC** (1984, `ungar1984soar`), which showed a lean RISC with **a few tag
bits** could run a dynamic object language efficiently — the RISC rebuttal to the 432's complexity
(§5).

Yet tags were then argued *down*. **Gehringer & Keedy, "Tagged Architecture: How Compelling Are its
Advantages?"** (1985, `gehringer1985tagged`) contended the benefits were frequently achievable in
software or otherwise, while the per-word memory overhead and complexity were real — published exactly
as **RISC + flat addressing + the MMU** became orthodoxy. Tags were recast as an overhead the market
would not pay, and disappeared from mainstream ISAs for two decades.

**The revival vindicates the idea.** Tagged memory returned as research — the **PUMP** programmable
metadata engine (`pump2015`), **micro-policies** (`micropolicies2015`), and **lowRISC tagged memory**
(`lowrisc_tagged_mem`) — and commercially as **SPARC ADI** and **Arm MTE**
(→ [13 §2](13-Design-Space.md)). **CHERI capability tags are the direct heir of Feustel's argument**,
now cheap because a *single* integrity bit per capability-sized word (not a general type tag) rides on
a modern memory system. **CHERI lesson:** minimise what the tag must express, and the 1985 cost
objection evaporates.

## 4. Capability hardware that succeeded: IBM System/38 → AS/400

The overlooked success story. The **IBM System/38** (1978) implemented **capability-based addressing**
over a **single-level store**, with a **hardware tag bit** on every word marking (and protecting)
capabilities so software could not forge them (`houdek1981system38`, `berstis1980security`). It became
the **AS/400** (1988), a lineage its chief architect documents (`soltis1996inside`), and the line
continues today as **IBM i**.

**Why did it flourish where others failed?** The decisive move was **abstraction**: capabilities were
hidden beneath a high-level **Machine Interface (MI/TIMI)**, so applications never saw raw pointers.
That decoupling let IBM replace the underlying CISC hardware with **PowerPC in 1995 without
recompiling a single application**. Security rode *under* a stable abstraction rather than *in* the
programmer's face. **CHERI lesson (the most important one):** capability hardware wins when the
migration path is invisible to most software — a lesson CHERI pursues via C/C++ language-level
capabilities and a hybrid ABI (→ [04](04-Software-Stack.md)) rather than a new programming model.

This complements the *research* capability machines already covered — Dennis–Van Horn
(`dennis1966programming`), Plessey System 250, the Cambridge CAP
(`wilkes1979cambridge`), Fabry's capability addressing (`fabry1974capability`), Hydra
(`wulf1974hydra`), Gnosis/KeyKOS (`gnosis1980seminar`), all surveyed by Levy (`levy1984capability`,
→ [01](01-Capability-Foundations.md)).

## 5. Capability hardware that failed: the Intel iAPX 432

The **Intel iAPX 432** (1981, `organick1983programmer`) was the most ambitious secure-by-design
microprocessor ever shipped: a **full object-capability architecture** with hardware-typed objects,
per-object access descriptors, and fine-grained protection domains. It failed commercially, and the
autopsy is the single most important document for anyone building capability hardware.

**Why it failed — precisely.** Colwell, Gehringer & Jensen's **"Performance Effects of Architectural
Complexity in the Intel 432"** (1988, `colwell1988performance`) measured a 432 running **4–10×
slower** than an 80286, then isolated the causes: bit-aligned (non-byte) instructions, **no instruction
cache**, extremely costly interobject calls, and **mandatory protection checks on every access** with
no fast path. The pivotal finding: **the slowdown was not inherent to the capability/object security
model — it was the 432's *implementation***. Their companion **"Computers, Complexity, and
Controversy"** (1985, `colwell1985instruction`) placed this inside the RISC-vs-CISC debate, warning
against **bundling a rich security model with an immature realisation** so tightly that you cannot tell
which one failed.

The same era's research showed the *opposite* was achievable: the MIT **M-Machine's guarded pointers**
(`carter1994hardware`) implemented capabilities as tagged pointers with low overhead — but, like SOAR,
never became a product. Intel's 432 successor **BiiN** also died; its descendant **i960** succeeded
only after **stripping the capability features** to become a plain embedded RISC — success bought by
discarding the security. **CHERI lesson:** performance is a *security feature*. CHERI is co-designed
with measured silicon (Morello) and compressed 128-bit capabilities precisely so that "secure" and
"fast" are not in tension — the trap the 432 fell into.

## 6. Provably-secure and high-assurance retrofits: PSOS and the VAX security kernel

Two more roads not taken. SRI's **Provably Secure Operating System (PSOS)** was a **capability**
design specified top-to-bottom in the **HDM** formal methodology, with tagged capabilities intended
for **end-to-end verification** — a direct ancestor of both seL4 and CHERI's formally specified
capability ISA. Neumann & Feiertag's **"PSOS Revisited"** (2003, `neumann2003psos`) explains what
endured and why it never fully shipped (tooling, cost, ambition ahead of its time). DEC's **VAX
security kernel** (`karger1990vmm`) was an **A1-targeted VMM** retrofitting mandatory security and
rigorous kernel/user isolation onto a commercial architecture — a high-water mark of assurance
engineering that **never became a product**. Both sit beside the government security-kernel programme
(KSOS/GEMSOS/LOCK, → [14 §6](14-Assurance-Lineage.md)).

**Why they didn't flourish:** the market never priced **A1/formal assurance**, and the Orange-Book
evaluation economy collapsed in the 1990s (→ [14 §7](14-Assurance-Lineage.md)). **CHERI lesson:**
justify the hardware by a benefit the market *does* pay for — memory safety — not by an assurance
label few will buy. MSRC's retrospective estimate that CHERI could have made security updates
unnecessary for ~31% of the vulnerabilities reported to it in 2019 (`joly2020cheri_security`, →
[06](06-Security-Evaluation.md)) indicates the potential size of that benefit.

## 7. Synthesis: five reasons secure hardware didn't flourish — and CHERI's answer

Across six decades the failure modes rhyme. The value of this history for the SoK is that CHERI can be
read as a **point-by-point response** to a well-documented list of causes.

| # | Why prior secure hardware failed | Evidence | How CHERI is engineered against it |
| --- | --- | --- | --- |
| 1 | **Performance overhead** — protection on every access with no fast path | iAPX 432 4–10× slower (`colwell1988performance`) | Compressed 128-bit capabilities, measured silicon (Morello); workload-dependent overhead: negligible to ~165% for purecap versus hybrid code on SPEC CPU2017 (`sun2025sweet_sour`), 20–60% in database workloads (`meignanmasson2026database`); on SPEC workloads both Morello studies judge much of the cost reducible by microarchitectural improvements (`sun2025sweet_sour`, `watson2023morello_perf`) (→ [07](07-Hardware-Implementations.md)) |
| 2 | **Implementation immaturity bundled with the model** — can't tell idea from realisation | 432 post-mortems (`colwell1985instruction`, `colwell1988performance`) | Simple RISC base + separable capability extension; mechanism decoupled from policy |
| 3 | **Ecosystem lock-in & the flat C pointer model** — flag-day migration, binary incompatibility | Burroughs niche (`barton1961new`); Multics → UNIX (`saltzer1974protection`) | C/C++ language-level capabilities, hybrid ABI, minimal source change (`watson2021desktop`, → [04](04-Software-Stack.md)) |
| 4 | **Tag/complexity cost objection** — tags seen as unaffordable overhead | Gehringer & Keedy (`gehringer1985tagged`) vs Feustel (`feustel1973tagged`) | Minimal 1-bit integrity tag per capability, not a general type tag; cheap on modern memory (SOAR-style, `ungar1984soar`) |
| 5 | **Economics of assurance** — market won't pay for A1/formal labels | VAX kernel & PSOS never shipped (`karger1990vmm`, `neumann2003psos`) | Sell memory-safety ROI (MSRC's retrospective estimate: ~31% of 2019 reported vulnerabilities mitigated with CheriBSD defaults, `joly2020cheri_security`), DSbD/industry funding (→ [08](08-Industry-Ecosystem.md)) |

And the one **positive** template, from the only capability machine that won: **hide the capability
under a stable abstraction** so software never has to change (System/38 MI → PowerPC swap,
`soltis1996inside`). CHERI's compiler-and-ABI strategy is the modern form of that trick.

> **SoK framing.** CHERI's novelty is not per-pointer bounds (Burroughs, 1961), tags
> (Feustel, 1973), single-level-store capabilities (System/38, 1978), guarded pointers (M-Machine,
> 1994), or formal capability specification (PSOS). Each existed. CHERI's contribution is the
> **synthesis that is simultaneously fine-grained, unforgeable, formally specified, performance-
> competitive on commodity RISC, and adoptable without a flag day** — the first design to clear *all*
> five historical failure gates at once. This is the argument the design-space chapter of the SoK
> should make (→ [sok/draft.md §9](../sok/draft.md), [13](13-Design-Space.md)).

## See also
[Capability Foundations](01-Capability-Foundations.md) ·
[Assurance & Access-Control Lineage](14-Assurance-Lineage.md) ·
[Design Space & Related Mechanisms](13-Design-Space.md) ·
[Hardware Implementations](07-Hardware-Implementations.md) ·
[Software Stack](04-Software-Stack.md) · [Timeline](90-Timeline.md)
