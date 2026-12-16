# Handoff & Maintenance Guide

- **As of:** 2026-12-16
- **Repository:** [`agentic-os-research/cheri-riscv-notes`](https://github.com/agentic-os-research/cheri-riscv-notes)
- **Default branch:** `main`
- **Status:** Maintained as part of [agentic-os-research](https://github.com/agentic-os-research).
  The public history starts with the initial public release; earlier private history is archived
  by the maintainer and is not part of this repository. Contributor and Copilot guidance is in
  [`../CONTRIBUTING.md`](../CONTRIBUTING.md) and
  [`../.github/copilot-instructions.md`](../.github/copilot-instructions.md).
- **Exact next action:** Continue Phase 11 consolidation (below), starting with the 15 discovery
  references approved on 2026-12-16 (see [`status.md`](status.md)), and review further candidate
  references proposed by discovery, keeping gate D4 before any reference enters
  `references/references.bib`. Pushing and publication remain the responsible human's decisions.

This briefing is the entry point for maintaining and extending the corpus. Use
[`status.md`](status.md) for the research backlog and missing-documents list,
[`roadmap.md`](roadmap.md) for phase definitions, and [`decisions.md`](decisions.md) for
project guardrails.

## Durable project state

- `wiki/`: **18** checked-in wiki pages (source of truth).
- GitHub wiki: <https://github.com/agentic-os-research/cheri-riscv-notes/wiki>, a generated copy
  of `wiki/`, published since 2026-12-16. Each publication commit in the wiki repository names
  the `main` commit it was generated from; the wiki is stale whenever `wiki/` on `main` has
  changed since that commit.
- `references/references.bib`: **318** BibTeX entries forming the complete canonical reference
  inventory.
- `references/`: **6** checked-in curated annotated views:
  `papers.md`, `talks-videos.md`, `blogs-articles.md`, `repos-tools.md`,
  `specs-standards.md`, and `theses-books.md`.
- `sok/`: **7** checked-in SoK files covering the draft, outline, taxonomy, research
  questions, gap analysis, related-work matrix, and venue strategy.
- `LICENSE`, `LICENSE-CODE`, and `LICENSE-NOTES.md`: **CC BY 4.0** for documentation, prose,
  annotations, taxonomy, and structure; **GPL-3.0-only** for code and automation scripts (D5).
- The six Markdown views are curated annotated views and are not guaranteed to be one-to-one
  synchronized with the complete BibTeX inventory. No SQLite or other reference database is
  committed.

## Phase status

- **Phases 0–9:** Complete scaffold, wiki corpus, comparative expansion, and SoK working
  draft (`sok/draft.md`). Submission readiness remains open pending final figure preparation
  and remaining primary-source checks in [`status.md`](status.md).
- **Phase 10 is designed, not implemented in this repository.** `automation/design.md`,
  `sources.yaml`, `filtering.md`, and `schema.md` describe the proposed monitoring pipeline.
  Since 2026-12-15 a maintainer-run job outside this repository polls the arXiv searches and
  project release feeds in `sources.yaml` daily and proposes candidates for review; there is no
  in-repository discovery service, state store, or scheduler. Preserve the human approval gate
  (D4) before any candidate reference enters the canonical corpus.
- **Phase 11 is metadata and citation-quality consolidation.** Reconcile remaining DOI, venue,
  page, author, year, and verification gaps across `references/references.bib`, the six
  reference indexes, and their wiki/SoK citations. Treat missing-document notes as leads to
  verify, not as permission to invent metadata.

## Validation & wiki build runbook

Before committing corpus changes, run the dependency-free local validator (requires Node.js):

```sh
node automation/validate-corpus.mjs
git diff --check
```

To generate a GitHub Wiki-compatible directory from `wiki/`:

```sh
node automation/build-wiki.mjs ../wiki-build agentic-os-research/cheri-riscv-notes
```

To republish the GitHub wiki after `wiki/` changes reach `main`, follow "Maintaining the GitHub
wiki" in [`../README.md`](../README.md): clone the wiki repository, clear its pages, generate
into the clone from a tree that matches `main`, commit, and push without force. The push is a
publication step and remains the responsible human's decision.

The GitHub Actions workflow in [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
runs syntax checks on `automation/*.mjs`, validates the corpus, and tests the wiki build on
every push and pull request.

## Guardrails

- Do not publish unverified claims or fabricated citations (`CONTRIBUTING.md`).
- Keep CHERI, CHERI-RISC-V (`RVY`), Arm Morello, CHERIoT, memory tagging (MTE/ADI), and
  trusted execution environments (TEEs, which are a peer of CHERI rather than a component)
  technically precise (D6).
