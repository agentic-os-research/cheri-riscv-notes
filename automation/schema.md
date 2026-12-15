# Reference Record Schema

Normalized record used by pipeline agents and corpus update tooling. It is not a separate
canonical database schema: the complete, durable source of truth for citation inclusion is
the checked-in `references/references.bib` file. The `references/*.md` indexes are durable,
curated annotated views rather than one-to-one inventories. SQLite or another state store may
mirror these fields, but remains optional, rebuildable pipeline state until a durable
implementation and versioned migrations are committed.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | string (uuid/slug) | yes | Stable internal id. |
| `citekey` | string | yes* | BibTeX citekey `<author><year><word>`; assigned at triage and stable after inclusion. |
| `title` | string | yes | Work title. |
| `authors` | string | — | Semicolon-separated author list. |
| `year` | int | — | Publication year. |
| `type` | enum | yes | paper·talk·video·blog·repo·tool·spec·standard·thesis·book·article. |
| `venue` | string | — | Conference/journal/org/event. |
| `url` | string | yes | Canonical link. |
| `doi` | string | — | DOI if present. |
| `tags` | string | — | Taxonomy tuple + free tags (e.g. `A1,B1,C2,D1,E2;compression`). |
| `topic` | enum | yes | foundations·architecture·riscv·software·formal·security·hardware·industry·cheriot. |
| `riscv_relevance` | int 0–3 | yes | Focus weighting for the RISC-V deep dive. |
| `summary` | string | — | 1–3 sentence annotation. |
| `status` | enum | yes | inbox·reviewed·included. |
| `added_at` | datetime | yes | Ingest timestamp. |

\* `citekey` may be null while `status=inbox`; it is required before `included` and must
remain stable once accepted into the corpus.

## Lifecycle
For automated candidates:
`inbox` (discovered) → `reviewed` (deduped, enriched, scored) → `included` (human-approved
for an update to the canonical citation inventory).

Pipeline status alone does not establish canonical inclusion. Direct edits do not require a
state-store record, but they remain subject to the same human approval requirement and to
metadata synchronization when an entry is present in both BibTeX and a curated view.

## Corpus mapping
- An approved `status=included` record proposes an entry in `references/references.bib`.
- When a reference is selected for a curated `references/*.md` view, the record may also
  propose an annotated entry or update there.
- `references/references.bib` determines canonical citation inclusion, whether its change was
  prepared manually or by tooling.
- For references present in both, citekeys and shared bibliographic metadata must remain
  synchronized.
- Bibliography entries without an annotated index row are Phase 11 consolidation work.
- `riscv_relevance>=2` → surfaced in [`wiki/03-CHERI-RISC-V.md`](../wiki/03-CHERI-RISC-V.md).
