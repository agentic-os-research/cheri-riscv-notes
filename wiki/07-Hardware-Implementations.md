# 07 · Hardware Implementations

> **Abstract.** Concrete silicon and FPGA realizations of CHERI: Arm's **Morello** SoC/board,
> RISC-V soft cores, tag-storage microarchitecture, and area/performance characterization.

**Key references:** `grisenthwaite2023morello`, `arm_morello`, `ctsrd_flute`, `ctsrd_toooba`,
`lowrisc_cva6cheri`, `cheriot_ibex`, `woodruff2019concentrate` — see
[repos-tools.md](../references/repos-tools.md).

CHERI has been realised in real silicon and FPGA across two ISA families. The central hardware
question is *cost*: capabilities double pointer width and require a **tag** on every
capability-sized word, so area, DRAM, and cache overheads — and how **CHERI Concentrate**
compression (`woodruff2019concentrate`) contains them — are the recurring evaluation themes.

## 1. Arm Morello

**Morello** is Arm's CHERI-Armv8-A prototype: a **Neoverse-N1-based** quad-core SoC on a
development board, produced under UKRI DSbD and shipped in the hundreds from 2022
(`arm_morello`). It is the largest and most performant CHERI implementation to date and the main
platform for high-performance CHERI evaluation (`grisenthwaite2023morello`). Its production-scale
ISA was also **formally verified** (→ [05 §3](05-Formal-Methods.md), `bauereiss2022verified`). A
full Arm-CHERI/Morello deep dive — architecture (Arm DDI0606), software enablement, measured
performance, speculative security, and a Morello-vs-CHERI-RISC-V comparison — is in
[11 · Arm Morello](11-Arm-Morello.md).

## 2. RISC-V soft cores

| Core | ISA | Microarchitecture | Cite |
| --- | --- | --- | --- |
| **Piccolo** | RV32 | 3-stage in-order (embedded) | `ctsrd_piccolo` |
| **Flute** | RV64 | 5-stage in-order, Sv39 MMU | `ctsrd_flute` |
| **Toooba** | RV64 | superscalar out-of-order | `ctsrd_toooba` |
| **CVA6-CHERI** | RV64 | application-class in-order | `lowrisc_cva6cheri` |
| **CHERIoT-Ibex** | RV32E | embedded (→ [09](09-CHERIoT-Embedded.md)) | `cheriot_ibex` |

Piccolo/Flute/Toooba (Bluespec) span the embedded-to-OoO spectrum and originate in **DARPA
SSITH**. **CVA6-CHERI** (the Innovate UK **COSMIC** project) is the leading open application-class
CHERI-RISC-V core, having booted CheriBSD and cheri-seL4 on FPGA with an ASIC tapeout goal
(`lowrisc_cva6cheri`). Details in [03 §3](03-CHERI-RISC-V.md).

## 3. Tag storage microarchitecture

The validity **tag** must be stored coherently with data but inaccessible to normal loads/stores.
The common approach partitions a slice of DRAM for tags and adds a **tag cache** to exploit tag
locality; the tag controller's traffic and the tag cache's hit rate dominate the memory-system
overhead. Efficient tag storage is one of the principal engineering problems of CHERI hardware.

## 4. Area, power, performance & accelerators

Capability compression keeps pointers at 128 bits (RV64) or 64 bits (RV32) rather than requiring
wider architectural state (`woodruff2019concentrate`, `joannou2019high`). Across CHERI-RISC-V
cores:
- **Microcontroller to superscalar scaling:** `rugg2023efficient` characterises FPGA area,
  frequency, power, and runtime overheads across Piccolo, Flute, and superscalar RiscyOO/Toooba;
  on FreePDK45 ASIC synthesis, adding CHERIoT to Ibex costs **+33 kGE (+57% core area, ~1%
  SoC-wide)** compared with +24 kGE (+42% core, ~0.6% SoC-wide) for a 16-region PMP
  (`riedel2025area`).
- **Commercial CHERI-RISC-V silicon/core evaluation:** `gao2026efficient` evaluates linkage-based
  compartmentalisation on both Arm Morello and Codasip's dual-issue **X730** CHERI-RISC-V core
  (`codasip_x730`).
- **GPGPUs and heterogeneous accelerators:** **CHERI-SIMT** (`naylor2025cheri_simt`) extends an
  open synthesisable SIMT GPGPU core with CHERI at 7% register-file storage overhead and 1.6%
  execution-time overhead (versus 34% for software bounds checks in Rust), while **CapChecker**
  (`cheng2025adaptive`) provides adaptive CHERI compartmentalisation for heterogeneous
  accelerators.

## 5. FPGA & emulation platforms

CHERI-RISC-V cores are exercised on FPGA boards (e.g. Xilinx VCU118, AWS F1) via
[`cheribuild`](../references/repos-tools.md), with **QEMU-CHERI** (`ctsrd_qemu`) as the fast
functional model and the **Sail** model as the golden reference for [TestRIG](03-CHERI-RISC-V.md)
differential testing.

## See also
[CHERI-RISC-V](03-CHERI-RISC-V.md) · [Industry & Ecosystem](08-Industry-Ecosystem.md)
