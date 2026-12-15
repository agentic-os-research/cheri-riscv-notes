# Agentic Monitoring & Filtering — Design

Goal: keep this corpus current **at scale** by having agents continuously discover, filter,
deduplicate, and file new CHERI / CHERI-RISC-V material into the repo with minimal human
toil, while preserving citation quality.

## Pipeline (discover → filter → enrich → triage → file)

```
        ┌─────────────┐   ┌──────────────┐   ┌───────────────┐   ┌────────────┐   ┌──────────┐
sources │  DISCOVER   │→→ │   FILTER     │→→ │    ENRICH     │→→ │   TRIAGE   │→→ │   FILE   │
(yaml)  │ poll feeds  │   │ relevance +  │   │ metadata,     │   │ human/agent│   │ bib/views│
        │ (arXiv, GH, │   │ dedup corpus │   │ citekey, tags,│   │ approve →  │   │ + wiki   │
        │ RSS, confs) │   │              │   │ RISC-V score  │   │ status     │   │ update   │
        └─────────────┘   └──────────────┘   └───────────────┘   └────────────┘   └──────────┘
                                   │
                                   ▼
                         optional pipeline state
                         inbox → reviewed → included
```

## Components
- **Sources manifest** — [`sources.yaml`](sources.yaml): the feeds to poll and their queries.
- **Record schema** — [`schema.md`](schema.md): the normalized contract for pipeline records
  and proposed corpus updates.
- **Filtering rules** — [`filtering.md`](filtering.md): relevance scoring, dedup, RISC-V
  weighting, spam/noise rejection.
- **Canonical citation inventory** — checked-in `references/references.bib`, which completely
  determines canonical citation inclusion and keeps existing citekeys stable.
- **Curated reference views** — categorized `references/*.md` indexes are durable annotated
  views, not one-to-one inventories. For entries present in both, citekeys and shared metadata
  stay synchronized. Bibliography entries without an annotated row are Phase 11 consolidation
  work.
- **State store** — an optional SQLite (or later Postgres) queue/cache for lifecycle and run
  metadata. Until a durable implementation and versioned migrations are committed, it is
  rebuildable pipeline state, not a source of truth.
- **Corpus update tooling** — emits proposed BibTeX edits and, when an entry is present in a
  curated view, corresponding metadata edits there. Hand-edited and tool-generated changes
  follow the same human review gate; the merged checked-in bibliography determines canonical
  citation inclusion.

## Agent roles (proposed)
- **Scout** — polls each source in `sources.yaml`, emits candidate items.
- **Librarian** — dedups against the canonical citation inventory and optional working state,
  assigns citekeys, and extracts metadata (DOI, authors).
- **Appraiser** — scores relevance + RISC-V focus (0–3), tags with taxonomy tuple.
- **Editor** — proposes wiki-page insertions/annotations; opens a PR for human review.
- **Curator (human-in-loop)** — approves or rejects proposed corpus changes; sets `included`
  when pipeline state is in use.

## Cadence
- arXiv/GitHub: daily. Conferences/blogs: weekly. Full re-index: monthly.

## Orchestration options (to evaluate — Phase 10)
- GitHub Actions (scheduled) + a small worker; or an agent framework (e.g. LangGraph / a
  custom Copilot-CLI scheduled prompt) driving the roles above; or a lightweight cron+script.
- Human gate before anything reaches `included` or is merged into the checked-in canonical
  citation inventory, to preserve trust.

## Anti-goals
- No auto-publishing unverified claims. No fabricated citations. No unbounded crawling.
