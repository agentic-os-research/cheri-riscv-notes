# Theses & Books

PhD/Masters theses and books/monographs relevant to CHERI and capability security.
**R** = CHERI-RISC-V relevance (0–3).

## Books & monographs

| Year | Title | Author | Publisher | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1979 | The Cambridge CAP Computer and its Operating System | Wilkes & Needham | Elsevier / North-Holland | 0 | `wilkes1979cambridge` | Definitive treatment of the CAP capability architecture and OS. ISBN 0-444-85348-9. |
| 1984 | Capability-Based Computer Systems | Henry M. Levy | Digital Press | 0 | `levy1984capability` | The classic survey/taxonomy of hardware capability systems (CAP, System 250, System/38, iAPX 432, Hydra). ISBN 0-932376-22-3. |
| 2025 | CHERIoT Programmers' Guide: Safe and Secure Compartmentalisation | David Chisnall | CHERIoT Platform | 3 | `chisnall2025programmers_guide` | Comprehensive 62,000+ word guide to CHERIoT C/C++ compartmentalization, capabilities, sealing, error handling, and auditing. |

## Theses

| Year | Title | Author | Institution | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2006 | Robust Composition: Towards a Unified Approach to Access Control and Concurrency Control | Mark S. Miller | Johns Hopkins Univ. | 0 | `miller2006robust` | Formalizes the object-capability (ocap) model; the PL-level security theory CHERI software compartmentalization targets. |
| 2014 | CHERI: A RISC capability machine for practical memory safety | Jonathan D. Woodruff | Univ. Cambridge (`UCAM-CL-TR-858`) | 1 | `woodruff2014risc` | Foundational CHERI PhD dissertation: hybrid fat-pointer capabilities atop 64-bit MIPS on FPGA (`10.48456/tr-858`). |
| 2019 | High-performance memory safety: optimizing the CHERI capability machine | Alexandre J. P. Joannou | Univ. Cambridge (`UCAM-CL-TR-936`) | 2 | `joannou2019high` | PhD dissertation on 128-bit capability compression and hierarchical sparse validity-tag caches (`10.48456/tr-936`). |
| 2020 | Complete spatial safety for C and C++ using CHERI capabilities | Alexander Richardson | Univ. Cambridge (`UCAM-CL-TR-949`) | 2 | `richardson2020complete` | PhD dissertation on pure-capability C/C++, linkage pointers, sub-object bounds (CheriSH), and PostgreSQL/WebKit porting (`10.48456/tr-949`). |
| 2021 | Capability memory protection for embedded systems | Hongyan Xia | Univ. Cambridge (`UCAM-CL-TR-955`) | 2 | `xia2021capability` | PhD dissertation introducing CC-64 32-bit capabilities, embedded RTOS isolation, and sweeping revocation optimizations (`10.48456/tr-955`). |
| 2022 | Memory safety with CHERI capabilities: security analysis, language interpreters, and heap temporal safety | Brett Gutstein | Univ. Cambridge (`UCAM-CL-TR-975`) | 2 | `gutstein2022memory` | PhD dissertation: memory-operations framework, JavaScriptCore JIT/interpreter adaptation, and Cornucopia userspace heap temporal safety (`10.48456/tr-975`). |
| 2022 | CHERI compartmentalisation for embedded systems | Hesham Almatary | Univ. Cambridge (`UCAM-CL-TR-976`) | 3 | `almatary2022cheri` | PhD dissertation introducing CompartOS linkage-based compartmentalization on CHERI-RISC-V FreeRTOS (`10.48456/tr-976`). |
| 2023 | The Cerberus C semantics | Kayvan Memarian | Univ. Cambridge (`UCAM-CL-TR-981`) | 2 | `memarian2023cerberus` | PhD dissertation on the Cerberus executable C11 and pointer-provenance semantics underlying CHERI C (`10.48456/tr-981`). |
| 2023 | Efficient spatial and temporal safety for microcontrollers and application-class processors | Peter David Rugg | Univ. Cambridge (`UCAM-CL-TR-984`) | 3 | `rugg2023efficient` | PhD dissertation evaluating CHERI-RISC-V across Piccolo, Flute, and superscalar RiscyOO/Toooba (FPGA area, frequency, power, performance, and revocation acceleration; `10.48456/tr-984`). |
| 2025 | Formal Verification of Capability-Safety in the CHERIoT-Ibex Processor | Tita Rosemeyer | Univ. Oxford (MSc) | 3 | `rosemeyer2025formal` | Oxford dissertation formally verifying capability-safety properties of the `cheriot-ibex` RTL core. |

## Extended corpus (comparative / historical research)

> Maintained, curated annotated view of the extended comparative/historical corpus.
> [`references.bib`](references.bib) is the complete canonical citation inventory; this view
> is not exhaustive, and annotations are working summaries.

### Capabilities in practice

| Year | Title | Author | Publisher/Inst. | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2013 | Advanced Programming in the UNIX Environment (3rd ed.) | Stevens, Rago | Addison-Wesley; ISBN 978-0321637734 | 0 | `stevens2013apue` | Authoritative systems-programming reference; Ch.17 covers fd passing via sendmsg/recvmsg SCM_RIGHTS on UNIX-domain sockets, the kernel mechanism that makes fds delegable capabilities. No DOI (book). |
| 2023 | Genode Foundations | Feske | Genode Labs (online book, 23.05 ed.) | 0 | `feske_genode` | Capability-based component OS framework: all inter-component authority via unforgeable capability tokens in a supervised capability space; no ambient authority. Runs on seL4/L4Re/Fiasco.OC/NOVA. ocap framework above a microkernel. No DOI. |

### Secure hardware architectures (historical)

> Books behind the secure-hardware "graveyard"; narrative in
> [wiki/15](../wiki/15-Secure-Hardware-Lineage.md).

| Year | Title | Author | Publisher/Inst. | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1972 | The Multics System: An Examination of Its Structure | Elliott I. Organick | MIT Press | 0 | `organick1972multics` | The structural reference for Multics: hardware segmentation, ring protection (graded privilege), dynamic linking, per-segment access control. The segmentation+rings baseline against which CHERI's capability model is a finer-grained, unforgeable alternative. |
| 1973 | Computer System Organization: The B5700/B6700 Series | Elliott I. Organick | Academic Press; ISBN 0-12-528250-8 | 0 | `organick1973computer` | Canonical account of the Burroughs descriptor architecture: tagged words, hardware descriptors carrying bounds, stack-based procedure protection. Why descriptor-based bounds safety worked in practice — and stayed confined to Burroughs. |
| 1983 | A Programmer's View of the Intel 432 System | Elliott I. Organick | McGraw-Hill; ISBN 0-07-047719-1 | 0 | `organick1983programmer` | Primary programmer-level reference for the Intel iAPX 432: a full object-capability architecture with hardware-typed objects and per-object access descriptors — the most ambitious secure-by-design microprocessor ever shipped, and a landmark commercial failure. The canonical CHERI cautionary tale. |
| 1996 | Inside the AS/400 | Frank G. Soltis | Duke Press; ISBN 1-882419-13-8 | 1 | `soltis1996inside` | Insider account by the System/38/AS/400 chief architect of how a capability-based, tagged, single-level-store machine became a 40-year commercial success — by hiding capabilities under the Technology-Independent Machine Interface (TIMI), even swapping CISC for PowerPC without recompiling. The positive adoption template for CHERI. |

### Other / ecosystem

| Year | Title | Author | Publisher/Inst. | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2025 | Toward transient-execution attack mitigations on CHERI | Fuchs | Univ Cambridge UCAM-CL-TR-1001 (PhD) | 3 | `fuchs2025transient_thesis` | PhD thesis on transient-execution mitigations for CHERI; full Meltdown-CF on CHERI-Toooba, ISA contracts, compartmentalization under speculation, TIDC and CID proposals. |
