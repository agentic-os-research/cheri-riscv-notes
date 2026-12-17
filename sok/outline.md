# SoK Outline (annotated)

**Working title:** *SoK: Hardware Capabilities and the Memory-Safety Design Space — a
CHERI-RISC-V-Centered Systematization.*

**Thesis.** After five decades, hardware **capabilities** have re-emerged (via CHERI) as a
deterministic answer to the memory-safety crisis. This SoK systematizes the CHERI corpus with a
**CHERI-RISC-V** (open-instantiation) lens, situates it in (a) the **protection-mechanism design
space** (memory tagging, cryptographic pointers, disjoint metadata, SFI, CFI, TEEs) and (b) the
**access-control assurance lineage** (capabilities vs. ACLs vs. mandatory policy), and derives a
prioritized research agenda — backed by a **versioned, human-curated**
reference corpus and a proposed monitoring design.

Candidate venues (see [venues.md](venues.md)): **USENIX Security**, **IEEE S&P**, **ACM CCS**,
**NDSS** SoK tracks; practitioner cuts for **DEF CON/Black Hat**; a narrative cut for **Phrack**.
Cross-refs: [research-questions.md](research-questions.md) · [taxonomy.md](taxonomy.md) ·
[gap-analysis.md](gap-analysis.md) · [related-work-matrix.md](related-work-matrix.md).

---

## Distinctive contributions (what makes this a SoK, not a survey)

- **C1 — Two-axis situating.** We place CHERI simultaneously in the **design space** (Axis F) and
  the **access-control lineage** (Axis G), rather than surveying CHERI in isolation. Prior CHERI
  overviews (`watson2019introcheri`, `watson2024cheri_scale`) do not connect to the 1970s
  reference-monitor / type-enforcement tradition.
- **C2 — Deterministic-vs-probabilistic framing.** A crisp comparative axis: architectural
  capabilities (deterministic) vs. memory tagging (probabilistic, `arm_mte`/`sparc_adi`) vs.
  cryptographic pointers (`pacman2022`, `lemay2021c3`).
- **C3 — CHERI-RISC-V focus.** The open instantiation as the center of gravity (vs. Morello/Arm),
  with standardization status (`kurd2024standard`).
- **C4 — Corpus & proposed method.** A versioned canonical BibTeX inventory with curated
  annotated views, plus a human-gated monitoring *design* (Phase 10). Automated discovery,
  a reproducible search protocol, and public release are not yet implemented.
- **C5 — Research agenda.** A prioritized, evidence-backed open-problems set ([gap-analysis](gap-analysis.md)).

## Full paper structure (annotated)

1. **Introduction.** Memory-safety crisis (`sok_eternal_war2013`); the capability revival; why
   systematize now; contributions C1–C5. → framing from [wiki 00](../wiki/00-Overview.md).
2. **Methodology.** Corpus construction and scope; the taxonomy (Axes A–G, [taxonomy](taxonomy.md));
   current manual curation vs. proposed automation; inclusion criteria; **threats to validity** (venue bias,
   vendor sources, unverified docs — [gap-analysis](gap-analysis.md) D-gaps).
3. **Background: the assurance lineage.** Reference monitor (`anderson1972planning`); the **three
   paradigms** — capabilities (`dennis1966programming`), ACLs (`lampson1971protection`), and
   mandatory policy: lattice MAC (`bell1976unified`, `biba1977integrity`) and type enforcement
   (`boebert1985integrity`, `badger1995dte`); RBAC/ABAC as policy administration; why capabilities faded and returned. → [wiki 01](../wiki/01-Capability-Foundations.md),
   [wiki 14](../wiki/14-Assurance-Lineage.md).
4. **The CHERI model (RQ1).** Provenance, monotonicity, guarded manipulation
   (`woodruff2014cheri`, `watson2015cheri`); ISA evolution to v9 (`watson2023isav9`);
   instantiations. → [wiki 02](../wiki/02-CHERI-Architecture.md).
5. **CHERI-RISC-V: the open instantiation (RQ2).** Sail golden model; cores; toolchain; TestRIG
   (`joannou2024testrig`); standardization (`kurd2024standard`). → [wiki 03](../wiki/03-CHERI-RISC-V.md).
6. **Software & compartmentalization (RQ3).** CheriABI (`davis2019cheriabi`); desktop port cost
   (`watson2021desktop`); c18n (`gao2023library`); residual idioms. → [wiki 04](../wiki/04-Software-Stack.md).
7. **Formal foundations (RQ4/RQ8).** Sail semantics and proofs (`nienhuis2020formal`,
   `bauereiss2022verified`, `sewell2021formal_arch`); property coverage. → [wiki 05](../wiki/05-Formal-Methods.md).
8. **Security evaluation (RQ4).** Spatial (deterministic); temporal via revocation
   (`xia2019cherivoke`, `filardo2024cornucopia`); red-team (`joly2020cheri_security`); speculation
   (`fuchs2024safe_speculation`). → [wiki 06](../wiki/06-Security-Evaluation.md).
9. **The protection design space (RQ6) — comparative centerpiece.** Memory tagging (MTE/ADI,
   probabilistic), crypto pointers (PAC/C3), disjoint metadata (MPX/SoftBound), SFI/Wasm, CFI,
   temporal allocators, DIFC/cap-OS, **TEEs as a peer**. Deterministic-vs-probabilistic synthesis.
   → [wiki 13](../wiki/13-Design-Space.md), Axis F [matrix](related-work-matrix.md).
10. **Hardware & performance (RQ5).** Compression (`woodruff2019concentrate`); tag storage; Morello
    measurements (`sun2025sweet_sour`, `grisenthwaite2023morello`). → [wiki 07](../wiki/07-Hardware-Implementations.md).
11. **From lab to fab (RQ7).** DSbD, Morello, CHERI Alliance, vendors; defence evaluation
    (`faily2025cheri_defence`); standardization pressure (`watson2025standardize`).
    → [wiki 08](../wiki/08-Industry-Ecosystem.md).
12. **Embedded: CHERIoT (RQ2/RQ7).** RV32E co-design (`amar2023cheriot`, `amar2023cheriot_micro`).
    → [wiki 09](../wiki/09-CHERIoT-Embedded.md).
13. **Open problems & research agenda (RQ8).** From [gap-analysis](gap-analysis.md): G-TEMP, G-SPEC,
    G-COMP, G-STD, G-COMPOSE, …
14. **Related work.** Prior CHERI overviews and memory-safety SoKs; how this systematization differs
    (C1–C5) — table in [related-work-matrix](related-work-matrix.md).
15. **Conclusion.**

## Mapping: sections × RQs × wiki
| § | RQ | Wiki | Primary anchors |
| --- | --- | --- | --- |
| 3 | — | 01, 14 | anderson1972planning, bell1976unified, boebert1985integrity |
| 4 | RQ1 | 02 | woodruff2014cheri, watson2023isav9 |
| 5 | RQ2 | 03 | joannou2024testrig, kurd2024standard |
| 6 | RQ3 | 04 | davis2019cheriabi, gao2023library |
| 7 | RQ4 | 05 | nienhuis2020formal, bauereiss2022verified |
| 8 | RQ4 | 06 | joly2020cheri_security, filardo2024cornucopia |
| 9 | RQ6 | 13 | arm_mte, sparc_adi, pacman2022, lemay2021c3 |
| 10 | RQ5 | 07 | woodruff2019concentrate, sun2025sweet_sour |
| 11 | RQ7 | 08 | grisenthwaite2023morello, faily2025cheri_defence |
| 12 | RQ2 | 09 | amar2023cheriot |
| 13 | RQ8 | — | gap-analysis G-* |

## Deliverable variants
- **Academic SoK** — rigorous, ~18–20pp + full bibliography (this outline).
- **Practitioner talk** (DEF CON/BH) — attacker's-eye view: what CHERI deterministically kills, what
  it doesn't (speculation, software misuse, temporal-without-revocation), demo framing.
- **Zine article** (Phrack) — narrative, historically grounded, opinionated: "the capability that
  came back."

_The prose draft lives in [draft.md](draft.md)._
