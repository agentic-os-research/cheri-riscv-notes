# Related-Work Matrix

Maps representative works against the research questions and
[taxonomy](taxonomy.md) axes. This is a selected evidence map, not a classification
of all 318 entries (at commit `87e6266`) in the canonical
[`references.bib`](../references/references.bib).
Codes A-D describe layer, property, CHERI instantiation, and evidence type; F and G
describe comparative mechanism and access-control paradigm. `-` means an axis does
not apply or is not yet established. In particular, a non-CHERI comparator has no
Axis-C *CHERI* instantiation even when it runs on RISC-V. `R` is the 0-3 RISC-V
relevance score from a curated reference view; `-` means the canonical entry has
not been scored in a view. Axis E (artifact maturity) needs separate assessment
and is not inferred from a paper's publication year.

| Cite | Year | A | B | C | D | F | G | RQs | R | Contribution / evidence boundary |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `woodruff2014cheri` | 2014 | A1 | B1/B3 | C1 | D1 | F1 | G1 | 1, 4 | 0 | Introduces bounded, tagged capabilities in a RISC architecture. |
| `watson2015cheri` | 2015 | A1 | B4 | C1 | D3 | F1 | G1 | 1, 4 | 0 | Implements in-address-space compartmentalization; not a RISC-V result. |
| `watson2023isav9` | 2023 | A1 | B1/B3 | C2 | D1 | F1 | G1 | 1, 2 | 3 | ISAv9 specifies the CHERI-RISC-V reference instantiation. |
| `nienhuis2020formal` | 2020 | A3 | B3 | C0 | D2 | F1 | G1 | 1, 4 | 2 | Formal modeling and machine-checked CHERI architectural properties. |
| `joannou2024testrig` | 2024 | A3 | B1 | C2 | D4 | F1 | G1 | 2, 4 | 3 | Differential instruction testing against a reference model (`10.1109/MDAT.2023.3262741`). |
| `zaliva2024formal` | 2024 | A3/A5 | B1/B3 | C0 | D2 | F1 | G1 | 1, 3, 4 | 2 | Mechanized Cerberus and Coq semantics for CHERI C provenance and undefined behaviour. |
| `duqueanton2024vericheri` | 2024 | A2/A3 | B1/B4 | C2 | D2 | F1 | G1 | 2, 4 | 3 | Exhaustive formal security verification of a CHERI-RISC-V processor at the RTL. |
| `davis2019cheriabi` | 2019 | A4 | B1/B3 | C1 | D3 | F1 | G1 | 3, 4 | 2 | Pure-capability POSIX runtime and provenance enforcement. |
| `gao2026efficient` | 2026 | A4/A5 | B4 | C2/C3 | D3/D4 | F1 | G1 | 3, 5, 7 | 3 | Scales `c18n` to 10K+ desktop compartments and V8 JIT/GC; benchmarks Morello and Codasip X730. |
| `filardo2024cornucopia` | 2024 | A4 | B2 | C3 | D4 | F1/F7 | G1 | 4, 8 | 2 | Morello heap revocation with load barriers; temporal safety is not automatic. |
| `gulmez2026picasso` | 2026 | A1/A2/A4 | B2 | C2 | D3/D4 | F1/F7 | G1 | 4, 8 | 3 | Colored capabilities on CHERI-Toooba/CheriBSD for scalable UAF revocation without quarantine. |
| `gulmez2026fresco` | 2026 | A1/A2/A5 | B2 | C2 | D2/D4 | F1/F7 | G1 | 4, 8 | 3 | Stack pointer coloring (Rocq-verified escape analysis) + color segmentation for stack UAR and heap UAF. |
| `wang2026cherid` | 2026 | A1/A2 | B2 | C2 | D3/D4 | F1/F7 | G1 | 4, 8 | 3 | Inline object IDs (`CHERI-D`) for strict UAF temporal safety. |
| `fuchs2024safe_speculation` | 2024 | A2 | B6 | C2 | D5 | F1 | G1 | 4, 8 | 3 | Speculative capability attack and defense on CHERI-Toooba. |
| `song2026scheri` | 2026 | A2/A3 | B6 | C0 | D2 | F1 | G1 | 4, 8 | 2 | Formal framework and processor design proving constant-time speculative security for CHERI. |
| `elatali2025blackout` | 2025 | A1/A2 | B6 | C2 | D3/D4 | F1 | G1 | 4, 8 | 3 | Blinded capabilities on CHERI-Toooba enforcing data-oblivious computation (1.5% overhead). |
| `woodruff2019concentrate` | 2019 | A2 | B1 | C2 | D3 | F1 | G1 | 5 | 2 | Compressed-capability encoding; not a full-system performance comparison. |
| `cheng2025adaptive` | 2025 | A2 | B4 | C2 | D3/D4 | F1 | G1 | 5 | 3 | Adaptive CHERI compartmentalization for heterogeneous accelerators (ISCA '25). |
| `grisenthwaite2023morello` | 2023 | A2 | B1/B4 | C3 | D3 | F1 | G1 | 5, 7 | 1 | Describes the Morello evaluation platform, not CHERI-RISC-V silicon. |
| `sun2025sweet_sour` | 2025 | A2 | - | C3 | D4 | F1 | G1 | 5 | 1 | Measures Morello application performance; does not isolate RISC-V cost. |
| `meignanmasson2026database` | 2026 | A6 | B1/B2 | C3 | D4 | F1/F2 | G1 | 5, 6 | 2 | Side-by-side empirical evaluation of Arm MTE (~10% overhead) vs CHERI (20–60%) across 6 DBMSs. |
| `amar2023cheriot_micro` | 2023 | A2 | B1/B2 | C4 | D3 | F1 | G1 | 2, 7 | 3 | Embedded CHERIoT hardware/RTOS co-design with heap revocation. |
| `amar2025cheriot_rtos` | 2025 | A4 | B1/B2/B4 | C4 | D3/D4 | F1 | G1 | 2, 3, 7 | 3 | SOSP '25 CHERIoT RTOS design: fine-grained fault-tolerant compartments and supply-chain auditing. |
| `arm_mte` | 2019 | A2 | B1/B2 | - | D1 | F2 | - | 6 | 1 | Small allocation-granule tags; a matching tag can evade detection. |
| `pacman2022` | 2022 | A2 | B3/B6 | - | D5 | F3 | - | 4, 6 | 0 | Speculative attack on Arm pointer authentication, not on CHERI. |
| `oleksenko2018intel` | 2018 | A5 | B1 | - | D4 | F4 | - | 6 | 0 | Evaluates Intel MPX in POMACS 2(2); this is x86 evidence, not RISC-V cost. |
| `rlbox2020` | 2020 | A4 | B4 | - | D3 | F5 | - | 3, 6 | 0 | Software sandboxing of third-party libraries in Firefox. |
| `abadi2005cfi` | 2005 | A5 | B5 | - | D1 | F6 | - | 6 | 0 | Control-flow restriction, not data-pointer bounds checking. |
| `klein2009sel4` | 2009 | A4 | B4 | - | D2 | F8 | G1 | 6, 8 | 0 | Machine-checked seL4 kernel correctness; OS capability granularity differs from CHERI. |
| `keystone2020` | 2020 | A4 | B4 | - | D3 | F9 | - | 6 | 2 | RISC-V trusted execution environment; a peer protection domain. |
| `erim2019` | 2019 | A4 | B4 | - | D4 | F10 | - | 6 | 1 | MPK-based in-process isolation, not capability pointer safety. |
| `bell1976unified` | 1976 | A1 | B4 | C0 | D1 | - | G3 | 6, 8 | 0 | Formal mandatory-access-control lineage, orthogonal to capabilities. |
| `boebert1985integrity` | 1985 | A1 | B4 | C0 | D1 | - | G4 | 6, 8 | 1 | Type-enforcement lineage for composing mandatory policy with capabilities. |
| `faily2025cheri_defence` | 2025 | A6 | B4 | C3 | D4 | F1 | G1 | 7 | 1 | Defence ports on Morello; configuration and adoption evidence. |

## Comparative mechanisms — Axis F seed (Checkpoint 2)

Representative works per design-space category (see [taxonomy Axis F](taxonomy.md) and
[13 · Design Space](../wiki/13-Design-Space.md)). Neither this seed nor the table
above substitutes for a documented inclusion protocol or an exhaustive source audit.

| F-cat | Mechanism | Representative works | vs. CHERI (one line) |
| --- | --- | --- | --- |
| F1 | Architectural capabilities | `woodruff2014cheri`, `watson2015cheri` | the baseline: unforgeable, monotone, per-access, deterministic. |
| F2 | Memory tagging | `arm_mte`, `sparc_adi`, `tiktag2024`, `mte_projectzero2023` | probabilistic (1/16 escape); ADI shipped first (2015); speculatively leakable. |
| F3 | Cryptographic pointers | `pacman2022`, `pacitup2019`, `lemay2021c3` | no explicit bounds/provenance; PAC speculatively forgeable; C3 encodes bounds in ciphertext. |
| F4 | Disjoint-metadata bounds | `nagarakatte2009softbound`, `devietti2008hardbound`, `oleksenko2018intel`, `kwon2013lowfat` | shadow metadata / MPX; higher overhead, no unforgeable provenance. |
| F5 | SFI / language sandboxing | `nativeclient2009`, `rlbox2020`, `swivel2021` | coarse isolation boundaries; no fine-grained pointer safety. |
| F6 | CFI / shadow stack | `abadi2005cfi` | protects control flow, not data-pointer integrity; complementary. |
| F7 | Temporal allocators / GC | `ffmalloc2021`, `markus2020`, `dangsan2017`, `filardo2020cornucopia` | UAF-focused; CHERI enables efficient revocation (Cornucopia). |
| F8 | DIFC & capability OS | `asbestos2005`, `histar2006`, `flume2007`, `klein2009sel4` | OS-level information flow / kernel capabilities; software analogue. |
| F9 | TEEs (peer) | `sgx_explained2016`, `keystone2020`, `sanctum2016`, `armcca2022` | confidentiality/attestation domain; **peer of CHERI**, orthogonal. |
| F10 | Intra-process MPK | `erim2019`, `hodor2019`, `donky2020`, `xmp2019` | page-key domains; coarser and TLB-bound vs. capability compartments. |

## Coverage heatmap (approximate; checked-in bibliography = 318 BibTeX entries at commit `87e6266`)
| RQ | ~# refs | Strength | Notes |
| --- | --- | --- | --- |
| RQ1 Model | ~22 | **Strong** | Core model + ISA versions v1–v9 + formal (`woodruff2014cheri`, `watson2023isav9`, `nienhuis2020formal`). |
| RQ2 RISC-V | ~25 | **Strong** | Sail/Pydrofoil, cores, `RVY` draft `v0.9.10.1`, TestRIG, RTL proofs (`joannou2024testrig`, `riscv_cheri_spec`, `duqueanton2024vericheri`). |
| RQ3 Software | ~20 | **Strong** | CheriABI, desktop port, `c18n` at scale, μFork, GPU drivers, CRuby VM (`davis2019cheriabi`, `gao2026efficient`, `liu2026pitfalls`). |
| RQ4 Security | ~28 | **Strong** | Spatial/temporal (Cornucopia, PICASSO, FRESCO, CHERI-D, PoisonCap), Mon CHÉRI, SCHERI, BLACKOUT (`filardo2024cornucopia`, `gulmez2026picasso`, `song2026scheri`). |
| RQ5 Hardware | ~15 | **Good** | Compression, Morello perf, RISC-V cores (`rugg2023efficient`, `riedel2025area`), X730 (`gao2026efficient`), accelerators (`cheng2025adaptive`, `naylor2025cheri_simt`). |
| RQ6 Comparative | ~60 | **Strong (CP2)** | Design space + caps-in-practice + side-by-side MTE-vs-CHERI DBMS evaluation (`meignanmasson2026database`). |
| RQ7 Industry | ~25 | **Strong** | DSbD/UKRI Centre, Morello, CHERI Alliance Q1'26, Codasip X730, SCI ICENI first silicon (`cheriot_first_silicon2026`, `faily2025cheri_defence`). |
| RQ8 Open problems | n/a | **Synthesized** | Derived in [gap-analysis](gap-analysis.md) (G-TEMP, G-SPEC, G-COMP, G-STD, …). |

## Positioning vs. prior CHERI/memory-safety systematizations
| Prior work | Type | Coverage | How this SoK differs (C1–C5) |
| --- | --- | --- | --- |
| `watson2019introcheri` | First-party intro (TR) | CHERI model, high-level | Comparative + lineage-grounded; RISC-V-centric; not a first-party intro. |
| `watson2024cheri_scale` | Programme survey (S&P mag) | CHERI 2010–2024, Morello | Adds **design-space** (Axis F) + **access-control-paradigm** (Axis G) axes; venue-neutral. |
| `sok_eternal_war2013` | SoK (memory-safety) | Pre-CHERI attacks/defenses | Updates with hardware capabilities, MTE/ADI, PAC/C3, CHERIoT. |
| `watson2025standardize` | Position (CACM) | Memory-safety standardization | Supplies the systematized evidence base a standard would rest on. |
