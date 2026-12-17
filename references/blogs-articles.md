# Blogs, Articles, Reports & Web Resources

Industry reports, magazine articles, programme pages, and vendor/project news. **R** =
CHERI-RISC-V relevance (0–3). Peer-reviewed papers are in [`papers.md`](papers.md);
ISA specs are in [`specs-standards.md`](specs-standards.md).

## Reports & articles

| Year | Title | Author/Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 2020 | Security Analysis of CHERI ISA | Microsoft MSRC (Joly, ElSherei, Amar) | 2 | `joly2020cheri_security` | Retrospective red-team estimate on 2019 MSRC data: with CheriBSD defaults, CHERI would have deterministically mitigated ~31% of reported vulnerabilities (204 of 655 memory-safety cases in the detailed count), over 43% with stack/heap initialization, and at least 67% in a scenario where Cornucopia-style temporal safety also stopped 80% of use-after-free bugs. |
| 2021 | Assessing the Viability of an Open-Source CHERI Desktop Software Ecosystem | Capabilities Limited (DSbD) | 1 | `watson2021desktop` | Porting KDE Plasma/Qt/X11 on CheriBSD to CheriABI changed only ~0.026% of code. |
| 2023 | CHERIoT: Rethinking Security for Low-Cost Embedded Systems | Microsoft Research (MSR-TR-2023-6) | 3 | `amar2023cheriot` | Introduces the CHERIoT ISA + HW/SW co-design (RV32 + compressed caps, compartments, heap revocation, RTOS). |
| 2025 | It Is Time to Standardize Principles and Practices for Software Memory Safety | R. N. M. Watson et al. (CACM) | 2 | `watson2025standardize` | Call to standardize memory-safety principles; positions CHERI within the broader agenda (extended version in `watson2025standardize_tr`). |
| 2025 | DSbD Final Impact Evaluation Report | UKRI / Innovate UK | 2 | `dsbd_final2025` | Final impact evaluation of the DSbD programme (Oct 2025). |
| 2025 | CHERI Roadmap for Linux | A. Randal et al. (CHERI Alliance Linux Strategy working group) | 2 | `randal2025cheri` | Living roadmap toward unified Linux support for CHERI hardware; includes the chapter "Prior Work on Linux adaptation" (source `CHERI-Alliance/linux-roadmap`, `main` at `571833e`, Oct 2025). |
| 2026 | A Hacker's Introduction to CHERI | xcellerator (Phrack Issue 72, Phile 0x03) | 2 | `xcellerator2026phrack` | Practitioner introduction to CHERI capability mechanics and exploitation surface in Phrack Magazine (Feb 2026). |
| 2026 | First CHERIoT Silicon! | David Chisnall (CHERIoT Platform) | 3 | `cheriot_first_silicon2026` | Announces first silicon return of SCI Semiconductor's ICENI chip (250 MHz `cheriot-ibex`, 4 Mar 2026). |
| 2026 | CHERI Adoption Global Ecosystem Assessment Q1 2026 | Adam Finney / CHERI Alliance | 3 | `cheri_alliance2026assessment` | Q1 2026 ecosystem report assessing CHERI adoption across industry, government, standards, and open-source communities (May 2026). |

## Programmes, platforms & vendor pages

| Year | Resource | Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 2019– | [Digital Security by Design (DSbD)](https://www.dsbd.tech/) | UKRI / Innovate UK | 2 | `dsbd_programme` | UK programme (2019–2025, £187M+) embedding CHERI via Morello and lowRISC RISC-V boards. |
| 2019– | [Arm Morello Program](https://www.arm.com/architecture/cpu/morello) | Arm | 1 | `arm_morello` | Neoverse-N1-based CHERI-AArch64 prototype SoC + dev board. |
| 2023– | [Codasip CHERI technology](https://codasip.com/solutions/riscv-processor-safety-security/cheri/) | Codasip | 3 | `codasip_cheri` | First announced commercial RISC-V CHERI implementation (Oct 2023); open SDK Oct 2024. |
| 2024 | [Codasip X730 application processor](https://codasip.com/solutions/riscv-processor-safety-security/cheri/x730-risc-v-application-processor/) | Codasip | 3 | `codasip_x730` | First commercial CHERI-RISC-V application processor; 64-bit dual-issue; full SW stack; evaluated in `gao2026efficient`. |
| 2023– | [lowRISC Sunburst (Sonata/Symphony)](https://www.sunburst-project.org/) | lowRISC / DSbD | 3 | `lowrisc_sonata` | Open-source CHERIoT eval boards (CHERIoT-Ibex; Symphony adds OpenTitan root of trust). |
| 2024 | [SCI Semiconductor ICENI family](https://www.scisemi.com/company/press-release-iceni-family/) | SCI Semiconductor | 3 | `sci_iceni` | First commercial CHERI-enabled MCU family (RV32E + `cheriot-ibex`, GlobalFoundries); first silicon returned Mar 2026 (`cheriot_first_silicon2026`). |
| 2024 | [CHERI Alliance](https://cheri-alliance.org/) | CHERI Alliance | 3 | `cheri_alliance` | Industry consortium launched 12 Nov 2024; 21+ founding orgs (Google, SRI, Codasip, lowRISC, SCI, Cambridge, NCSC, Dstl). |
| 2025– | [CHERI Research Centre (UKRI3001)](https://cheri.cst.cam.ac.uk/) | Univ. Cambridge / UKRI | 3 | `ukri2025cheri_centre` | Founded 2025 at Cambridge with UK government / DSIT / UKRI backing (£21M transition programme) for CHERI hardware, software, and standards. |

> **To expand (Phase 7/10):** trade-press coverage (The Register, EE Times), Microsoft MSRC
> blog series on CHERIoT, and Arm/Google engineering blogs. Tracked in
> [`../meta/status.md`](../meta/status.md).

## Extended corpus (comparative / historical research)

> Maintained, curated annotated view of the extended comparative/historical corpus.
> [`references.bib`](references.bib) is the complete canonical citation inventory; this view
> is not exhaustive, and annotations are working summaries.

### Arm Morello / CHERI-Armv8-A

| Year | Title | Author/Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 2022 | Arm Morello: What Is It and Why Is It Important? | Arm Limited | 0 | `arm2022morello_blog` | Arm explainer on Morello and CHERI capabilities; frames Morello as a research prototype, not a product. |
| 2022 | Software enablement and the Morello Technology Demonstrator | Arm Limited | 0 | `arm2022morello_sw` | Official Arm blog on the Morello software ecosystem: CheriBSD, LLVM, nano headless Android 11 purecap Bionic (FVP), Linux kernel port, firmware. Primary citable source for Android on Morello. |
| 2022 | Morello Research Program Hits Major Milestone with Hardware Now Available for Testing | Grisenthwaite | 0 | `arm2022newsroom_milestone` | Arm official board-launch announcement (Jan 2022) by Grisenthwaite; Morello first silicon; Google and Microsoft endorsements. |
| 2022 | The Arm Morello Board (Cambridge CHERI project page) | Univ Cambridge CTSRD | 1 | `cambridge_morello_page` | Cambridge primary aggregator for Morello: architecture overview, tagging variants, SoC block diagram, software release schedule, talks. Notes Morello is the only physical implementation of this prototype architecture. |
| 2023 | Morello Linux | Arm / Morello project | 0 | `morello_linux_site` | Arm Linux port to Morello with pure-capability userland ABI (PCuABI), Debian-based rootfs via Docker. Companion DSbD 2023 report Linux on Morello documents porting status. |

### Capabilities in practice

| Year | Title | Author/Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 2020 | Hardened JavaScript (Secure ECMAScript, SES) and Endo | Miller et al. (Agoric; TC39) | 0 | `miller_ses_endo` | SES freezes primordials (lockdown) and provides Compartment isolation implementing E-language ocap in JavaScript; Endo extends to distributed ocap. Active E-language descendant. No peer-reviewed paper; GitHub/TC39 docs only. |
| 2021 | Landlock: unprivileged access control | Salaun | 0 | `salaun_landlock` | Linux LSM for unprivileged self-sandboxing via filesystem access rules on inodes; append-only, composable. Like unveil for Linux / path-based Capsicum. Contrast with CHERI hardware enforcement. No peer-reviewed paper; docs+LSS slides only. |
| 2023 | Zircon Handles (Fuchsia Kernel Concepts) | Google Fuchsia team | 0 | `fuchsia_zircon_handles` | Zircon handles are first-class object capabilities: object reference plus rights bitmask, unforgeable, transferable via channels (like SCM_RIGHTS), rights monotonically non-increasing on duplication. Capability OS deployed at scale; kernel-validated not hardware-tagged. |

### Design space & related mechanisms

| Year | Title | Author/Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 2015 | Exploiting the DRAM rowhammer bug to gain kernel privileges | Seaborn and Dullien (Google Project Zero) | 1 | `seaborn2015exploiting` | Demonstrates software-triggered DRAM disturbance causing PTE bit flips and x86-64 Linux privilege escalation; a comparative hardware-fault threat outside CHERI's pointer-safety model. |
| 2023 | MTE As Implemented (blog series, 3 parts; Part 1 cited) | Mark Brand (Google Project Zero) | 1 | `mte_projectzero2023` | Practitioner analysis of ARM MTE in sync/async modes; documents the 1/16 tag-collision escape probability and speculative-bypass concerns; core source for the MTE-vs-CHERI comparison. |

### Historical assurance, standards & access-control lineage

| Year | Title | Author/Org | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| 1998 | Multics Site History: DOCKMASTER (NCSC community system) | Van Vleck | 0 | `nsa_dockmaster` | DOCKMASTER (NCSC Honeywell Multics, NSA, 1984-1998) was the network hub of the US computer-security community: distributed Rainbow Series docs, ran the Evaluated Products List, hosted RISKS/CERT forums. Documented only in community sources (Van Vleck). |
