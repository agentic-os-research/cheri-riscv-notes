# Target Venues & Submission Strategy

How to place this work. The core artifact is an **academic SoK**; two derivative cuts (practitioner
talk, zine) reuse the same corpus. This file tracks venue norms and framing — **verify all dates
against the official CFP each cycle** (dates below are typical, not guaranteed).

> SoK papers systematize existing knowledge; reviewers reward **novel structure, comparison, and
> insight**, not new attacks/defenses. Our novelty is the two-axis situating (design space ×
> assurance lineage) and the versioned, human-curated corpus (see [outline.md](outline.md) C1–C5).

## Tier-1 academic (primary targets)

| Venue | SoK track? | Typical page limit | Cycle notes | Fit |
| --- | --- | --- | --- | --- |
| **USENIX Security** | Yes (explicit SoK) | ~13pp + refs (USENIX format) | Multiple deadlines/year (rolling-ish) | **Best fit**: systems-security audience; strong memory-safety history. |
| **IEEE S&P (Oakland)** | Yes (SoK category) | ~13pp + refs (IEEE) | Multiple submission rounds/year | High prestige; SoK well-established; formal+systems mix. |
| **ACM CCS** | Occasionally (as SoK/survey) | ~12pp + refs (ACM) | Two rounds/year | Broad; good for the access-control-lineage angle. |
| **NDSS** | Yes | ~ per template | Summer/fall cycle | Systems + network security; solid alternative. |

**Recommendation.** Primary: **USENIX Security SoK** (audience + memory-safety lineage). Backup:
**IEEE S&P SoK**. The access-control-paradigms framing ([wiki 14](../wiki/14-Assurance-Lineage.md))
also suits **CCS**.

## Adjacent / specialist

- **ACM TOCS / IEEE TDSC / ACM Computing Surveys** — journal home for an extended survey version.
- **CARRV** (Computer Architecture Research with RISC-V) — ideal for the **CHERI-RISC-V** core cut.
- **PLDI/POPL/OOPSLA** — only if we deepen the formal-semantics contribution (`nienhuis2020formal`).
- **HASP / SEED** — hardware-security workshops for the design-space comparison.

## Practitioner venues (derivative talk)

| Venue | Framing | Emphasis |
| --- | --- | --- |
| **DEF CON** / **Black Hat** | "What CHERI deterministically kills — and what it doesn't" | attacker's-eye view; speculation, software misuse, temporal-without-revocation; live Morello/CHERIoT demo. |
| **RISC-V Summit / RISC-V Europe** | standardization + open instantiation | `kurd2024standard`; call to ratify. |

## Zine (narrative cut)

- **Phrack** — long-form, historically grounded, opinionated: *"The capability that came back"* —
  Dennis–Van Horn → CAP/System-250 → the fall (complexity, TLB economics) → CHERI's hybrid revival →
  why RISC-V is the vehicle. Deeply cited but narrative voice.

## Positioning vs. prior overviews (must cite & differentiate)

| Prior work | What it is | How we differ |
| --- | --- | --- |
| `watson2019introcheri` | Official CHERI introduction (TR) | We are comparative + lineage-grounded, not a first-party intro. |
| `watson2024cheri_scale` | 2024 CHERI programme survey (S&P mag) | We add the **design-space** and **access-control-paradigm** axes and a RISC-V-centric, venue-neutral synthesis. |
| `sok_eternal_war2013` | SoK of memory-safety attacks/defenses (pre-CHERI-maturity) | We update the design space with hardware capabilities, memory tagging (MTE/ADI), PAC/C3, and CHERIoT. |
| `watson2025standardize` | Position: standardize memory safety | We provide the systematized evidence base such a standard would rest on. |

## Submission checklist (pre-submission)

- [ ] Resolve Priority-H **missing-docs** that affect claims (Bell-LaPadula Vol II, 18th NISSC
      `badger1995dte`, vMTE/gVisor/Fuchsia unverified citations — [gap-analysis](gap-analysis.md)).
- [ ] Resolve source-identity disputes and DOIs flagged `[UNVERIFIED]` in
      [`references.bib`](../references/references.bib); do not cite quarantined records.
- [ ] Build at least a **seed** comparative benchmark (G-COMP) or clearly scope it as future work.
- [ ] Artifact-evaluation package: the versioned `references/references.bib`, six curated
      views, wiki/SoK sources, and documented curation/verification process. Do not claim a
      committed reference database or deployed monitoring pipeline unless one exists.
- [ ] Anonymize vendor-sourced claims; mark provenance of non-peer-reviewed sources.
