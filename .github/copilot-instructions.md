# Copilot instructions for `cheri-riscv-notes`

This repository is a CHERI and CHERI-RISC-V knowledge base and SoK corpus maintained as part
of [agentic-os-research](https://github.com/agentic-os-research). [`README.md`](../README.md),
[`CONTRIBUTING.md`](../CONTRIBUTING.md), [`meta/decisions.md`](../meta/decisions.md), and
[`meta/handoff.md`](../meta/handoff.md) remain controlling.

## Validation

Run from the repository root before committing. Stage new files first: the corpus validator
and the diff check see only tracked files.

```sh
for file in automation/*.mjs automation/tests/*.mjs; do node --check "$file"; done
node automation/validate-corpus.mjs
node --test automation/tests/*.test.mjs
wiki_out="$(mktemp -d)"
node automation/build-wiki.mjs "$wiki_out" agentic-os-research/cheri-riscv-notes
rm -rf -- "$wiki_out"
git diff HEAD --check
```

## Rules

- Gate D4 holds: no reference enters `references/references.bib` without the responsible
  human's explicit approval. Discovery output and candidate lists are proposals only.
- Licensing follows D5: original prose, annotations, taxonomy, and structure are CC BY 4.0;
  code and automation scripts are GPL-3.0-only. Start new code files with an SPDX license
  identifier and a copyright line.
- This repository is public. Do not commit workstation paths, private correspondence, or
  internal project-management records.
- Record AI assistance in the README's "How this was made" section: name the models used and
  the human-review status, and call any non-public model `unlisted`.
- Update [`meta/handoff.md`](../meta/handoff.md) when the project state changes.
- Pushing, publication, licensing, and D4 decisions belong to the responsible human. Prepare a
  GitHub wiki update only with `automation/prepare-wiki.mjs`, which stages it without committing
  or pushing; never run the commit or push it prints.
