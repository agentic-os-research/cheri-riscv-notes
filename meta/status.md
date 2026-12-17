# Status (living)

_Last updated: **2026-12-16**._

## Current state
- **Phases 0–8: COMPLETE; Phase 9 SoK scaffold: COMPLETE; submission readiness: OPEN** — the
  scaffold, research corpus, CHERI-RISC-V deep dive, comparative expansion, and SoK
  scaffolding/draft are checked in.
- **Checked-in corpus:** **18** wiki Markdown pages, **316** BibTeX entries in
  `references/references.bib` as the complete canonical reference inventory, **6** curated
  annotated reference-view Markdown files, and **7** SoK Markdown files. The six views are not
  guaranteed to be one-to-one synchronized with the BibTeX inventory.
- **Comparative and historical expansion: COMPLETE** — five research sweeps added pages 11–15:
  - **11 Arm-Morello** — Arm-CHERI/Morello deep dive + Morello-vs-CHERI-RISC-V comparison.
  - **12 Capabilities-in-Practice** — Unix fds, Capsicum, Plan 9, ocap, seL4/Fuchsia; caps vs ACLs.
  - **13 Design-Space** — memory tagging (MTE/vMTE, SPARC ADI) first-class, C3, PAC, SFI/Wasm, CFI,
    temporal allocators, DIFC/cap-OS, TEEs-as-peer, speculation frontier.
  - **14 Assurance-Lineage** — Ware→Anderson→BLP→Biba→TCSEC→CC; type enforcement (Boebert→LOCK→DTE→
    SELinux) as non-lattice mandatory policy; RBAC/ABAC; covert channels; NCSC/NISSC/DOCKMASTER.
  - **15 Secure-Hardware-Lineage** — historical tagged and capability architectures, including why
    prominent designs did not flourish.
- **Phase 9 SoK scaffold: COMPLETE; submission readiness: OPEN** — `sok/draft.md`, answered
  research questions, gap analysis and agenda, outline, venue notes, taxonomy, and a
  representative related-work matrix are present. The draft distinguishes three
  complementary access-control paradigms (capabilities, ACLs, and mandatory policy: lattice MAC and
  type enforcement), with RBAC/ABAC as a policy-administration layer, and treats memory tagging as
  a separate design-space axis; the reference expansion includes the *Information Integrity* survey
  (`harley2021integrity`).
- **Phase 10 agentic monitoring pipeline: DESIGN ONLY / UNIMPLEMENTED** — checked-in artifacts cover
  sources, schema, filtering, and orchestration options, but no discovery worker, state store,
  triage flow, exporter, or scheduled pipeline is implemented. `automation/build-wiki.mjs`,
  `automation/prepare-wiki.mjs` and the dependency-free corpus validator are repository
  maintenance tools, not the Phase 10 pipeline.
- **Repository validation: ACTIVE ON `main`** — `automation/validate-corpus.mjs` plus
  `.github/workflows/validate.yml` check local Markdown links, every `Cite`-column citekey, and
  every inline-code token shaped like a citekey (dated, or yearless with an underscore) against the
  entry keys and biblatex `ids` aliases of `references/references.bib`; check bibliography key
  shapes and reject a DOI shared by two entries; reject symbolic links, non-regular files and
  control characters; run the automation tests; and test wiki generation on every push and pull
  request. Only `cheriotisa`, the one yearless key without an underscore, is not machine-checked
  in prose.
- **Phase 11 metadata/citation-quality consolidation: OPEN** — this phase is now scoped to resolving
  DOI, venue, pagination, primary-source URL, annotation, and cross-index consistency issues in the
  existing corpus, rather than creating the bibliography.

## Coverage snapshot
| Area | Wiki page | State |
| --- | --- | --- |
| Home/navigation | Home | **present** |
| Overview | 00 | **populated (cited)** |
| Foundations | 01 | **populated (cited)** |
| Architecture | 02 | **populated (cited)** |
| CHERI-RISC-V ⭐ | 03 | **populated (cited)** |
| Software | 04 | **populated (cited)** |
| Formal | 05 | **populated (cited)** |
| Security | 06 | **populated (cited)** |
| Hardware | 07 | **populated (cited)** |
| Industry | 08 | **populated (cited)** |
| CHERIoT | 09 | **populated (cited)** |
| Glossary | 10 | **expanded with comparative and secure-hardware terms** |
| Arm-Morello | 11 | **populated (cited)** |
| Capabilities-in-Practice | 12 | **populated (cited)** |
| Design-Space | 13 | **populated (cited)** |
| Assurance-Lineage | 14 | **populated (cited)** |
| Secure-Hardware-Lineage | 15 | **populated (cited)** |
| Timeline | 90 | **cited** |

## Missing / not-yet-retrieved documents
> Living list per project convention. Grouped by phase/sweep; no numeric total is asserted because
> entries vary between missing documents, unresolved metadata fields, and known evidence gaps.

**Foundations (Phase 1) — DOI/metadata to confirm before submission:**
- IBM System/38: `houdek1981system38` (8th ISCA, 1981) and `berstis1980security` (7th ISCA, 1980)
  are verified and complemented by `soltis1996inside`. _Phase 11 (2026-12-16):_ no record of the
  Soltis 1981 article (`soltis1981architecture`) was found in Crossref and its DOI does not
  resolve; the entry is marked **UNVERIFIED / do not cite**, and the wiki cites the verified
  sources instead.
- Publisher-deposited DOI metadata confirms the current records for `dennis1966programming`,
  `needham1977cambridge`, and `nagarakatte2014watchdoglite`; it also identified and corrected
  wrong DOI links for `carter1994hardware`, `fabry1974capability`, `hardy1985keykos`,
  `witchel2002mondrian`, `nagarakatte2010cets`, `nagarakatte2012watchdog`,
  `duck2016heap`, `oleksenko2018intel`, and `lampson1971protection`, as well as
  the wrong second author of `nagarakatte2009softbound`.
  _Resolved:_ these corrections are in `references/references.bib`, and the Phase 11 Crossref
  re-check (2026-12-16) found no remaining mismatch.
- _Resolved (Phase 11, 2026-12-16):_ no record of `neumann1972plessey` was found in Crossref and
  its DOI does not resolve; the entry is marked **UNVERIFIED / do not cite**, and the Plessey
  System 250 claims now cite Levy's survey (`levy1984capability`, chapter 4).
- `collins1974protection` — the DOI registry associates the indexed title with a Graham
  1967/1968 paper rather than the claimed Collins 1974 source. The record has no DOI and is
  marked **UNVERIFIED / do not cite** pending primary-source verification; the Plessey wiki
  claim no longer relies on it.
- Not-yet-added but in-scope: CapROS (Landau 2006), Coyotos (Shapiro 2007),
  Wulf et al. *HYDRA/C.mmp* book (1981).

**Architecture (Phase 2):**
- _Resolved (2026-10-20):_ CHERI ISA tech reports **v6 and earlier** are now catalogued (`watson2017isav6` `UCAM-CL-TR-907`, `watson2016isav5` `TR-891`, `watson2015isav4` `TR-876`, `watson2014isav3` `TR-864`, `watson2014isav1` `TR-850`), along with Cambridge PhD dissertations (`woodruff2014risc`, `joannou2019high`, `richardson2020complete`, `xia2021capability`, `gutstein2022memory`, `almatary2022cheri`, `memarian2023cerberus`, `rugg2023efficient`).

**Secure-hardware lineage sweep (page 15):**
- **Elbrus-1/2** (Babayan/ITMiVT) primary architecture paper — Soviet Burroughs-influenced tagged
  secure architecture; not indexed in DBLP, no verifiable primary citation yet (covered in wiki/15
  prose only).
- Verified public PDF/URL for the **iAPX 432 GDP Architecture Reference Manual** (`intel1981iapx`
  is catalogued but lacks a confirmed online copy; low priority — Organick 1983 + Colwell
  post-mortems cover the 432).

**CHERI-RISC-V (Phase 3):**
- _Resolved (2026-10-20):_ CheriFreeRTOS public repo (`ctsrd_freertos`, `CTSRD-CHERI/FreeRTOS-Mirror` `cheri` branch `cb71253`), `CTSRD-CHERI/RVBS` status (`ctsrd_rvbs`, commit `36faa68`, BSV RV32/64IMC+Sv32/PMP spec with CHERI listed as TODO), and `lowRISC/cva6-cheri` default branch SHA (`0c7b3ad`, plus `cheribuild` branch `cva6-rvy-0910`) are now documented.
- (Confirmed absent: no CHERI Rocket/BOOM core.)

**Formal (Phase 5):**
- _Resolved (2026-10-20):_ Zaliva et al., *Formal Mechanised Semantics of CHERI C* (ASPLOS 2024, `zaliva2024formal`, DOI `10.1145/3617232.3624859`) and the Cerise JACM extended version (`georges2024cerise_jacm`, J. ACM 71(1), Feb 2024, DOI `10.1145/3623510`) are now catalogued alongside RTL verification (`duqueanton2024vericheri`, `ploix2025comprehensive`, `rosemeyer2025formal`) and attestation logic (`rousseau2026cerisier`).

**Industry (Phase 7):**
- _Resolved (2026-10-20):_ SCI ICENI first silicon availability is confirmed (Mar 2026, `cheriot_first_silicon2026`), Codasip X730 empirical evaluation is catalogued (`gao2026efficient`), and the UKRI CHERI Research Centre (`ukri2025cheri_centre`) and CHERI Alliance Q1 2026 ecosystem assessment (`cheri_alliance2026assessment`) are recorded.
- Still open: CHERI Alliance exact pre-launch formation date; DSbD TAP/Digital Catapult individual cohort reports.

**CHERIoT (Phase 8):**
- _Resolved (2026-10-20):_ CHERIoT RTOS **SOSP 2025** paper (`amar2025cheriot_rtos`, DOI `10.1145/3731569.3764844`), CHERIoT ISA v1.0 release (`cheriotisa`), RV32E-vs-RV32IMAC base profiles, and `cheriot-kudu` purpose (`cheriot_kudu`, configurable 4/5/6-stage dual-issue RV32IMAC+CHERIoT MCU core) are now catalogued.

**Metadata / citation quality (Phase 11):**
- _Resolved (2026-10-20):_ `joannou2024testrig` DOI (`10.1109/MDAT.2023.3262741`, pp. 40–49) and publisher-deposited DOIs/page ranges for `xia2019cherivoke` (`10.1145/3352460.3358288`, pp. 545–557) and `filardo2020cornucopia` (`10.1109/SP40000.2020.00098`, pp. 608–625) are verified and updated.
- _Added (2026-12-16):_ 15 discovery candidates approved by the responsible human under gate D4
  are in a dated block at the end of `references/references.bib`. claude-opus-5.5 (GitHub
  Copilot CLI) checked their metadata against arXiv and, for `bramley2023allocator` and
  `park2023cheric`, Crossref; claude-fable-5.2 repeated both checks the same day (titles, author
  lists, dates, arXiv categories and comments, DOIs, venues, and pages) and found no
  discrepancies; human review of the entries is pending. Provisional CHERI-RISC-V
  relevance, AI-assigned from abstracts and full text and calibrated to existing curated rows:
  **3** `almatary2022compartos`, `schmitz2026gem5`, `schreyer2026fault`; **2**
  `chen2026retrofitting`; **1** `alhindi2025chericake`, `bramley2023allocator`,
  `elkorashy2020capableptrs`, `ferraro2025network`, `huyghebaert2020uninitialized`,
  `kressel2023tradeoffs`, `lowther2023bytecode`, `park2023cheric`, `ruchlejmer2024rewind`,
  `yu2023capstone`; **0** `safronov2024iot`. Still open: topical placement, curated-view rows,
  the two remaining `[UNVERIFIED]` notes (`ruchlejmer2024rewind` and `schreyer2026fault`, both
  describing Master's theses; the other four now cite their published versions), and surfacing the R ≥ 2
  entries in [`wiki/03-CHERI-RISC-V.md`](../wiki/03-CHERI-RISC-V.md).
- _Resolved (2026-12-16): corrections from the AI-assisted static review of the same day. The
  responsible human delegated the D4 judgement for these corrections; human review of the result
  is pending._
  - **Bibliography checked against Crossref and DataCite.** Every DOI was resolved: 19 pointed
    to unrelated works and 5 were not registered. 85 entries were corrected (DOIs, titles,
    authors, venues, pages, years and entry types); 44 author lists that gave only surnames now
    give given names or initials; and eight entries now cite their published versions
    (`guzairov2026security`, `wang2026poisoncap`, `song2026scheri`, `ferraro2025network`,
    `kressel2023tradeoffs`, `safronov2024iot`, `tiktag2024` at IEEE S&P 2025 and
    `yu2023capstone` at USENIX Security 2023). `georges2021cerise` now describes its POPL 2021
    paper, *Efficient and Provable Local Capability Revocation using Uninitialized
    Capabilities*; the Cerise program logic is `georges2024cerise_jacm`. `badger1995dte`,
    *Practical Domain and Type Enforcement for UNIX*, is the IEEE S&P 1995 paper (DOI
    `10.1109/SECPRI.1995.398923`), not an 18th NISSC paper. `berstis1980security` and
    `houdek1981system38` appeared at different ISCAs (7th, 1980; 8th, 1981).
  - **Duplicate works merged.** `watson2020cheri_cc_guide` is now a biblatex `ids` alias of
    `watson2020chericcpp`, and `ctsrd_cheri_llvm` of `ctsrd_llvm`, so the old keys still
    resolve; the bibliography holds 316 entries (318 before), and the curated views list each
    merged work once with one relevance score.
  - **Claims corrected.** The MSRC figures (`joly2020cheri_security`, a retrospective estimate:
    about 31% of the vulnerabilities reported to MSRC in 2019 with CheriBSD's defaults, which the
    detailed count gives as 204 of 655 memory-safety cases; over 43% with stack and heap
    initialisation; at least 67% in a scenario where Cornucopia-style temporal safety stopped 80%
    of use-after-free bugs) in wiki pages 00, 06 and 15, `sok/draft.md`, `sok/research-questions.md`
    and `references/blogs-articles.md`; Morello overheads in wiki pages 11 and 15, the SoK draft,
    research questions and gap analysis, and `references/papers.md` (negligible to ~165% for
    purecap versus hybrid code on SPEC CPU2017, not 1.65×); the Common Criteria and NCSC/NISSC
    archive statements in wiki 14 and `references/specs-standards.md`; the System/38 "40+ years"
    claim; the CHERIoT MICRO year in the timeline; HDFI's 1-bit tag in `references/papers.md`; and
    the MTE blog series' author and part count.
  - **Taxonomy decided.** Three complementary paradigms, capabilities (G1), ACLs (G2) and
    mandatory policy (lattice MAC G3 and type enforcement G4), with RBAC/ABAC (G5/G6) as a
    policy-administration layer; aligned across `sok/draft.md`, `sok/gap-analysis.md`,
    `sok/taxonomy.md`, `sok/outline.md`, wiki pages 10 and 14, and `references/papers.md`.
    Taxonomy tuples are stated to cover only the related-work matrix.
  - **Citation markup decided.** No markup migration: the validator now recognises yearless
    citekeys that contain an underscore (every yearless key except `cheriotisa`) and checks key
    shapes, `ids` aliases and duplicate DOIs; see [`CONTRIBUTING.md`](../CONTRIBUTING.md).
- _Still open after the Phase 11 pass of 2026-12-16:_
  - **Surname-only author lists:** 38 entries, mostly NCSC/NISSC papers and venues without
    registered DOIs, plus `sok_eternal_war2013`, still list surnames only; complete them from the
    primary sources.
  - **Published versions:** Crossref finds no published version of `riedel2025area`,
    `doku2025capio`, `ploix2025comprehensive`, `wang2026cherid`, `gulmez2026fresco`,
    `gulmez2026prism` or `wang2026reincarnate`. Some venues, USENIX among them, register no
    DOIs, so check venue sites before citing these as peer-reviewed.
  - **Unverifiable records:** `neumann1972plessey`, `soltis1981architecture` and
    `collins1974protection` remain in the bibliography marked UNVERIFIED and are not cited.
  - **Relevance scores (D3):** `neumann1972plessey`, `collins1974protection`,
    `soltis1981architecture`, `intel1981iapx`, `duck2016heap` and `ctsrd_toolchain` have no
    score in a curated view or in the provisional list above.

**Arm-Morello comparative sweep:**
- Arm+Google "Morello for Android" whitepaper — no standalone doc; only Arm Community blog + Linaro video.
- Dedicated CHERI-RISC-V-vs-Morello *encoding* comparison paper — none exists (distributed across
  TR-951, TR-987, `sewell2021formal_arch`).
- Transient-execution / Meltdown-CF attacks on **real Morello silicon** — unstudied publicly
  (existing work uses CHERI-Toooba on RISC-V FPGA).
- DSbD Mid-Term report 2023 full text — not yet extracted.

**Capabilities-in-practice sweep:**
- Peer-reviewed SoK comparing capabilities vs ACLs vs RBAC with POLA/ambient-authority framing — none
  single-source; synthesise `miller2003capmyths` + `hardy1988confused` + `levy1984capability`.
- Peer-reviewed paper on Linux **Landlock** or OpenBSD **pledge/unveil** — none (docs/talks only).
- Peer-reviewed Google **Caja** paper — not located (may be workshop).
- CHERI + **seL4** joint positioning paper — experimental `CHERI-seL4` / `CHERI-Microkit` release and RFC are now catalogued (`cheri_sel4`), but no peer-reviewed paper exists yet.

**Design-space / pathways sweep:**
- **vMTE** formal citation — *not* a canonical Arm feature name (informal shorthand for MTE in
  virtualized/guest-VM envs); arXiv:2112.12406 suggested but **UNVERIFIED**.
- gVisor "Process Kernel" paper (USENIX ATC 2020) — USENIX page 404s; authorship uncertain; not staged.
- "Understanding Fuchsia Security" (arXiv:2108.04183) — not verified; using fuchsia.dev docs instead.

**Historical government/standards sweep:**
- Bell-LaPadula MTR-2547 **Vol II** DTIC accession — conflicting (AD0771543 vs AD0770553); DTIC
  rate-limited. Vol I (AD0770768) and 1976 MTR-2997 (ADA023588) confirmed.
- **CSC-STD-001-83** (original 1983 Orange Book) open-access URL — existence verified, stable URL
  uncertain; 1985 DoD 5200.28-STD text confirmed.
- Karger-Schell 1974 archive.org mirror 404s; DTIC ADA003326 / NIST karg74.pdf are the working cites.

**NCSC/NISSC proceedings sweep:**
- _Resolved (2026-12-16):_ NIST CSRC hosts Volume 1 of the 18th NISSC (1995) proceedings and
  lists Volume 2 as not available
  (<https://csrc.nist.gov/pubs/conference/1995/10/10/proceedings-of-the-18th-nissc-1995/final>);
  `badger1995dte` is the IEEE S&P 1995 paper, so no corpus claim depends on Volume 2.
- 7th DoD/NBS CSC (1984) ToC — `hardy1984ksos` etc. rest on a single web-search ToC; verify vs 22 MB PDF.
- `gnosis1980seminar` (3rd DoD Seminar, 1980) exact title/authors/pages — needs the scanned 7 MB PDF.

## Open decisions
1. **Automation orchestration tech** — choose an implementation approach if Phase 10 is activated
   (see [../automation/design.md](../automation/design.md)).

## Publishing & provenance
- **Repository:** [`agentic-os-research/cheri-riscv-notes`](https://github.com/agentic-os-research/cheri-riscv-notes),
  with `main` as the default branch.
- **License:** original prose, annotations, taxonomy, and structure are licensed under
  **CC BY 4.0**, and code/automation scripts under **GPL-3.0-only** (see
  [`../LICENSE`](../LICENSE), [`../LICENSE-CODE`](../LICENSE-CODE),
  [`../LICENSE-NOTES.md`](../LICENSE-NOTES.md), and [decisions.md](decisions.md) D5).
- **Wiki:** the in-repo [`wiki/`](../wiki/) tree is the source of truth. The
  [GitHub wiki](https://github.com/agentic-os-research/cheri-riscv-notes/wiki) is a copy generated
  by `automation/build-wiki.mjs`, published since 2026-12-16 (18 pages plus sidebar and footer).
  Each publication commit in the wiki repository names the `main` commit it was generated from.
  Republish after `wiki/` changes reach `main`, following
  "Maintaining the GitHub wiki" in [`../README.md`](../README.md).
