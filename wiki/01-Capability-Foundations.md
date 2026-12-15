# 01 · Capability Foundations (pre-CHERI lineage)

> **Abstract.** CHERI is the modern heir to a 50-year lineage of *capability-based* security.
> This page traces that history — from Dennis & Van Horn through hardware capability machines,
> capability operating systems, and the fine-grained memory-protection research that directly
> informed CHERI.

**Key references:** `dennis1966programming`, `fabry1974capability`, `levy1984capability`,
`carter1994hardware`, `nagarakatte2012watchdog`, `watson2010capsicum`, `saltzer1975protection`
— see [papers.md](../references/papers.md), [theses-books.md](../references/theses-books.md).

CHERI did not appear in a vacuum. It is a deliberate synthesis of three research traditions —
**hardware capability architecture**, **capability-based operating systems**, and
**fine-grained (per-pointer) memory-protection hardware** — reconciled with the pragmatic
constraint that it must run existing C/C++ software. This page traces that lineage; each item
is catalogued in the [reference corpus](../references/papers.md).

## 1. Origins of the capability concept

The term *capability* was coined by **Dennis and Van Horn (1966)** to denote an unforgeable
token that simultaneously *names* a resource and *conveys authority* over it
(`dennis1966programming`). **Fabry (1974)** generalised this into *capability-based
addressing*, in which a capability — not a raw address — is the sole means of designating and
accessing memory, cleanly separating names from values and authority from identity
(`fabry1974capability`). The theoretical backdrop was **Lampson's (1971) access matrix**, which
framed capabilities and access-control lists as the row-wise and column-wise decompositions of
the same protection matrix (`lampson1971protection`), and **Saltzer and Schroeder's (1975)**
eight security design principles — above all *least privilege* and *complete mediation* — which
remain the yardstick against which CHERI's guarantees are measured (`saltzer1975protection`).

## 2. Hardware capability machines

A first wave of machines built capabilities directly into hardware:

- **Plessey System 250** (1972) — arguably the first operational hardware capability machine,
  built for telephone-exchange reliability (`neumann1972plessey`, `levy1984capability`).
- **Cambridge CAP Computer** (1977–79) — the first tagged-capability machine to host a complete
  operating system, documented definitively by Wilkes and Needham (`needham1977cambridge`,
  `wilkes1979cambridge`).
- **IBM System/38** (1978) / AS/400 — the first *commercially successful* capability machine,
  using tagged single-level-store pointers (`soltis1981architecture`, `houdek1981system38`,
  `berstis1980security`); its 40-year run as AS/400→IBM i is documented by its chief architect
  (`soltis1996inside`).
- **Intel iAPX 432** (1981) — an ambitious object-capability processor whose performance failure
  became a cautionary tale about putting too much protection machinery in hardware
  (`intel1981iapx`, `organick1983programmer`); the definitive post-mortem measured it 4–10× slower
  than an 80286 and pinned the blame on *implementation*, not the capability model
  (`colwell1988performance`, `colwell1985instruction`).

**Levy's (1984)** *Capability-Based Computer Systems* remains the definitive survey and taxonomy
of this generation (`levy1984capability`). The single closest hardware ancestor of CHERI is the
**M-Machine** guarded-pointer scheme of **Carter, Keckler, and Dally (1994)**, which stored
fat-pointer capability metadata alongside addresses in registers and caches — essentially a
tagged capability register file (`carter1994hardware`).

These machines, together with the descriptor and tagged architectures (Burroughs, SOAR) and the
high-assurance kernels (PSOS, the VAX security kernel), form a 60-year lineage of security-focused
hardware — most of which was architecturally sound yet **failed to flourish**. That history, and a
point-by-point analysis of *why*, is the subject of
[15 · Secure Hardware Architectures](15-Secure-Hardware-Lineage.md).

## 3. Capability operating systems

In parallel, a line of operating systems used capabilities as their *sole* protection primitive:

- **HYDRA** (1974) on C.mmp — capabilities with no ring-based fallback, embodying least privilege
  in every kernel call (`wulf1974hydra`).
- **KeyKOS** (1985) — "keys" as universal naming + authorisation tokens, with persistence and
  strong confinement; the conceptual parent of EROS (`hardy1985keykos`).
- **EROS** (1999) — showed a pure-capability microkernel could match POSIX IPC and
  context-switch performance, dissolving the "capabilities are slow" objection
  (`shapiro1999eros`).
- **seL4** (2009) — the first *formally verified* OS microkernel, whose capability design and
  end-to-end correctness proof established the verification methodology CHERI hardware is built
  to support (`klein2009sel4`).

## 4. Fine-grained memory-protection antecedents

The most *direct* technical antecedents are the 2000s–2010s efforts to add per-pointer
spatial/temporal safety to C, split between hardware and compiler approaches:

| Work | Year | Approach | Relation to CHERI |
| --- | --- | --- | --- |
| Mondrian Memory Protection (`witchel2002mondrian`) | 2002 | Word-granularity HW permissions | Fine-grained in-address-space protection |
| Hardbound (`devietti2008hardbound`) | 2008 | HW disjoint per-pointer bounds | Feasibility of tagging every pointer |
| SoftBound (`nagarakatte2009softbound`) | 2009 | Compiler bounds metadata | Quantified spatial-safety cost |
| CETS (`nagarakatte2010cets`) | 2010 | Compiler temporal safety | Motivates capability revocation |
| Watchdog / WatchdogLite (`nagarakatte2012watchdog`, `nagarakatte2014watchdoglite`) | 2012/14 | HW pointer metadata | Closest to CHERI's tagged registers |
| Low-Fat Pointers (`kwon2013lowfat`, `duck2016heap`) | 2013/16 | Compact bounds in pointer bits | Direct analogue of CHERI Concentrate |
| Intel MPX (`oleksenko2018intel`) | 2018 | Commercial bounds registers | Documents the overhead/gaps CHERI avoids |

The recurring lesson — that *disjoint* metadata (shadow tables, separate bounds registers)
imposes cache and compatibility costs — is precisely what CHERI's *in-line, tagged, compressed*
capability was designed to overcome.

## 5. Software capabilities & language models

CHERI's *software* model draws on the **object-capability (ocap)** tradition formalised in
**Miller's (2006)** thesis *Robust Composition* (`miller2006robust`) and realised in the E
language. Most directly, **Capsicum** (2010) added capability-mode sandboxing to FreeBSD using
file descriptors as capabilities — and its lead author, Robert N. M. Watson, went on to lead the
CHERI project, making Capsicum the immediate software-model predecessor (`watson2010capsicum`).
Deployed capability-like mechanisms (Unix fds, Capsicum, Plan 9 namespaces, ocap languages,
seL4/Fuchsia) are surveyed comparatively — with the capabilities-vs-ACLs theory — in
[12 · Capabilities in Practice](12-Capabilities-in-Practice.md); the parallel assurance / MAC /
type-enforcement lineage that produced the "reference monitor" is in
[14 · Assurance & Access-Control Lineage](14-Assurance-Lineage.md).

## 6. Synthesis: what CHERI inherited and changed

CHERI's novelty is not any single mechanism but their *reconciliation*: it takes the **ISA-level
capability** of the hardware machines, the **least-privilege discipline** of the capability OSes,
and the **per-pointer bounds/permissions** of the memory-safety hardware — then makes them
**C/C++-compatible** via a *hybrid* ABI (capabilities coexist with integer pointers), practical
via **capability compression** (`woodruff2019concentrate`), and *rigorously specified* via a
formal executable model (`armstrong2019isa`, `nienhuis2020formal`). Where the 1970s–80s machines
demanded a wholesale rewrite of software and paid steep performance costs, CHERI targets
incremental adoption of existing codebases — the decisive engineering shift analysed throughout
this knowledge base.

## See also
[Overview](00-Overview.md) · [CHERI Architecture](02-CHERI-Architecture.md) ·
[Capabilities in Practice](12-Capabilities-in-Practice.md) ·
[Assurance & Access-Control Lineage](14-Assurance-Lineage.md) · [Timeline](90-Timeline.md)
