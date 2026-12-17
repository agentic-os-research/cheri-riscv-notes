# Contributing to cheri-riscv-notes

This repo is a research knowledge base. Contributions should keep it **accurate, citable,
and navigable**.

## Golden rules

1. **Cite everything.** Every non-obvious factual claim must reference an entry in
   [`references/references.bib`](references/references.bib) by its citekey in inline code, e.g.
   `watson2015cheri`.
2. **No fabricated sources.** If you cannot verify a source, mark it `[UNVERIFIED]` and add
   it to the missing-docs list in [`meta/status.md`](meta/status.md) rather than asserting it.
3. **Score RISC-V relevance.** For each reference, note relevance to CHERI-RISC-V on a 0–3
   scale (0 = general CHERI, 3 = RISC-V-specific).
4. **Neutral, scholarly tone.** Attribute claims; flag disputed or uncertain points.
5. **Prefer primary sources.** Cambridge/SRI tech reports, ISA specs, and peer-reviewed
   papers over secondary summaries.

## Citekey convention

`<firstauthorlastname><year><firstsignificantword>`, lowercase, e.g.
`woodruff2014capability`, `watson2015cheri`, `davis2019cheriabi`. Keep them stable. Undated
sources (repositories, specifications, web pages) use lowercase words joined by underscores,
e.g. `riscv_cheri_spec`, so that the validator can recognise them in prose; `cheriotisa`
predates this rule. Keys use only lowercase letters, digits and underscores. If two entries turn
out to describe the same work, keep one and list the other key in its biblatex `ids` field, so
that existing citations still resolve.

## Reference types

`paper | talk | video | blog | repo | tool | spec | standard | thesis | book | article`

## Canonical citation inventory and curated views

[`references/references.bib`](references/references.bib) is the complete, durable, checked-in
canonical citation inventory. The categorized [`references/*.md`](references/) indexes are
durable, curated annotated views and are not required to contain every BibTeX key. For
references present in both, keep citekeys and shared bibliographic metadata synchronized.
Bibliography entries without an annotated index row are Phase 11 consolidation work.
Automation may propose changes, but any SQLite or other state store is optional, rebuildable
pipeline state—not authoritative—until a durable implementation and versioned migrations are
committed.

## Wiki page conventions

- One topic per page; link liberally to sibling pages and to references.
- Start each page with a 2–3 sentence abstract and a "Key references" box.
- Use relative links so the tree works both in-repo and as a GitHub wiki.

## Adding a reference

1. Add a BibTeX entry to `references/references.bib`.
2. If the reference is selected for a curated view, add an annotated entry with the same
   citekey to the relevant `references/*.md` file.
3. For references present in both, keep existing citekeys stable and make shared metadata
   corrections in both files in the same change.
4. Treat existing bibliography entries without an annotated index row as Phase 11
   consolidation work rather than an invalid citation.
5. Obtain human approval before a reference change is accepted into the canonical inventory;
   automation must not merge unreviewed reference changes.
6. (Optional) Record the item in automation pipeline state per
   [`automation/schema.md`](automation/schema.md).

## Workflow

- Small, focused commits with descriptive messages.
- Update [`meta/status.md`](meta/status.md) when you close out a phase or find a gap.
- Run `node automation/validate-corpus.mjs` before committing. It checks local links, every
  citekey in a table `Cite` column, and every inline-code token shaped like a citekey, dated
  (`watson2015cheri`) or yearless with an underscore (`riscv_cheri_spec`), against the
  bibliography's keys and `ids` aliases. It also rejects BibTeX records it cannot parse,
  bibliography keys of any other shape, and a DOI shared by two entries. Ordinary code shaped
  like a yearless key, such as `intptr_t`, must be listed with the files where it may appear in
  `NOT_CITEKEYS` in `automation/validate-corpus.mjs`. Keep tables with a `Cite` column at the
  top level or in a block quote (indented at most three columns); the validator rejects `Cite`
  tables it cannot check, such as ones indented as code, so use a fenced code block for
  examples. Start HTML blocks at the left margin: the validator treats a less indented line
  after an indented HTML block as Markdown again, so it checks rather than skips a table there.
  In `wiki/` pages, link other pages as `NN-Page.md[#anchor]` and other repository files as
  `../path`, the forms the generated GitHub wiki supports.
