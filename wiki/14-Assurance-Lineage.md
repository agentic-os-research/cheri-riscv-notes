# 14 · Assurance & Access-Control Lineage (historical foundations)

> **Abstract.** CHERI claims to implement a **hardware reference monitor**. That phrase, and the
> assurance vocabulary around it, come from a 50-year government-and-standards tradition — the Ware
> and Anderson reports, Bell-LaPadula and Biba, the safety problem, type enforcement, the security
> kernels (KSOS/GEMSOS/LOCK), the TCSEC and Common Criteria, and RBAC/ABAC. This page traces that
> lineage and positions CHERI within it, complementing the *capability* history in
> [01](01-Capability-Foundations.md) and the deployed mechanisms in
> [12](12-Capabilities-in-Practice.md).

**Key references:** `anderson1972planning`, `bell1976unified`, `biba1977integrity`,
`harrison1976protection`, `boebert1985integrity`, `schell1985gemsos`, `ncsc1985tcsec`,
`ferraiolo1992role`, `millen1987covert`, `harley2021integrity` — see
[papers.md](../references/papers.md), [specs-standards.md](../references/specs-standards.md).

Where [01](01-Capability-Foundations.md) traces the *capability* hardware/OS lineage, this page
traces the parallel **assurance and access-control** tradition — the one that produced the words
"reference monitor," "complete mediation," "mandatory access control," "assurance level," and
"trusted computing base." CHERI inherits its *goals* (non-bypassable, tamper-proof, verifiable
mediation) from this tradition even though its *mechanism* (per-pointer hardware capabilities) comes
from the other.

## 1. The founding reports: Ware & Anderson

- **Ware Report** (RAND R-609, 1970; declassified 1979) — the founding document of computer
  security as a discipline, articulating hardware-enforced access control, security policy, and
  accountability for multi-user systems (`ware1970security`).
- **Anderson Report** (USAF ESD-TR-73-51, 1972) — the **origin of the reference-monitor concept**:
  a mediation mechanism that is *always invoked*, *tamper-proof*, and *small enough to verify*
  (`anderson1972planning`). Every high-assurance design since — through TCSEC class A1, seL4, and
  CHERI — is measured against those three properties. CHERI enforces *always-invoked* mediation at
  the ISA level: the hardware checks a capability on **every** load and store.

## 2. Mandatory access control & formal models

- **Bell-LaPadula (BLP)** (MITRE MTR-2547, 1973; unified MTR-2997, 1976) — the lattice-based
  state-machine model for **confidentiality** MAC: *Simple Security* (no-read-up) and the
  *★-property* (no-write-down) (`bell1973secure`, `bell1976unified`).
- **Biba** (MITRE MTR-3153, 1977) — the **integrity** dual (no-read-down / no-write-up) and the
  integrity-level lattice (`biba1977integrity`).
- **Denning's lattice model** (CACM, 1976) — generalises BLP to any information-flow lattice, the
  mathematical backbone of MAC (`denning1976lattice`).

These are the paradigm CHERI is *not*: BLP/Biba impose **system-mandated labels**, whereas CHERI
enforces **discretionary, owner-delegated** authority in the Lampson–Saltzer capability tradition
(→ [01 §1](01-Capability-Foundations.md)). Understanding MAC is essential for explaining what CHERI
does and does not do, and how CHERI can serve as an *enforcement substrate* beneath an MLS policy.

## 3. The safety problem (why capability confinement is hard)

**Harrison-Ruzzo-Ullman** (CACM, 1976) proved that the **safety problem** — can a given right ever
leak to a subject that should not have it? — is **undecidable** in the general access-matrix model
(`harrison1976protection`). This is foundational for capability theory: it explains *why* confinement
in pure capability systems is hard (as hard as the halting problem), motivating restrictions
(take-grant, object-capability discipline, hardware enforcement). CHERI sidesteps the general
undecidability *physically*: capabilities can only be **derived monotonically** from existing valid
capabilities and cannot be forged, making whole classes of leakage impossible by construction.

## 4. Integrity and commercial policy: Clark-Wilson

**Clark & Wilson** (IEEE S&P, 1987) introduced commercial **integrity** security — separation of
duties, well-formed transactions, certification — distinct from military MLS confidentiality
(`clark1987comparison`). CHERI capabilities protect the integrity of pointer arithmetic and memory
access: a "well-formed transaction" enforced at the instruction level.

For a modern retrospective on how far the integrity agenda has actually come, see Harley & Cooper,
*Information Integrity: Are We There Yet?* (ACM Computing Surveys, 2021) — a survey of information
integrity via formal information-flow models, the data-modification view, and data quality, which
concludes that integrity protection is advancing but still **lacks standardization in terminology
and application** (`harley2021integrity`). It is a useful reminder that *information* integrity
(Biba/Clark-Wilson lineage) is **orthogonal to, and complemented by**, the hardware *memory-safety*
integrity CHERI enforces: unforgeable tags guarantee that a capability cannot be corrupted, but say
nothing about whether the *data* it points to is semantically well-formed.

## 5. Type enforcement — mandatory policy beyond the lattice

Parallel to capabilities and ACLs, and alongside lattice MAC, **type enforcement (TE)** emerged as a
distinct, non-hierarchical form of mandatory policy:

- **Boebert & Kain** (8th NCSC, 1985) — *A Practical Alternative to Hierarchical Integrity
  Policies*: assign **domain types** to subjects and **object types** to data, governed by a
  domain-type interaction matrix; the origin of label-free, non-hierarchical MAC
  (`boebert1985integrity`).
- **Secure Ada Target labeler** (9th NCSC, 1986) — a formally verified TE labeler (`young1986labeler`).
- **LOCK** (11th NCSC, 1988) — the first production-grade TE security kernel with a coprocessor
  separation architecture (`boebert1988lock`, `boebert1988construct`).
- **DTE for UNIX** (IEEE S&P, 1995) — TE on commercial UNIX, the bridge to NSA's Flask and
  **SELinux** (`badger1995dte`).

TE is **orthogonal** to CHERI: SELinux-style TE enforces *intentional-access policy* ("which process
type may act on which object type"), while CHERI enforces *spatial authority* ("what memory this
pointer may touch"). A complete OS uses both.

## 6. Security kernels & the reference-monitor implementation effort

The 1979–1990 US-government programme to *build* Anderson's reference monitor in software:

- **KSOS** (7th DoD/NBS CSC, 1984) — a UNIX-compatible, A1-targeted "kernelized" secure OS
  (`hardy1984ksos`).
- **GEMSOS** (8th NCSC, 1985) — an eleven-layer B3/A1 VAX security kernel, the highest-assurance
  commercial kernel of its era (`schell1985gemsos`).
- **Enhanced HDM / noninterference** (7th DoD/NBS CSC, 1984) — Rushby's formal security model
  introducing **noninterference** (Goguen-Meseguer) as the semantic property for MLS kernels and an
  automated MLS checker (`rushby1984hdm`).
- **Multics evaluation** — Karger & Schell's 1974 penetration study (`karger1974multics`) and their
  2002 retrospective (`karger2002thirty`) showed software rings could be subverted, motivating both
  the assurance hierarchy and, decades later, hardware enforcement.

The collective lesson — **complete mediation in software alone is unverifiable** because the kernel
footprint always exceeds what proof tools can handle — is precisely the negative result that
motivates CHERI's move to hardware-checked, non-bypassable capabilities and a smaller trusted base.
For the parallel story in *hardware* — PSOS, the VAX security kernel, and the secure-architecture
"graveyard" (Burroughs, Multics rings, the iAPX 432) — and **why those machines did not flourish**,
see [15 · Secure Hardware Architectures](15-Secure-Hardware-Lineage.md).

## 7. Evaluation criteria: TCSEC → Common Criteria

- **TCSEC "Orange Book"** (DoD 5200.28-STD, 1985; CSC-STD-001-83, 1983) — translated the
  Anderson/BLP/Biba tradition into **evaluation criteria** with assurance classes C1–A1, A1
  requiring verified formal design (`ncsc1985tcsec`).
- **Rainbow Series** — ~30 companion volumes operationalising the TCSEC (DAC guide, Trusted Network
  Interpretation, etc.) (`ncsc_rainbow`).
- **Common Criteria / ISO-IEC 15408** (1999) — the international successor, with Evaluation
  Assurance Levels EAL1–EAL7; EAL6–7 require semi-formal/formal design (`iso1999cc`).

This is the assurance lineage CHERI's evaluation work inhabits. No public Common Criteria
evaluation of CheriBSD or Morello is known to this corpus; instead, CHERI's own formal proofs
(`bauereiss2022verified`, `nienhuis2020formal`, → [05](05-Formal-Methods.md)) are the modern
continuation of the A1 "verified design" ideal.

## 8. Role- and attribute-based access control

- **RBAC** — Ferraiolo & Kuhn's originating paper (15th NCSC, 1992) introduced roles as
  indirection between users and permissions (`ferraiolo1992role`), formalised in the NIST RBAC model
  (`ferraiolo2001proposed`) and standardised as ANSI INCITS 359-2004 (`ansi2004rbac`).
- **ABAC** — NIST SP 800-162 generalises to attribute-based policy (`nist2014sp800162`); SP 800-53
  is the operational controls catalog above all of these (`nist2020sp80053`).

RBAC/ABAC are the **organisational** policy layer; CHERI capabilities are a possible *enforcement
substrate* beneath them.

## 9. Covert channels — the boundary CHERI does not cross

**Millen's "Covert Channel Capacity"** (10th NCSC, 1987) applied information theory to quantify
covert-channel *bandwidth* (`millen1987covert`). This marks an explicit boundary: CHERI enforces
spatial/authority isolation but does **not** by itself bound timing/storage covert channels or
microarchitectural side channels (→ [06 §6](06-Security-Evaluation.md),
[13 §9](13-Design-Space.md)). The SoK must state this limit plainly.

## 10. Community infrastructure: NCSC/NISSC & DOCKMASTER

The **National Computer Security Conference** (1979–1994) and its renamed successor the **National
Information Systems Security Conference (NISSC, 1995–2000)** were the primary venue of the US
government security community; their proceedings — an underused primary source — are largely
archived at NIST CSRC (`ncsc_conference_venue`); for the 18th conference (1995), NIST's
[current record](https://csrc.nist.gov/pubs/conference/1995/10/10/proceedings-of-the-18th-nissc-1995/final)
has Volume 1 and lists Volume 2 as not available. **DOCKMASTER**, the NCSC's Honeywell Multics system
(1984–1998), was the *physical infrastructure* of that community: it distributed the Rainbow Series,
ran the Evaluated Products List, and hosted the RISKS/CERT forums (`nsa_dockmaster`). The digitized
**"Early Computer Security Papers (1970–1985)"** CD-ROM from the 21st NISSC collects many of the
foundational scans (`early_cs_papers_cd`).

## 11. Synthesis: three paradigms + where CHERI fits

The historical record establishes **three complementary access-control paradigms**, a
policy-administration layer above them, and the assurance framework that governs all of them:

| Paradigm | Question it answers | Canonical source | CHERI relation |
| --- | --- | --- | --- |
| **Capabilities** | what objects may this reference touch? | Dennis-Van Horn; Gnosis/KeyKOS | **CHERI is the hardware substrate** |
| **ACLs (discretionary)** | which subjects does this object's list admit? | Lampson access matrix; Multics | dual view of the same matrix; complements CHERI at the OS level |
| **Mandatory policy (lattice MAC / type enforcement)** | which labels or types may act on which? | Bell-LaPadula; Biba; Boebert-Kain; SELinux | orthogonal; composes with CHERI |
| *(policy administration: RBAC / ABAC)* | which roles/attributes grant which permissions? | Ferraiolo-Kuhn; NIST | organisational layer above all three |
| *(assurance framework)* | how do we *know* enforcement is correct? | Anderson; TCSEC; Common Criteria | CHERI's formal proofs continue A1 |

CHERI does not replace MAC, RBAC, or the assurance process; it provides a **hardware-enforced,
verifiable, non-bypassable** foundation — Anderson's reference monitor realised in silicon — on
which those higher-layer policies can be built with a far smaller trusted computing base.

## See also
[Capability Foundations](01-Capability-Foundations.md) ·
[Secure Hardware Architectures](15-Secure-Hardware-Lineage.md) ·
[Capabilities in Practice](12-Capabilities-in-Practice.md) ·
[Design Space & Related Mechanisms](13-Design-Space.md) · [Formal Methods](05-Formal-Methods.md) ·
[Timeline](90-Timeline.md)
