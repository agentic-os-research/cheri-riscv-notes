# 09 · CHERIoT (Embedded / IoT)

> **Abstract.** **CHERIoT** is a CHERI instantiation for small **embedded** systems, originally
> from Microsoft Research, built on a RISC-V (RV32E) base with the **Ibex** core, a bespoke
> RTOS, and a security model tuned for IoT. Now developed in the open with SCI Semiconductor
> and the CHERIoT community.

**Key references:** `amar2023cheriot`, `amar2023cheriot_micro`, `amar2025cheriot_rtos`,
`chisnall2025programmers_guide`, `chisnall2026cheriot_queue`, `cheriotisa`, `cheriot_ibex`,
`cheriot_kudu`, `cheriot_rtos`, `cheriot_audit`, `sci_iceni`, `lowrisc_sonata` — see
[papers.md](../references/papers.md), [repos-tools.md](../references/repos-tools.md).

**CHERIoT** ("CHERI for the Internet of Things") is a ground-up CHERI instantiation for **small
embedded** systems, originally from **Microsoft Research** and now developed in the open with SCI
Semiconductor, lowRISC, and Google. It targets microcontrollers with **no MMU** and tight area
budgets, and delivers **complete spatial and temporal memory safety** plus lightweight
compartmentalisation on an RV32-class core (`amar2023cheriot`, `amar2023cheriot_micro`,
`amar2025cheriot_rtos`).

## 1. Motivation

Conventional CHERI (and CHERI-RISC-V) assumes an application-class core with virtual memory. Most
IoT/embedded silicon has neither. CHERIoT re-derives the CHERI model for the **RV32E** class,
where the *only* protection is the capability system itself — making capabilities do the work an
MMU would otherwise do (`amar2023cheriot`, `chisnall2026cheriot_queue`).

## 2. CHERIoT ISA

CHERIoT is a **bespoke ISA** (not the standard CHERI-RISC-V encoding): an **RV32E** base (16
registers to keep compartment context switches small) with **compressed 64-bit capabilities**,
lightweight sealing tuned for RTOS objects, and architectural support for **hardware heap
revocation** (temporal safety) and fast compartment switching. It is formally specified in Sail
with a rendered architecture document (`cheriotisa`, [`cheriot-sail`](../references/repos-tools.md)),
reaching its stable **v1.0 release in November 2025**; CHERIoT v2.0 plans alignment with the
standardised RISC-V `RV32YE` base.

## 3. CHERIoT-Ibex & CHERIoT-Kudu cores

- **`cheriot-ibex`** (`cheriot_ibex`) extends lowRISC's small **Ibex** RV32E core with the CHERIoT
  v1.0 ISA plus a **temporal-safety (TBRE) revocation engine** and a **stack-zeroing (STKZ)**
  engine. In FreePDK45 synthesis, CHERIoT adds **+33 kGE (+57% core area, ~1% SoC-wide)** compared
  to +24 kGE (+42% core, ~0.6% SoC-wide) for a 16-region PMP (`riedel2025area`), and its RTL has
  been formally verified against the Sail model (`ploix2025comprehensive`, `rosemeyer2025formal`).
- **`cheriot-kudu`** (`cheriot_kudu`) is Microsoft's higher-performance 32-bit MCU core: a
  configurable 4/5/6-stage, **in-order dual-issue** pipeline supporting `RV32IMAC` +
  `Zba/Zbb/Zbc/Zbs` and CHERIoT (5.25 CoreMark/MHz, with runtime-selectable RV32 and CHERIoT
  modes), demonstrating that the CHERIoT ISA scales from 3-stage single-issue to 6-stage
  dual-issue pipelines.

## 4. CHERIoT RTOS & static firmware auditing

The **CHERIoT RTOS** (`cheriot_rtos`, `amar2025cheriot_rtos`, `chisnall2025programmers_guide`) is
co-designed with the ISA: every thread, driver, and library is a **compartment**; the heap
allocator performs **deterministic revocation** to prevent use-after-free; and fault-tolerant
scoped error handling, interface hardening, and a compartmentalised network stack are provided.
Because all cross-compartment calls, pre-shared objects, and MMIO/allocator capabilities are
explicit in the linkage model, **`cheriot-audit`** (`cheriot_audit`) can statically verify
supply-chain and least-privilege policies over linked firmware images using Rego queries.

## 5. Productisation

- **SCI Semiconductor ICENI** — the first *commercial* CHERIoT MCU family (RV32E +
  `cheriot-ibex`, fabricated in 22 nm by GlobalFoundries), announced Oct 2024 (`sci_iceni`) with
  **first silicon returned and demonstrated in March 2026** at 250 MHz
  (`cheriot_first_silicon2026`).
- **lowRISC Sonata / Symphony** — open DSbD evaluation boards (Sonata in full production; Symphony
  adds an OpenTitan root of trust) (`lowrisc_sonata`).
- **Governance** — now an open **CHERIoT-Platform** community project with CHERI Alliance backing
  (→ [08](08-Industry-Ecosystem.md)).

## 6. Relationship to CHERI-RISC-V

CHERIoT and standard [CHERI-RISC-V](03-CHERI-RISC-V.md) **share the CHERI model and Sail
tooling** but have **divergent encodings and targets**: CHERIoT is RV32E, MMU-less, RTOS-focused,
with revocation built in; standard CHERI-RISC-V spans RV32/RV64 application cores and is being
standardised at RISC-V International. Lessons flow both ways — notably CHERIoT's integrated
temporal-safety design informs the broader revocation discussion
(→ [06 §3](06-Security-Evaluation.md)).

## See also
[CHERI-RISC-V](03-CHERI-RISC-V.md) · [Industry & Ecosystem](08-Industry-Ecosystem.md)
