# Decisions Log (ADR-lite)

Short, dated records of significant project decisions.

## D1 — Wiki-in-repo, GitHub-wiki-compatible
**Decision:** Keep wiki pages under `wiki/` as flat, cross-linked Markdown so the tree works
both in-repo and when pushed to a GitHub wiki. On 2026-12-16 the responsible human enabled the
GitHub wiki, which is published as a generated copy; `wiki/` remains the source of truth.
**Status:** adopted (Phase 0).

## D2 — Canonical bibliography and curated reference views
**Decision:** Treat `references/references.bib` as the complete, durable canonical citation
inventory. Treat the categorized `references/*.md` indexes as durable, curated annotated
views, not one-to-one inventories. For references present in both, keep citekeys and shared
bibliographic metadata synchronized, and keep assigned citekeys stable. Bibliography entries
without an annotated index row are Phase 11 consolidation work. Any SQLite or other
state-store data is optional, rebuildable pipeline state—not authoritative—until a durable
implementation and versioned migrations are committed. **Status:** adopted (supersedes the
Phase 0 database-first wording).

## D3 — RISC-V relevance scoring (0–3)
**Decision:** Score every reference for CHERI-RISC-V relevance to keep the deep-dive focus.
**Status:** adopted (Phase 0).

## D4 — Human gate before `included`
**Decision:** The agentic pipeline may discover, enrich, triage, and propose corpus edits, but
nothing reaches `included` or the checked-in canonical bibliography without human approval, to
protect citation integrity.
**Status:** adopted (Phase 0).

## D5 — Licensing
**Decision:** License original documentation, prose, annotations, taxonomy, and structure under
**CC BY 4.0**, and code/automation scripts under the **GNU General Public License, version 3
only (GPL-3.0-only)** (see [`../LICENSE`](../LICENSE), [`../LICENSE-CODE`](../LICENSE-CODE), and
[`../LICENSE-NOTES.md`](../LICENSE-NOTES.md)). On 2026-12-15 the responsible human chose
GPL-3.0-only for code, replacing the earlier MIT choice.
**Status:** adopted.

## D6 — Architectural correctness guardrails
**Decision:** Maintain conceptual precision: e.g., Confidential Computing is a *peer* of
CHERI, not a component; there is no "software-only CHERI" (it is hardware-based); keep such
distinctions explicit to avoid the modeling errors common in secondary sources.
**Status:** adopted (Phase 0).
