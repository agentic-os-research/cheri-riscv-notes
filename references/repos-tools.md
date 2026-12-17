# Repos, Tools & Projects

Source repositories, toolchains, formal models, and hardware platforms. **R** =
CHERI-RISC-V relevance (0–3). Most CHERI code lives under the
[CTSRD-CHERI](https://github.com/CTSRD-CHERI) and
[CHERIoT-Platform](https://github.com/CHERIoT-Platform) GitHub orgs.

## Formal models & ISA specs

| Project | Org | What it is | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| [sail-cheri-riscv](https://github.com/CTSRD-CHERI/sail-cheri-riscv) | CTSRD-CHERI | CHERI-RISC-V **Sail golden model** | 3 | `sail_cheri_riscv` | CHERI extensions atop `sail-riscv`; builds OCaml/C sims + RVFI-DII for TestRIG; exports to Rocq/Coq. Source of textual ISA pseudocode. |
| [sail-riscv](https://github.com/rems-project/sail-riscv) | REMS project | Base RISC-V Sail model | 2 | `rems_sailriscv` | Adopted by RISC-V International as the official formal model; upstream of sail-cheri-riscv. |
| [sail-cheri-riscv-verif](https://github.com/CTSRD-CHERI/sail-cheri-riscv-verif) | CTSRD-CHERI | Capability-property proofs | 3 | `sail_cheri_riscv_verif` | SMT-checked properties of CHERI compressed-capability helper functions; ongoing Rocq proof work. |
| [cheriot-sail](https://github.com/CHERIoT-Platform/cheriot-sail) | CHERIoT Platform | CHERIoT ISA spec + Sail sim | 3 | `cheriot_sail_repo` | Formal spec (v1.0 released Nov 2025) + `cheriot_sim`; derived from sail-cheri-riscv. |
| [RVBS](https://github.com/CTSRD-CHERI/RVBS) | CTSRD-CHERI | RISC-V BSV executable ISA spec | 3 | `ctsrd_rvbs` | Synthesizable ISA-level RV32/RV64IMC + Sv32/PMP specification in Bluespec SystemVerilog with RVFI-DII support; CHERI extension listed as TODO. |

## Cores (RTL)

| Project | Org | What it is | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| [Piccolo](https://github.com/CTSRD-CHERI/Piccolo) | CTSRD-CHERI / Bluespec | RV32 in-order CHERI core | 3 | `ctsrd_piccolo` | 3-stage RV32ACIMU×CHERI Bluespec core (DARPA SSITH P1); boots FreeRTOS. |
| [Flute](https://github.com/CTSRD-CHERI/Flute) | CTSRD-CHERI / Bluespec | RV64 in-order CHERI core | 3 | `ctsrd_flute` | 5-stage RV64ACDFIMSU×CHERI core with Sv39 MMU (SSITH P2); boots Linux/CheriBSD. |
| [Toooba](https://github.com/CTSRD-CHERI/Toooba) | CTSRD-CHERI / Bluespec | RV64 out-of-order CHERI core | 3 | `ctsrd_toooba` | Superscalar OoO core based on MIT RiscyOO; Tandem-verifier + TestRIG support. |
| [cheriot-ibex](https://github.com/microsoft/cheriot-ibex) | Microsoft | CHERIoT reference RTL core | 3 | `cheriot_ibex` | SystemVerilog; CHERIoT ISA v1.0 atop lowRISC Ibex; TBRE revocation + STKZ engines; +33 kGE (+57% core / ~1% SoC in FreePDK45, `riedel2025area`). |
| [cheriot-kudu](https://github.com/microsoft/cheriot-kudu) | Microsoft | CHERIoT dual-issue MCU core | 3 | `cheriot_kudu` | Configurable 4/5/6-stage, in-order dual-issue RV32IMAC + Zba/Zbb/Zbc/Zbs + CHERIoT core; runtime-selectable RV32/CHERIoT mode (5.25 CoreMark/MHz). |
| [cva6-cheri](https://github.com/lowRISC/cva6-cheri) | Capabilities Limited; lowRISC; Oxford | Application-class CVA6 + CHERI | 3 | `lowrisc_cva6cheri` | COSMIC project (Innovate UK). Merged reg file, DDC, tagged memory, Capability Logic Unit (`0c7b3ad`); booted CheriBSD/cheri-seL4 on FPGA; targets ASIC tapeout. |

## Toolchain & software

| Project | Org | What it is | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| [cheribsd](https://github.com/CTSRD-CHERI/cheribsd) | CTSRD-CHERI | CHERI operating system | 3 | `ctsrd_cheribsd` | FreeBSD-based CHERI OS with memory protection + compartmentalization; supports CHERI-RISC-V (32/64-bit) and Morello (rel 26.07). |
| [llvm-project](https://github.com/CTSRD-CHERI/llvm-project) | CTSRD-CHERI | CHERI LLVM/Clang/LLD | 3 | `ctsrd_llvm` | Pure-capability and hybrid RISC-V targets (e.g. `riscv64-unknown-freebsd-purecap`). |
| [cheribuild](https://github.com/CTSRD-CHERI/cheribuild) | CTSRD-CHERI | Whole-stack build automation | 3 | `ctsrd_cheribuild` | Python tool building LLVM, QEMU, CheriBSD, GDB, Sail (e.g. `run-riscv64-purecap`). |
| [qemu](https://github.com/CTSRD-CHERI/qemu) | CTSRD-CHERI | QEMU-CHERI emulator | 3 | `ctsrd_qemu` | QEMU extended for CHERI-RISC-V (RV64) and CHERI-MIPS; boots CheriBSD and CheriFreeRTOS; community fork also at `CHERI-Alliance/qemu`. |
| [gdb](https://github.com/CTSRD-CHERI/gdb) | CTSRD-CHERI | CHERI-aware debugger | 2 | `ctsrd_gdb` | Branch `cheri-14`; bundles `cheri-compressed-cap`. |
| [FreeRTOS-Mirror](https://github.com/CTSRD-CHERI/FreeRTOS-Mirror) | CTSRD-CHERI | CheriFreeRTOS port | 3 | `ctsrd_freertos` | CHERI-RISC-V FreeRTOS port (`cheri` branch, `cb71253`), built and launched via `cheribuild` (`freertos` / `run-freertos`). |
| [CHERI-seL4 & CHERI-Microkit](https://github.com/CHERI-Alliance/CHERI-seL4) | CHERI Alliance / CTSRD | CHERI-enabled seL4 & Microkit | 3 | `cheri_sel4` | Prototype seL4 + Microkit supporting memory-safe CHERI C/C++ userspace and hypervisor VMs on Morello, QEMU, CVA6-CHERI, Toooba, and Codasip X730 (`seL4/rfcs#21`). |
| [opensbi](https://github.com/CHERI-Alliance/opensbi) | CHERI Alliance / Codasip | CHERI-RISC-V OpenSBI firmware | 3 | `cheri_alliance_opensbi` | OpenSBI (RISC-V SBI firmware) with CHERI-RISC-V support; Codasip's `codasip-cheri-riscv-x.y.z` branches add Zcheripurecap (pure-capability) ABI builds (latest `codasip-cheri-riscv-1.8.1`, `c0575bc`). |
| [cheriot-rtos](https://github.com/CHERIoT-Platform/cheriot-rtos) | CHERIoT Platform | CHERIoT RTOS | 3 | `cheriot_rtos` | Compartment runtime, revoking heap allocator, scheduler, network stack; C/C++ compartmentalization extensions (`amar2025cheriot_rtos`). |
| [cheriot llvm-project](https://github.com/CHERIoT-Platform/llvm-project) | CHERIoT Platform | CHERIoT LLVM toolchain | 3 | `cheriot_llvm` | `cheriot` branch; provides `cheriot-clang`. |

## Verification / testing / libraries

| Project | Org | What it is | R | Cite | Notes |
| --- | --- | --- | --- | --- | --- |
| [TestRIG](https://github.com/CTSRD-CHERI/TestRIG) | CTSRD-CHERI | RVFI-DII differential fuzzing | 3 | `ctsrd_testrig` | Random instruction generation + differential comparison across Sail/Piccolo/Flute/Toooba/CHERI-Ibex/QEMU/Spike; Haskell/QuickCheck engine minimizes failing traces. |
| [cheri-compressed-cap](https://github.com/CTSRD-CHERI/cheri-compressed-cap) | CTSRD-CHERI | Capability encode/decode C library | 3 | `ctsrd_compressedcap` | Implements CHERI Concentrate (per TR-927); used across tools. |
| [cheri-exercises](https://github.com/CTSRD-CHERI/cheri-exercises) | CTSRD-CHERI | Training & adversarial exercises | 3 | `ctsrd_cheriexercises` | Skills-development exercises aimed at CHERI-RISC-V; rendered as an mdBook. |
| [cheriot-audit](https://github.com/CHERIoT-Platform/cheriot-audit) | CHERIoT Platform | Firmware compartment auditing tool | 3 | `cheriot_audit` | Rego-based static auditing of linked CHERIoT firmware JSON reports (compartment call graphs, MMIO capabilities, allocator quotas, sealing types). |

## Extended corpus (comparative / historical research)

> Maintained, curated annotated view of the extended comparative/historical corpus.
> [`references.bib`](references.bib) is the complete canonical citation inventory; this view
> is not exhaustive, and annotations are working summaries.

### Arm Morello / CHERI-Armv8-A

The Morello toolchain is built from the Morello project's own LLVM fork
(<https://git.morello-project.org/morello/llvm-project>, cheribuild target `morello-llvm`), not
from the CTSRD-CHERI repository listed under "Toolchain & software" (`ctsrd_llvm`, cheribuild
target `llvm`). The CHERI Compiler Explorer (<https://cheri-compiler-explorer.cl.cam.ac.uk/>)
offers both Morello and CHERI-RISC-V compilers for code-generation comparison.
