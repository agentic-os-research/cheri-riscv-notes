# cheri-riscv-notes

> A curated, continuously-updated knowledge base on **CHERI** (Capability Hardware
> Enhanced RISC Instructions), with a deep focus on **CHERI-RISC-V** — built to double as
> the working corpus for an academic **Systematization-of-Knowledge (SoK)** / literature
> review.

**Disclaimer:** This repository is **independently developed** as part of
[agentic-os-research](https://github.com/agentic-os-research). It is **not an official
resource** of the CHERI project (University of Cambridge / SRI International), RISC-V
International, the CHERI Alliance, or any other upstream organization or vendor, and is not
affiliated with or endorsed by them.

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

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Factual claims are meant to be traceable to a
citation; known exceptions, such as claims still awaiting a primary source, are tracked in
[`meta/status.md`](meta/status.md). Every reference has a stable citekey in
[`references/references.bib`](references/references.bib), the complete canonical inventory.
The six categorized Markdown files under `references/` are curated annotated views, not a
guaranteed one-to-one synchronized inventory.

## Maintaining the GitHub wiki

The in-repo [`wiki/`](wiki/Home.md) is the **source of truth**. The
[GitHub wiki](https://github.com/agentic-os-research/cheri-riscv-notes/wiki) is a generated copy
of it. Before committing corpus changes, run the dependency-free checks (Node.js and Git):

```sh
node automation/validate-corpus.mjs
node --test automation/tests/*.test.mjs
```

To preview the generated copy from your working tree, generate into a new directory. Tracked
and staged pages are used; untracked pages, symbolic links and other non-regular files are
rejected.

```sh
node automation/build-wiki.mjs "$(mktemp -d)/wiki"
```

To republish after page edits under `wiki/` reach `main`, prepare the update from the exact
published commit, from a checkout of this repository with no uncommitted tracked changes:

```sh
git fetch origin
node automation/prepare-wiki.mjs "$(git rev-parse origin/main)"
```

The helper checks that the commit is the current tip of `main` on GitHub, clones that commit
into a new temporary directory and continues with that commit's own copy of the helper. It
validates and generates the wiki there, clones the wiki repository next to it, and refuses
symbolic links and files other than top-level `.md` pages. It then replaces the pages, removes
pages deleted from `wiki/`, and stages exactly the generated files. While preparing, Git runs
without your system or global configuration and without hooks, so cloning and checking out
cannot run hooks, filters or other commands from your Git configuration or from the cloned
repositories (they must be readable without credentials). The helper does run the validator and
generator of the commit being published, so publish only a reviewed commit on `main`. It then
checks that, with your own Git configuration, `git push origin` from the wiki clone would reach
exactly one URL, the expected wiki repository (it refuses a remote group, remote helper or
custom receive-pack configured for `origin`), and prints the staged diff and shell-quoted
commit and `push origin` commands. It **never commits or pushes**. Publication is the
responsible human's decision: review the staged diff before running those commands. On any
failure the temporary directory is removed and nothing else is changed.

- The generator strips `.md` from intra-wiki links (`NN-Page.md#anchor` → `NN-Page#anchor`) and
  rewrites cross-directory links (`../references/…`) to absolute links into the main repo's
  `main` branch; the validator rejects other local link forms in `wiki/` pages. It also emits
  `_Sidebar.md` / `_Footer.md`.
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
some unlisted, helped with updates, reviews, and mechanical work. In December 2026, after an
AI-assisted static review of the repository, claude-opus-5.5 hardened the validation and
wiki-publication tooling and corrected internal inconsistencies in the SoK and wiki; an
unlisted model reviewed those changes. claude-opus-5.5 then checked every bibliography DOI
against Crossref and DataCite, corrected the entries and the claims that depended on them,
merged two duplicate entries, settled the access-control taxonomy, and extended the citation
checks; gpt-6.2-sol reviewed that work. An unlisted model added the independent-development
disclaimers to this README and the wiki landing page. The original corpus predates these
records. No reference enters the bibliography without human approval, and known metadata and
verification gaps are tracked in [`meta/status.md`](meta/status.md). Human review: partial.

## Disclaimer & license

This is an independently developed, community-oriented knowledge base. It is **not an
official resource** of the CHERI project (University of Cambridge / SRI International),
RISC-V International, the CHERI Alliance, or any other upstream organization or vendor, and
is not affiliated with or endorsed by them. Original prose and documentation are licensed
under **CC BY 4.0** and code/automation scripts under the **GNU General Public License,
version 3 only (GPL-3.0-only)**; "CHERI", "Morello", "CHERIoT", "RISC-V", and related
marks belong to their respective owners. See [`LICENSE`](LICENSE),
[`LICENSE-CODE`](LICENSE-CODE), and [`LICENSE-NOTES.md`](LICENSE-NOTES.md).
