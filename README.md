# cheri-riscv-notes

> A curated, continuously-updated knowledge base on **CHERI** (Capability Hardware
> Enhanced RISC Instructions), with a deep focus on **CHERI-RISC-V** — built to double as
> the working corpus for an academic **Systematization-of-Knowledge (SoK)** / literature
> review.

CHERI is a hardware–software architecture, developed by the **University of Cambridge
Computer Laboratory** and **SRI International**, that extends conventional ISAs with
*architectural capabilities* to provide fine-grained memory protection and scalable
software compartmentalization. This repository collects the research, engineering
resources, specifications, talks, blogs, papers, and projects around CHERI and organizes
them into a navigable wiki plus a citable reference corpus.

Primary upstream source of truth:
**Cambridge CTSRD group** — https://www.cl.cam.ac.uk/research/security/ctsrd/

## What's here

| Area | Path | Description |
| --- | --- | --- |
| 📚 Wiki | [`wiki/`](wiki/Home.md) | Wiki-structured, cross-linked topic pages and source of truth. |
| 🔖 References | [`references/`](references/) | Complete canonical inventory in `references.bib` plus six curated annotated Markdown views. |
| 🧭 SoK | [`sok/`](sok/) | Taxonomy, research questions, gap analysis, related-work matrix, outline. |
| 🤖 Automation | [`automation/`](automation/) | Design for an agentic pipeline that monitors & filters new material. |
| 🗂️ Meta | [`meta/`](meta/) | Roadmap, living status (incl. missing-docs), decision log, [handoff briefing](meta/handoff.md). |

## Start here

1. **New to CHERI?** → [`wiki/00-Overview.md`](wiki/00-Overview.md)
2. **Here for RISC-V?** → [`wiki/03-CHERI-RISC-V.md`](wiki/03-CHERI-RISC-V.md) *(primary focus)*
3. **Want the papers?** → [`references/papers.md`](references/papers.md)
4. **Want the whole map?** → [`wiki/Home.md`](wiki/Home.md)
5. **Continuing/maintaining this project?** → [`meta/handoff.md`](meta/handoff.md) *(state, runbook, gotchas)*

## Scope & focus

Breadth across the whole CHERI landscape, with depth on **CHERI-RISC-V** R&D: the Sail
formal model, RISC-V soft cores, the LLVM toolchain, CheriBSD, CHERIoT (embedded), formal
verification, security evaluation, and the industry ecosystem (Arm Morello / UKRI Digital
Security by Design, the CHERI Alliance, Codasip, lowRISC, Google).

## Contributing & citation

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Every factual claim is traceable to a citation;
every reference has a stable citekey in [`references/references.bib`](references/references.bib),
the complete canonical inventory. The six categorized Markdown files under `references/` are
curated annotated views, not a guaranteed one-to-one synchronized inventory.

## Maintaining the GitHub wiki

The in-repo [`wiki/`](wiki/Home.md) is the **source of truth**. The
[GitHub wiki](https://github.com/agentic-os-research/cheri-riscv-notes/wiki) is a generated copy
of it. Before committing corpus changes or preparing a GitHub Wiki copy, run the dependency-free
local validator:

```sh
node automation/validate-corpus.mjs
```

To republish after page edits under `wiki/` reach `main`:

```sh
# 1. Clone the wiki repo (its branch is 'master') and clear the old pages, so that pages
#    renamed or removed under wiki/ do not linger.
git clone https://github.com/<owner>/<repo>.wiki.git ../wiki-build
find ../wiki-build -maxdepth 1 -name '*.md' -delete

# 2. Generate the wiki copy (rewrites links for the wiki repo). The owner/repo slug is
#    optional and defaults to agentic-os-research/cheri-riscv-notes.
node automation/build-wiki.mjs ../wiki-build <owner>/<repo>

# 3. Commit and push, naming the main-repo commit the copy was generated from.
src="$(git rev-parse --short HEAD)"
cd ../wiki-build && git add -A && git commit -qm "Publish wiki from main at $src"
git push origin HEAD:master
```

- The generator strips `.md` from intra-wiki links and rewrites cross-directory links (e.g.
  `../references/…`) to absolute links into the main repo's `main` branch, so generate from a
  tree that matches `main`; it also emits `_Sidebar.md` / `_Footer.md`.
- If a hosted Wiki is enabled, it must be **initialized once via the web UI** (Wiki tab →
  *Create the first page* → *Save*) before its repo can be cloned or pushed to.

## Status

This is an actively-built research corpus. See [`meta/status.md`](meta/status.md) for the
current phase, coverage, and the running **missing-documents** list.

## How this was made

This knowledge base was researched and written with AI assistance in GitHub Copilot CLI,
under human direction. Most 2026 maintenance used gpt-5.6-sol; claude-opus-5.5 added the
November and December 2026 references; claude-fable-5.2 published the generated GitHub wiki
in December 2026 and wrote the note on agentic engineering in its introduction; other models,
some unlisted, helped with updates, reviews, and mechanical work. The original corpus
predates these records. No reference enters the bibliography without human approval, and
known metadata and verification gaps are tracked in [`meta/status.md`](meta/status.md).
Human review: partial.

## Disclaimer & license

An independent, community-oriented knowledge base. Original prose and documentation are
licensed under **CC BY 4.0** and code/automation scripts under the **GNU General Public
License, version 3 only (GPL-3.0-only)**; "CHERI", "Morello", "CHERIoT", "RISC-V", and
related marks belong to their respective owners. See [`LICENSE`](LICENSE),
[`LICENSE-CODE`](LICENSE-CODE), and [`LICENSE-NOTES.md`](LICENSE-NOTES.md).
