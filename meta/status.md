# Status (living)

_Last updated: **2026-12-16**._

## Current state
- **Phases 0–8: COMPLETE; Phase 9 SoK scaffold: COMPLETE; submission readiness: OPEN** — the
  scaffold, research corpus, CHERI-RISC-V deep dive, comparative expansion, and SoK
  scaffolding/draft are checked in.
- **Checked-in corpus:** **18** wiki Markdown pages, **318** BibTeX entries in
  `references/references.bib` as the complete canonical reference inventory, **6** curated
  annotated reference-view Markdown files, and **7** SoK Markdown files. The six views are not
  guaranteed to be one-to-one synchronized with the BibTeX inventory.
- **Comparative and historical expansion: COMPLETE** — five research sweeps added pages 11–15:
  - **11 Arm-Morello** — Arm-CHERI/Morello deep dive + Morello-vs-CHERI-RISC-V comparison.
  - **12 Capabilities-in-Practice** — Unix fds, Capsicum, Plan 9, ocap, seL4/Fuchsia; caps vs ACLs.
  - **13 Design-Space** — memory tagging (MTE/vMTE, SPARC ADI) first-class, C3, PAC, SFI/Wasm, CFI,
    temporal allocators, DIFC/cap-OS, TEEs-as-peer, speculation frontier.
  - **14 Assurance-Lineage** — Ware→Anderson→BLP→Biba→TCSEC→CC; type enforcement (Boebert→LOCK→DTE→
    SELinux) as the third access-control axis; RBAC/ABAC; covert channels; NCSC/NISSC/DOCKMASTER.
  - **15 Secure-Hardware-Lineage** — historical tagged and capability architectures, including why
    prominent designs did not flourish.
- **Phase 9 SoK scaffold: COMPLETE; submission readiness: OPEN** — `sok/draft.md`, answered
  research questions, gap analysis and agenda, outline, venue notes, taxonomy, and a
  representative related-work matrix are present. The draft uses capabilities,
  ACLs/MAC, and type enforcement as orthogonal access-control paradigms and treats memory tagging as
  a separate design-space axis; the reference expansion includes the *Information Integrity* survey
  (`harley2021integrity`).
- **Phase 10 agentic monitoring pipeline: DESIGN ONLY / UNIMPLEMENTED** — checked-in artifacts cover
  sources, schema, filtering, and orchestration options, but no discovery worker, state store,
  triage flow, exporter, or scheduled pipeline is implemented. `automation/build-wiki.mjs`,
  `automation/prepare-wiki.mjs` and the dependency-free corpus validator are repository
  maintenance tools, not the Phase 10 pipeline.
- **Repository validation: ACTIVE ON `main`** — `automation/validate-corpus.mjs` plus
  `.github/workflows/validate.yml` check local Markdown links, every `Cite`-column citekey and
  every dated inline-code citekey against `references/references.bib`, reject symbolic links,
  non-regular files and control characters, run the automation tests, and test wiki generation
  on every push and pull request. Yearless citekeys cited in prose are not machine-checked.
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
- IBM System/38: the ISCA'81 paper is now verified (`houdek1981system38`) and complemented by
  `berstis1980security` + `soltis1996inside`; the Soltis 1981 *IBM Systems Journal* article
  (`soltis1981architecture`) issue/pages still to reconcile.
- Publisher-deposited DOI metadata confirms the current records for `dennis1966programming`,
  `needham1977cambridge`, and `nagarakatte2014watchdoglite`; it also identified and corrected
  wrong DOI links for `carter1994hardware`, `fabry1974capability`, `hardy1985keykos`,
  `witchel2002mondrian`, `nagarakatte2010cets`, `nagarakatte2012watchdog`,
  `duck2016heap`, `oleksenko2018intel`, and `lampson1971protection`, as well as
  the wrong second author of `nagarakatte2009softbound`.
  These are local proposed corrections awaiting the human citation-review gate before
  integration.
- DOI conflict still to verify: `neumann1972plessey`.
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
  published-version checks for the six `[UNVERIFIED]` venue notes, and surfacing the R ≥ 2
  entries in [`wiki/03-CHERI-RISC-V.md`](../wiki/03-CHERI-RISC-V.md).
- _Found by an AI-assisted static review (2026-12-16); open, and bibliography changes need the
  human citation-review gate (D4):_
  - **Duplicate works:** `watson2020chericcpp` and `watson2020cheri_cc_guide` are the same
    report (UCAM-CL-TR-947, DOI `10.48456/tr-947`); `ctsrd_llvm` and `ctsrd_cheri_llvm` describe
    the same repository with different years and scores. Decide whether to keep one key per
    work, keeping the other key as a documented alias, or record why they are distinct. The
    entry count (318) is therefore not a count of distinct works.
  - **Author fields that BibTeX misrenders:** `kurd2024standard` splits one speaker (Tariq Kurd)
    into two authors; `watson2024cheri_scale` separates surname and given names with `and` and
    people with semicolons; `lemay2021c3` puts every author in one braced name. Other entries
    give surnames only or several people in one braced name; inspect rendered author lists
    against the primary sources.
  - **Publication types:** journal and magazine articles such as `denning1976lattice`,
    `harrison1976protection`, `landwehr1981formal`, `landwehr1994taxonomy` and
    `watson2024cheri_scale` are `@inproceedings` records with the journal in `booktitle`.
  - **Venue status:** ten rows in [`references/papers.md`](../references/papers.md) give only an
    arXiv identifier as the venue; check for published versions before citing them as
    peer-reviewed.
  - **Relevance scores (D3):** `neumann1972plessey`, `collins1974protection`,
    `soltis1981architecture`, `intel1981iapx`, `duck2016heap` and `ctsrd_toolchain` have no
    score in a curated view or in the provisional list above.
  - **Conflicting facts to settle against primary sources:** the CHERIoT MICRO paper year
    (2024 in [`wiki/90-Timeline.md`](../wiki/90-Timeline.md), 2023 in `amar2023cheriot_micro`);
    the year of the 8th ISCA (1980 in `berstis1980security`, 1981 in `houdek1981system38`);
    HDFI's tag width (1 bit per word in [`wiki/13-Design-Space.md`](../wiki/13-Design-Space.md),
    2 bits in `papers.md`); whether the NCSC/NISSC proceedings are fully archived
    (`specs-standards.md` says so; the 18th NISSC is missing, see the NCSC/NISSC sweep below).
  - **Claims that need narrower wording or a primary source:** the MSRC figure in
    [`wiki/00-Overview.md`](../wiki/00-Overview.md) ("two-thirds of serious CVEs"), where
    `joly2020cheri_security` is annotated elsewhere as CHERI mitigating at least two-thirds of
    one year's memory-safety issues; "low single-digit overheads" in
    [`wiki/15-Secure-Hardware-Lineage.md`](../wiki/15-Secure-Hardware-Lineage.md) §7 against
    20–60% (`meignanmasson2026database`) and up to 1.65× (`sun2025sweet_sour`); a Common
    Criteria assessment of CheriBSD/Morello in
    [`wiki/14-Assurance-Lineage.md`](../wiki/14-Assurance-Lineage.md) §7 with no evaluation
    report cited; and "40+ years" of the System/38 lineage cited to a 1996 book.
  - **Taxonomy (decision for the responsible human):** the three access-control paradigms are
    capabilities, ACLs/MAC and type enforcement in `sok/draft.md` and `sok/gap-analysis.md`, but
    capabilities, TE/MAC and RBAC/ABAC in wiki page 14 §11, while `sok/taxonomy.md` Axis G has
    six labels and says each reference receives a tuple that only the representative
    related-work matrix supplies.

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
- **18th NISSC (1995) — complete digital void:** no archived files; `badger1995dte` (DTE-for-UNIX,
  the key TE→SELinux bridge) cannot be fetched online — needs physical/DTIC copy.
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
