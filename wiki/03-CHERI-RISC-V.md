# 03 · CHERI-RISC-V  ⭐ (primary focus)

> **Abstract.** CHERI-RISC-V is the application of the CHERI protection model to the RISC-V
> ISA. This is the deep-dive hub of this repository: the formal Sail model, the ISA extension,
> soft-core implementations, the toolchain, test suites, and the path toward RISC-V
> standardization.

**Key references:** `watson2023isav9`, `riscv_cheri_spec`, `sail_cheri_riscv`,
`woodruff2019concentrate`, `davis2019cheriabi`, `joannou2024testrig`, `kurd2024standard`,
`codasip_x730` — see [specs-standards.md](../references/specs-standards.md),
[repos-tools.md](../references/repos-tools.md).

CHERI-RISC-V applies the [CHERI protection model](02-CHERI-Architecture.md) to the open RISC-V
ISA. Because RISC-V is itself extensible, royalty-free, and backed by a formal Sail model,
CHERI-RISC-V has become the **reference instantiation** of CHERI (`watson2023isav9`) and the
vehicle for its **standardisation** at RISC-V International. This page is the deep-dive hub.

## 1. CHERI-RISC-V ISA

CHERI-RISC-V adds capability registers, capability instructions, and capability CSRs to a base
RV32 or RV64 core (`watson2023isav9`):

- **Capability width.** `RV32×CHERI` uses **64-bit** capabilities; `RV64×CHERI` uses **128-bit**
  capabilities — in both cases twice the integer register width, plus the 1-bit tag
  (`woodruff2019concentrate`).
- **Register file.** ISAv9 adopts a **merged register file**: the 32 general-purpose registers
  are widened to hold capabilities (`cx0`–`cx31` alias `x0`–`x31`), rather than a disjoint
  capability register bank. This simplifies the ABI and the compiler.
- **Special capability registers.** **PCC** (program-counter capability) bounds instruction fetch;
  **DDC** (default data capability) bounds legacy integer-pointer accesses. Additional
  capability CSRs hold exception-handling and per-privilege state.
- **Instructions.** Capability inspection (get bounds/perms/type/tag), manipulation (set-bounds,
  and-perms, seal/unseal, increment cursor), capability-aware loads/stores, and sealed-entry jump
  (`CJALR` to a sentry). Non-monotonic manipulations that would increase authority instead clear
  the tag (`watson2023isav9`).
- **Modes.** *Pure-capability* code uses capabilities for **all** pointers; *hybrid* code uses
  integer pointers (checked against DDC) with capabilities opt-in. Both integrate with the RISC-V
  privilege levels, CSRs, and trap model.

### Standardisation & extension naming

The official RISC-V CHERI extension is being standardised through the **CHERI Task Group**
(formed October 2024) as an AsciiDoc specification with unprivileged, privileged, and debug
chapters (`riscv_cheri_spec`), rendered at `riscv.github.io/riscv-cheri`. By draft release
`v0.9.10.1-ar20261013` (October 2026), the specification organises CHERI around **new `RVY`
base ISAs** (`RV32Y`, `RV64Y`) with mandatory capability-encoding format suffixes (such as
**`RV64LYA`**, where `YLEN = 2*XLEN`), alongside unprivileged extensions (`Zylg` for
local/global flow control, `Zyhybrid` for RVI compatibility), privileged extensions (`Smy`,
`Ssy`, `Smyhybrid`, `Ssyhybrid`, `Svyrg`), and the `Sdcheri` debug specification
(`riscv_cheri_spec`, `kurd2024standard`). *Formal ratification status remains an open item in
[status.md](../meta/status.md).*

## 2. Formal model: Sail

CHERI-RISC-V is defined by an **executable formal model** written in **Sail**
(`armstrong2019isa`). The [`sail-cheri-riscv`](../references/repos-tools.md) model
(`sail_cheri_riscv`) layers CHERI onto the RISC-V International-adopted base
[`sail-riscv`](../references/repos-tools.md) model (`rems_sailriscv`). From this single source,
the toolflow generates:

- C and OCaml **emulators** (a "golden" reference simulator, further accelerated >230× by the
  hybrid AOT/meta-tracing **Pydrofoil** compiler, `bolztereick2025pydrofoil`),
- an **RVFI-DII** trace interface for differential testing (§6), and
- theorem-prover exports (**Rocq/Coq**, Isabelle) used for the security proofs in
  [05-Formal-Methods](05-Formal-Methods.md).

The Sail model is also the authoritative source of the ISA's textual pseudocode, keeping the
prose specification and the executable semantics in lock-step (`nienhuis2020formal`).

## 3. Soft-core implementations

| Core | ISA | Style | Source | Cite |
| --- | --- | --- | --- | --- |
| **Piccolo** | RV32 | 3-stage in-order | Bluespec | `ctsrd_piccolo` |
| **Flute** | RV64 | 5-stage in-order (Sv39 MMU) | Bluespec | `ctsrd_flute` |
| **Toooba** | RV64 | superscalar out-of-order | Bluespec (ex-MIT RiscyOO) | `ctsrd_toooba` |
| **CVA6-CHERI** | RV64 | application-class in-order | SystemVerilog (lowRISC/Capabilities Limited) | `lowrisc_cva6cheri` |
| **CHERIoT-Ibex** | RV32E | embedded 2/3-stage | SystemVerilog (Microsoft/lowRISC) | `cheriot_ibex` |
| **CHERIoT-Kudu** | RV32IMAC | embedded 4/5/6-stage dual-issue | SystemVerilog (Microsoft) | `cheriot_kudu` |

Piccolo/Flute/Toooba originated in the **DARPA SSITH** programme and boot FreeRTOS
(`ctsrd_freertos`), Linux, and CheriBSD respectively; their FPGA area, frequency, power, and
performance scaling are analysed in `rugg2023efficient`. **CVA6-CHERI** (the Innovate UK
**COSMIC** project) is an application-class core that has booted CheriBSD and cheri-seL4
(`cheri_sel4`) on FPGA and targets an ASIC tapeout — the leading open application-class
CHERI-RISC-V core (`lowrisc_cva6cheri`). **CHERIoT-Ibex** and **CHERIoT-Kudu** are covered in
[09-CHERIoT-Embedded](09-CHERIoT-Embedded.md). FPGA targets, tag-cache area, and performance
overheads are analysed in [07-Hardware-Implementations](07-Hardware-Implementations.md).

## 4. Toolchain

The CHERI **LLVM/Clang/LLD** backend (`ctsrd_llvm`) targets CHERI-RISC-V in both pure-capability
and hybrid ABIs (e.g. `riscv64-unknown-freebsd-purecap`), emitting capability relocations and
bounds-narrowing for stack and global allocations. **QEMU-CHERI** (`ctsrd_qemu`) provides fast
RV64 emulation; **GDB** is capability-aware (`ctsrd_gdb`); and
[`cheribuild`](../references/repos-tools.md) (`ctsrd_cheribuild`) orchestrates the entire stack
(LLVM, QEMU, CheriBSD, Sail) with one-line targets such as `run-riscv64-purecap`. The
[`cheri-compressed-cap`](../references/repos-tools.md) C library (`ctsrd_compressedcap`) provides
the canonical CHERI Concentrate encode/decode used across emulators and RTL.

## 5. Software bring-up on RISC-V

**CheriBSD** — a CHERI-adapted FreeBSD — is the flagship OS and fully supports CHERI-RISC-V (32-
and 64-bit) alongside Morello (`ctsrd_cheribsd`). Its **CheriABI** process environment runs an
entire pure-capability POSIX userland with enforced pointer provenance and least privilege
(`davis2019cheriabi`). Baremetal and RTOS bring-up (device tree, boot, drivers) is exercised on
Piccolo/Flute FPGA targets and, for the embedded profile, by the CHERIoT RTOS
(→ [04-Software-Stack](04-Software-Stack.md), [09-CHERIoT-Embedded](09-CHERIoT-Embedded.md)).

## 6. Test & verification

CHERI-RISC-V is validated by **differential random testing**: the
[**TestRIG**](../references/repos-tools.md) framework (`ctsrd_testrig`) uses the **RVFI-DII**
(RISC-V Formal Interface — Direct Instruction Injection) protocol to stream randomly-generated
instructions into the Sail golden model and each RTL core (Piccolo/Flute/Toooba/CHERI-Ibex) plus
QEMU/Spike, comparing architectural state and shrinking any divergence to a minimal failing trace
(`joannou2024testrig`). This closes the loop between the [formal model](05-Formal-Methods.md) and
the [hardware](07-Hardware-Implementations.md).

## 7. Standardization trajectory

- **RISC-V International CHERI Task Group** (Oct 2024–) — drafting the official `RVY`
  specification (`riscv_cheri_spec`, `kurd2024standard`), with draft release
  `v0.9.10.1-ar20261013` published in October 2026. The earlier 2025 target is historical, not a
  confirmed ratification date.
- **CHERI Alliance** (launched 12 Nov 2024) — cross-industry body coordinating adoption
  (`cheri_alliance`, `cheri_alliance2026assessment`).
- **Codasip X730** (2024) — the first *commercial* CHERI-RISC-V application processor, shipping a
  64-bit dual-issue core with a full software stack (`codasip_x730`, `codasip_cheri`) and evaluated
  on linkage-based compartmentalisation (`gao2026efficient`).
- **Embedded silicon** — SCI Semiconductor **ICENI** (first silicon returned Mar 2026,
  `cheriot_first_silicon2026`) and lowRISC **Sonata/Symphony** bring CHERIoT-RISC-V to market
  (→ [09-CHERIoT-Embedded](09-CHERIoT-Embedded.md)).

## Open questions / gaps (feeds the SoK)

- **Final standard vs research ISA.** How closely will the ratified RISC-V CHERI encoding track
  Cambridge ISAv9, and what compatibility story results? (Tracked in [status.md](../meta/status.md).)
- **Application-class performance.** Public, peer-reviewed performance/area numbers for CVA6-CHERI
  and Codasip silicon remain thin compared to Morello.
- **Temporal safety in hardware.** Revocation (Cornucopia-style, → [06](06-Security-Evaluation.md))
  is not yet a standard part of the RISC-V extension.
- **Ecosystem maturity.** Distro/library coverage beyond CheriBSD; Linux (vs FreeBSD) support.

## See also
[CHERI Architecture](02-CHERI-Architecture.md) · [Software Stack](04-Software-Stack.md) ·
[Hardware Implementations](07-Hardware-Implementations.md) · [CHERIoT](09-CHERIoT-Embedded.md)
