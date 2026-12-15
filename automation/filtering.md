# Filtering & Scoring Rules

How the pipeline decides what is relevant, novel, and RISC-V-focused. Deterministic rules
first (cheap), agent judgment second (for borderline items).

## 1. Relevance gate (is it about CHERI?)
- INCLUDE if it mentions CHERI capabilities, tagged memory + capabilities, CheriBSD, Morello,
  CHERIoT, CHERI-RISC-V, or named CHERI artifacts (Sail-CHERI, CHERIvoke, Cornucopia, etc.).
- REJECT common false positives: "Cheri" as a person/place name; unrelated "capability"
  usage; MISRA/other acronyms colliding with CHERI.

## 2. Dedup
- Match on DOI, then normalized title + first author + year, then URL canonicalization.
- Prefer the most authoritative version (published > preprint > blog summary) but keep links
  to alternates in `summary`.

## 3. RISC-V relevance score (0–3)
- 3 = specifically about CHERI-RISC-V ISA/core/toolchain/model.
- 2 = substantial RISC-V content or evaluation.
- 1 = CHERI-general but portable to RISC-V.
- 0 = other ISA (MIPS/Arm) or ISA-agnostic with no RISC-V bearing.

## 4. Quality / trust tiers
- T1 primary (Cambridge/SRI tech reports, ISA specs, peer-reviewed papers, official repos).
- T2 secondary (vendor blogs, conference talks, reputable press).
- T3 tertiary (community posts) — allowed but flagged; never sole source for a claim.

## 5. Taxonomy tagging
- Assign the [`taxonomy.md`](../sok/taxonomy.md) tuple `A?,B?,C?,D?,E?`.

## 6. Noise control
- Rate-limit per source; cap daily new items; quarantine low-confidence items in `inbox`.
- Never auto-promote to `included`; require the human/curator gate.
