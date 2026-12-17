# Specifications & Standards

ISA specifications, architecture reference manuals, and standards documents. **R** =
CHERI-RISC-V relevance (0–3). See [`references.bib`](references.bib) for BibTeX.

## CHERI ISA reference (Cambridge/SRI UCAM-CL-TR series)

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| CHERI ISA v9 (UCAM-CL-TR-987) | v9 | Univ. Cambridge | 2023 | 3 | `watson2023isav9` | **Current primary reference** (523 pp, Sep 2023). CHERI-MIPS removed; CHERI-RISC-V is the sole concrete reference; merged register file; non-monotonic ops clear the tag. DOI `10.48456/tr-987`. |
| CHERI ISA v8 (UCAM-CL-TR-951) | v8 | Univ. Cambridge | 2020 | 3 | `watson2020isav8` | 590 pp, Oct 2020. CHERI-RISC-V declared mature; synchronized with Arm Morello. DOI `10.48456/tr-951`. |
| CHERI ISA v7 (UCAM-CL-TR-927) | v7 | Univ. Cambridge | 2019 | 3 | `watson2019isav7` | 496 pp, Jun 2019. First version with substantially elaborated CHERI-RISC-V. DOI `10.48456/tr-927`. |
| CHERI ISA v6 (UCAM-CL-TR-907) | v6 | Univ. Cambridge | 2017 | 2 | `watson2017isav6` | 307 pp, Apr 2017. Introduces kernel compartmentalization, jump-based domain transitions, and initial RISC-V/x86-64 chapter. DOI `10.48456/tr-907`. |
| CHERI ISA v5 (UCAM-CL-TR-891) | v5 | Univ. Cambridge | 2016 | 1 | `watson2016isav5` | 242 pp, Jun 2016. Introduces the CHERI-128 compressed capability format. DOI `10.48456/tr-891`. |
| CHERI ISA v4 (UCAM-CL-TR-876) | v4 | Univ. Cambridge | 2015 | 0 | `watson2015isav4` | 198 pp, Sep 2015. Tighter C-language integration and object-capability support. DOI `10.48456/tr-876`. |
| CHERI ISA v3 (UCAM-CL-TR-864) | v3 | Univ. Cambridge | 2014 | 0 | `watson2014isav3` | 142 pp, Dec 2014. CHERI-MIPS capability coprocessor specification. DOI `10.48456/tr-864`. |
| CHERI ISA v1 (UCAM-CL-TR-850) | v1 | Univ. Cambridge | 2014 | 0 | `watson2014isav1` | 131 pp, Apr 2014. Initial public CHERI ISA technical report. DOI `10.48456/tr-850`. |
| An Introduction to CHERI (UCAM-CL-TR-941) | — | Univ. Cambridge | 2019 | 2 | `watson2019introcheri` | 43 pp high-level introduction; best entry-point overview. DOI `10.48456/tr-941`. |
| CHERI C/C++ Programming Guide (UCAM-CL-TR-947) | — | Univ. Cambridge | 2020 | 2 | `watson2020chericcpp` | 33 pp; living version at ctsrd-cheri.github.io/cheri-c-programming (updated Nov 2025 with Morello deployment guidance). DOI `10.48456/tr-947`. |
| Standardizing Software Memory Safety (UCAM-CL-TR-996) | — | Univ. Cambridge | 2025 | 2 | `watson2025standardize_tr` | Extended technical report companion to the Feb 2025 CACM article (`watson2025standardize`). DOI `10.48456/tr-996`. |
| CHERI-SIMT GPGPU Report (UCAM-CL-TR-997) | — | Univ. Cambridge | 2025 | 2 | `naylor2025cheri_simt` | 40 pp, Mar 2025. Implements CHERI capability protection on an open-source synthesisable SIMT GPGPU core (1.6% runtime overhead vs 34% for Rust bounds checks). DOI `10.48456/tr-997`. |

## Standardization & embedded ISA

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| RISC-V CHERI Extension Specification | v0.9.10.1 draft | RISC-V International | 2024– | 3 | `riscv_cheri_spec` | Official RISC-V CHERI extension (`riscv.github.io/riscv-cheri`). CHERI TG formed Oct 2024; `v0.9.10.1-ar20261013` (Oct 2026) organizes CHERI around `RVY` base ISAs (`RV32Y`/`RV64Y`, e.g., `RV64LYA`), `Zylg`/`Zyhybrid`, and `Smy`/`Ssy`/`Svyrg`/`Sdcheri`; verify formal ratification status before asserting a milestone. |
| CHERIoT ISA Specification | v1.0 | CHERIoT Platform | 2025 | 3 | `cheriotisa` | LaTeX+Sail formal spec of the CHERIoT ISA; v1.0 formally released 3 Nov 2025 (`CHERIoT-Platform/cheriot-sail`). |

## Extended corpus (comparative / historical research)

> Maintained, curated annotated view of the extended comparative/historical corpus.
> [`references.bib`](references.bib) is the complete canonical citation inventory; this view
> is not exhaustive, and annotations are working summaries.

### Arm Morello / CHERI-Armv8-A

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| DSbD CHERI and Morello Capability Essential IP (Version 1) | — | Univ Cambridge UCAM-CL-TR-953 | 2020 | 1 | `watson2020dsbd_ip` | Declares CHERI and Morello capability essential IP freely available; clears the IP path for integrating CHERI into Armv8-A. |
| Arm Architecture Reference Manual Supplement: Morello for A-profile Architecture | — | Arm DDI0606 (A.k) | 2022 | 1 | `arm2022morello_spec` | Authoritative Arm spec integrating CHERI capabilities into Armv8-A/AArch64 for Morello: capability encoding, instructions, exception and tagging model. Key for Arm-CHERI vs CHERI-RISC-V encoding comparison. DDI0606 A.k (Jan 2022); no public later revision found. |
| Early performance results from the prototype Morello microarchitecture | — | Univ Cambridge UCAM-CL-TR-986 | 2023 | 1 | `watson2023morello_perf` | First detailed public Morello SoC performance study (SPECint2006) across ABIs and codegen models; concludes CHERI overhead is largely microarchitecturally avoidable in a future optimized design. |
| Arm Morello Programme: Architectural security goals and known limitations | — | Univ Cambridge UCAM-CL-TR-982 | 2023 | 1 | `watson2023morello_secgoals` | Definitive Arm and Cambridge statement of Morello security properties enforced (monotonicity, spatial and referential safety, compartmentalization) versus explicitly not claimed (transient-execution side channels, GPU tag safety). |
| Getting Started with CheriBSD | — | CTSRD-CHERI (living doc, rel 26.07) | 2026 | 2 | `watson_cheribsd_guide` | Primary guide to installing and running CheriBSD on Morello hardware and CHERI-RISC-V (emulated/FPGA); updated through release 26.07. |
| The pure-capability kernel-user ABI (`Documentation/cheri/pcuabi.rst`) | `morello/master` at `b96da30` | Arm / Morello project (Morello Linux kernel) | 2026 | 0 | `morello_linux_pcuabi` | In-tree Morello Linux kernel documentation of its pure-capability user ABI (PCuABI) support; links to the separate PCuABI specification on the Morello kernel wiki. |

### Capabilities in practice

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Capability Myths Demolished | — | Johns Hopkins Univ SRL Tech Report SRL2003-02 | 2003 | 0 | `miller2003capmyths` | Refutes the Equivalence, Confinement and Irrevocability myths; shows capabilities and ACLs are not equivalent. Core cap-vs-ACL comparative theory. Original SRL URL dead; zesty.ca mirror live. No DOI. |
| Emily: A High Performance Language for Enabling Secure Cooperation | — | HP Labs Tech Report HPL-2006-116 | 2006 | 0 | `stiegler2006emily` | OCaml-based ocap language eliminating ambient authority for secure cooperation among mutually suspicious components. Distinct ML-family ocap exploration. Report HPL-2006-116; no DOI. |
| pledge(2) and unveil(2) manual pages | — | OpenBSD manual pages | 2016 | 0 | `openbsd_pledge_unveil` | pledge declares promise-classes of syscalls (kernel kills on violation); unveil restricts visible filesystem paths (name-space restriction like Plan 9, in-process). Least-authority in mainstream OS. No peer-reviewed paper exists; man pages only. |
| capabilities(7) Linux manual page | — | Linux man-pages project | 2024 | 0 | `linux_capabilities7` | Documents per-thread POSIX.1e privilege-fragment bits. NOT object-capabilities: no designation component, ambient, not delegable as tokens. The key terminological naming clash any capability comparison must flag. |

### Design space & related mechanisms

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Tagged Memory and Minion Cores in the lowRISC SoC | — | lowRISC-MEMO 2014-001 | 2014 | 2 | `lowrisc_tagged_mem` | Open-source RISC-V tagged-memory design from the Cambridge ecosystem; coarse per-word tagging comparison point for CHERI full capabilities. |
| SPARC Application Data Integrity (ADI) / Silicon Secured Memory | — | Oracle SPARC T7 and M7 Server Architecture white paper | 2015 | 0 | `sparc_adi` | First shipped commercial memory tagging (SPARC M7, 2015, Solaris 11.3), predating ARM MTE by ~5 years: 4-bit version tag in VA bits [63:60], page-granular, mismatch raises SIGSEGV. Probabilistic lock-and-key vs deterministic per-pointer CHERI. |
| Intel SGX Explained | — | MIT CSAIL, arXiv:1606.01934 | 2016 | 0 | `sgx_explained2016` | Comprehensive technical reference on Intel SGX internals; widely cited; background for the TEE peer comparison. |
| Arm Memory Tagging Extension (MTE), Armv8.5-A | — | Arm Architecture Reference Manual, section D8.4 (MTE) | 2019 | 1 | `arm_mte` | Lock-and-key tagging: 4-bit tags per 16-byte granule in out-of-band tag RAM; sync/async/asymmetric modes; probabilistic 1/16 escape. Deployed on Android (Pixel 8+). Coarse and probabilistic vs deterministic CHERI; noted as limited at hyperscale. |

### Historical assurance, standards & access-control lineage

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Security Controls for Computer Systems: Report of Defense Science Board Task Force on Computer Security | — | RAND R-609 (1970) / R-609-1 (declassified 1979), DoD DSB | 1970 | 0 | `ware1970security` | Founding document of computer security as a discipline; articulated hardware-enforced access control, security policy, accountability. Ancestor of the reference-monitor and complete-mediation requirements CHERI enforces in silicon. Classified until 1979. |
| Computer Security Technology Planning Study (2 vols) | — | USAF ESD-TR-73-51; DTIC AD0758206/AD0772806 | 1972 | 0 | `anderson1972planning` | Origin of the reference-monitor concept: mediation that is always invoked, tamper-proof, and verifiable/small. Cornerstone of high-assurance OS design from TCSEC A1 through seL4 and CHERI. CHERI enforces always-invoked mediation at the ISA level. |
| Secure Computer Systems: Mathematical Foundations / A Mathematical Model | — | MITRE MTR-2547 / ESD-TR-73-278 (2 vols, 1973-74); DTIC AD0770768 (Vol I) | 1973 | 0 | `bell1973secure` | Formal lattice-based state-machine model for mandatory access control: Simple Security Property (no-read-up) and star-property (no-write-down) encoding DoD MLS. Formal contrast with CHERI discretionary owner-delegated rights. Vol II DTIC accession uncertain. |
| Multics Security Evaluation: Vulnerability Analysis | — | USAF ESD-TR-74-193 (Vol II); DTIC ADA003326 | 1974 | 0 | `karger1974multics` | First systematic penetration test of a designed-to-be-secure OS; subverted Multics despite ring-based controls, motivating the TCSEC assurance hierarchy. The tiger-team threat model CHERI hardware tags are designed to defeat by making forgery physically impossible. |
| Secure Computer System: Unified Exposition and Multics Interpretation | — | MITRE MTR-2997 Rev.1 / ESD-TR-75-306; DTIC ADA023588 | 1976 | 0 | `bell1976unified` | Most-cited BLP document: the unified synthesis applying the formal MAC model to Multics. Standard BLP reference in TCSEC evaluations and MAC-vs-capability theory. CHERI-RISC-V positions itself against this MLS paradigm. |
| Integrity Considerations for Secure Computer Systems | — | MITRE MTR-3153 / ESD-TR-76-372; DTIC ADA039324 | 1977 | 0 | `biba1977integrity` | Integrity dual of BLP (no-read-down/no-write-up); introduced the integrity-level lattice. Relevant to confinement analysis of delegation-based capability systems. CHERI hardware tags enforce capability integrity (tags cannot be forged) at the architectural layer. |
| National Computer Security Conference (later NISSC) proceedings | — | NBS/NCSC/NSA, 23 editions 1979-2000; archived at NIST CSRC (nist.rip mirror) | 1979 | 0 | `ncsc_conference_venue` | Primary annual gathering of the US govt computer-security community, 23 editions 1979-2000. Names: Seminar on the DoD Computer Security Initiative (1st-6th), DoD/NBS CSC (7th), National Computer Security Conference (8th-17th), National Information Systems Security Conference (18th-23rd, renamed 1995). Proceedings archived at NIST CSRC (older nist.rip mirror); for the 18th NISSC (1995), NIST's current record (https://csrc.nist.gov/pubs/conference/1995/10/10/proceedings-of-the-18th-nissc-1995/final) has Volume 1 and lists Volume 2 as not available, although the older mirror index says no files exist. Underused primary source for type-enforcement, security-kernel, and capability-OS history. |
| DoD Rainbow Series (companion guidance to TCSEC) | — | NCSC, 1983-1990s (~30+ volumes) | 1985 | 0 | `ncsc_rainbow` | ~30-volume series operationalizing the TCSEC: NCSC-TG-003 (DAC guide, Neon Orange), NCSC-TG-005 (Trusted Network Interpretation, Red Book), password/environment guides. Defined the vocabulary of trusted computing for government procurement. |
| Trusted Computer System Evaluation Criteria (Orange Book) | — | DoD 5200.28-STD (1985); orig CSC-STD-001-83 (1983) | 1985 | 0 | `ncsc1985tcsec` | Translated the Anderson/BLP/Biba tradition into evaluation criteria with assurance classes C1-A1 (A1 = verified formal design). Lineage runs through the Common Criteria to CHERI's formal verification; no public Common Criteria evaluation of CheriBSD or Morello is known. |
| Early Computer Security Papers (1970-1985) | — | Companion CD-ROM to 21st NISSC 1998 | 1998 | 0 | `early_cs_papers_cd` | Digitized collection of foundational computer-security papers (1970-1985) compiled by UC Davis and distributed at the 21st NISSC; a single-source companion for Ware, Anderson, Karger-Schell and other early scanned documents. |
| Common Criteria for Information Technology Security Evaluation (ISO/IEC 15408) | — | ISO/IEC 15408-1/2/3:1999 (CC v2.1) | 1999 | 0 | `iso1999cc` | International successor to TCSEC with harmonized Evaluation Assurance Levels EAL1-EAL7; EAL6-7 require semi-formal/formal design, the tradition CHERI and seL4 inhabit. Current: ISO/IEC 15408:2022 (CC:2022); CC v3.1 Rev.5 corresponds to the 2008–2009 edition. |
| Information technology - Role Based Access Control | — | ANSI INCITS 359-2004 | 2004 | 0 | `ansi2004rbac` | First national RBAC standard, derived from the NIST RBAC model. Policy-layer standard above enforcement mechanisms such as CHERI. |
| Guide to Attribute Based Access Control (ABAC) Definition and Considerations | — | NIST SP 800-162 | 2014 | 0 | `nist2014sp800162` | NIST ABAC guide; the attribute-based policy model that, with RBAC, sits above enforcement substrates such as CHERI capabilities. |
| Security and Privacy Controls for Information Systems and Organizations | — | NIST SP 800-53 Rev.5 | 2020 | 0 | `nist2020sp80053` | US government controls catalog, the policy layer above RBAC/ABAC models and hardware enforcement like CHERI; context for the assurance lineage. |

### Other / ecosystem

| Doc | Version | Publisher | Year | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Digital Security by Design programme outcomes: evidential claims for CHERI | — | UKRI / Innovate UK | 2025 | 1 | `ukri2025dsbd_outcomes` | UKRI summary of evidential claims for CHERI across DSbD investigations on Morello; 6 TAP cohorts; headline that recompiling with CHERI could mitigate up to 100 percent of reported memory-safety vulns in tested codebases. Distinct from dsbd_final2025. |
