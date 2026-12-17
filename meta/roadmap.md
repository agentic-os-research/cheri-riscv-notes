# Roadmap

_Phase state reconciled **2026-10-20**._

| Phase | Name | Deliverables | State |
| --- | --- | --- | --- |
| 0 | Scaffold | Repo tree; README; wiki/reference/SoK/automation/meta skeletons | **Complete** |
| 1 | Capability foundations | Annotated pre-CHERI lineage; references; wiki 01 | **Complete** |
| 2 | CHERI architecture/ISA | Protection model, ISAv9, compression; wiki 02 | **Complete** |
| 3 | CHERI-RISC-V deep dive | Sail, cores, toolchain, tests; wiki 03; repositories | **Complete** |
| 4 | Software stack | CheriBSD, LLVM, compartmentalization; wiki 04 | **Complete** |
| 5 | Formal methods | Sail, proofs; wiki 05 | **Complete** |
| 6 | Security evaluation | Evaluations, attacks, comparisons; wiki 06 | **Complete** |
| 7 | Industry/ecosystem | DSbD, Morello, Alliance, vendors; wiki 07/08 | **Complete** |
| 8 | CHERIoT | Embedded branch; wiki 09 | **Complete** |
| 9 | SoK synthesis | Taxonomy, research questions, gaps, matrix, outline, venues, draft | **Scaffold complete; manuscript not submission-ready** |
| 10 | Agentic monitoring pipeline | Sources, filtering, schema, and orchestration design | **Design only; unimplemented** |
| 11 | Metadata and citation-quality consolidation | Resolve DOI, venue, pagination, primary-source URL, annotation, and cross-index consistency issues | **Open** |

## Current scope
- The checked-in corpus comprises **18** wiki Markdown pages, **316** BibTeX entries in
  `references/references.bib` as the complete canonical reference inventory, **6** curated
  annotated reference-view Markdown files, and **7** SoK Markdown files. The six views are not
  guaranteed to be one-to-one synchronized with the BibTeX inventory.
- Dependency-free corpus validation is active on `main` through
  `automation/validate-corpus.mjs` plus `.github/workflows/validate.yml`. These are repository
  integrity checks, not Phase 10 pipeline implementation.
- Phase 10 has design artifacts only; implementation would require a discovery worker, state store,
  triage flow, exporters, and scheduling.
- Phase 11 is consolidation of the existing bibliography and citations, not initial bibliography
  creation. The categorized evidence and metadata gaps remain in [status.md](status.md).
- Original documentation and prose are licensed under **CC BY 4.0** and code/automation scripts
  under **GPL-3.0-only** (see [`../LICENSE`](../LICENSE), [`../LICENSE-CODE`](../LICENSE-CODE), and
  [decisions.md](decisions.md) D5).

## Working principles
- Verify before asserting; cite everything; keep the missing-docs list current.
- Prefer primary sources; score RISC-V relevance; neutral scholarly tone.
