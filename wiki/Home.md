<!-- GitHub-wiki landing page. In a GitHub wiki, this becomes the Home tab. -->
# CHERI / CHERI-RISC-V Knowledge Base — Home

Welcome. This wiki organizes the CHERI research and engineering landscape, with a deep
focus on **CHERI-RISC-V**. It is built to be both a practical reference and the working
corpus for an academic SoK / literature review.

**Disclaimer:** This wiki is **independently developed** as part of
[agentic-os-research](https://github.com/agentic-os-research). It is **not an official
resource** of the CHERI project (University of Cambridge / SRI International), RISC-V
International, the CHERI Alliance, or any other upstream organization or vendor, and is not
affiliated with or endorsed by them. For the primary upstream CHERI project site, see the
[Cambridge CTSRD group](https://www.cl.cam.ac.uk/research/security/ctsrd/).

*It is also an exercise in agentic systems engineering: producing and maintaining an SoK with
AI agents working under human direction, where a human approves every reference before it
enters the bibliography. To see how, start with
[How this was made](../README.md#how-this-was-made) in the main repository; the
[handoff briefing](../meta/handoff.md) describes the working process.*

## Table of contents

**Core**

1. [Overview](00-Overview.md) — what CHERI is and why it matters.
2. [Capability Foundations](01-Capability-Foundations.md) — the pre-CHERI lineage of
   capability security.
3. [CHERI Architecture](02-CHERI-Architecture.md) — the protection model, capabilities,
   ISA versions, compression.
4. [**CHERI-RISC-V**](03-CHERI-RISC-V.md) — **primary focus**: Sail model, cores, toolchain.
5. [Software Stack](04-Software-Stack.md) — CheriBSD, LLVM, compartmentalization.
6. [Formal Methods](05-Formal-Methods.md) — formal ISA specs and proofs.
7. [Security Evaluation](06-Security-Evaluation.md) — evaluations, attacks, mitigations.
8. [Hardware Implementations](07-Hardware-Implementations.md) — Morello, soft cores, FPGA.
9. [Industry & Ecosystem](08-Industry-Ecosystem.md) — DSbD, CHERI Alliance, vendors.
10. [CHERIoT (Embedded)](09-CHERIoT-Embedded.md) — the embedded/IoT branch.

**Comparative & historical context**

11. [Arm Morello & CHERI-Armv8-A](11-Arm-Morello.md) — Arm-CHERI deep dive; Morello-vs-RISC-V.
12. [Capabilities in Practice](12-Capabilities-in-Practice.md) — fds, Capsicum, Plan 9, ocap,
    seL4/Fuchsia; capabilities vs. ACLs.
13. [Design Space & Related Mechanisms](13-Design-Space.md) — memory tagging (MTE/ADI), C3,
    PAC, SFI, TEEs (peer), CFI, speculation.
14. [Assurance & Access-Control Lineage](14-Assurance-Lineage.md) — Ware→TCSEC→Common Criteria;
    MAC, type enforcement, RBAC; NCSC/NISSC.
15. [Secure Hardware Architectures](15-Secure-Hardware-Lineage.md) — Burroughs, Multics rings, tagged
    machines, System/38, iAPX 432; **why they didn't flourish**.

**Reference**

- [Glossary](10-Glossary.md) — terminology.
- [Timeline](90-Timeline.md) — chronology of CHERI milestones.

## Reference corpus

- [Papers](../references/papers.md) · [Talks & Videos](../references/talks-videos.md) ·
  [Blogs & Articles](../references/blogs-articles.md) · [Repos & Tools](../references/repos-tools.md) ·
  [Specs & Standards](../references/specs-standards.md) · [Theses & Books](../references/theses-books.md)
- [BibTeX master](../references/references.bib)

## For the SoK

- [Draft paper](../sok/draft.md) · [Outline](../sok/outline.md) · [Taxonomy](../sok/taxonomy.md) ·
  [Research Questions](../sok/research-questions.md) · [Gap Analysis](../sok/gap-analysis.md) ·
  [Related-Work Matrix](../sok/related-work-matrix.md) · [Target Venues](../sok/venues.md)

---
*Coverage status and the missing-documents list live in [`meta/status.md`](../meta/status.md).*
