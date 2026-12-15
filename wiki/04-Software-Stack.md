# 04 · Software Stack

> **Abstract.** The CHERI software ecosystem: the CheriBSD operating system, the LLVM-based
> toolchain, the pure-capability C/C++ programming model (CheriABI), library
> compartmentalization, and language/runtime adaptation.

**Key references:** `davis2019cheriabi`, `watson2020chericcpp`, `ctsrd_cheribsd`, `ctsrd_llvm`,
`gao2023library`, `chisnall2017cherijni`, `watson2021desktop` — see
[repos-tools.md](../references/repos-tools.md).

CHERI's decisive claim is that hardware capabilities can protect **existing** C/C++ software at
scale. The software stack — compiler, ABI, OS, and compartmentalisation runtime — is where that
claim is tested. A desktop-scale port study found that adopting the pure-capability ABI required
changing only **~0.026%** of a mainstream open-source codebase (KDE/Qt/X11), evidence for the
low-friction thesis (`watson2021desktop`).

## 1. Toolchain (LLVM/Clang/LLD)

The CHERI **LLVM/Clang/LLD** fork (`ctsrd_llvm`) adds a capability-aware backend, the
`__capability` pointer qualifier, and `cheriintrin.h` builtins. It compiles code in two modes:
**hybrid** (integer pointers by default, capabilities opt-in via annotation) and
**pure-capability** (every pointer is a capability). The compiler automatically narrows
capability bounds for stack allocations, globals, and sub-objects, and emits capability
relocations for the loader. See [03 §4](03-CHERI-RISC-V.md) for the RISC-V toolchain targets.

## 2. C/C++ language model & CheriABI

The **CHERI C/C++** model gives every language-level pointer a provenance-checked, bounded
capability (`watson2020chericcpp`). **CheriABI** (`davis2019cheriabi`) extends this to the whole
process: system-call arguments, the run-time linker, and the C runtime all carry and enforce
capability provenance, minimising ambient pointer privilege across a complete POSIX userland.
Most porting effort concentrates in code that plays tricks with pointer representation (tagging
low bits, `intptr_t` round-trips, custom allocators).

## 3. CheriBSD

**CheriBSD** (`ctsrd_cheribsd`) is an adaptation of FreeBSD that is the reference CHERI operating
system, supporting CHERI-RISC-V (32/64-bit) and Morello. It provides the CheriABI process
environment, capability-aware virtual memory, and the runtime substrate for
compartmentalisation. It is the platform on which most CHERI security evaluation
(→ [06](06-Security-Evaluation.md)) is performed.

## 4. Compartmentalisation

Beyond memory safety, CHERI enables scalable **in-address-space compartmentalisation**
(`watson2015cheri`). The flagship direction is **linkage- and library-based compartmentalisation
(`c18n`)**, in which each dynamic library becomes an isolated compartment enforced by sealed
capabilities (`gao2023library`, `gao2026efficient`). In `gao2026efficient`, `c18n` scales to
**10K+ compartments** across a desktop UNIX user-space and **500+ compartments** inside Chromium
on both Arm Morello and the Codasip X730 CHERI-RISC-V core. Related work applies CHERI
compartments and sub-page capabilities to deprivilege low-level GPU drivers
(`metzger2025deprivileging`), isolate heterogeneous accelerators (`cheng2025adaptive`), enable
safe MMIO kernel-bypass (`doku2025capio`), and support fast `fork` (`μFork`) within a
single-address-space OS (`kressel2025ufork`). On embedded FreeRTOS, **CompartOS** demonstrates
automatic linkage-based compartmentalisation (`almatary2022cheri`, `ctsrd_freertos`).

## 5. Runtimes & managed languages

CHERI compartments can enforce language security boundaries: **CHERI JNI** sinks the Java
security model into native C, closing whole classes of JNI-boundary vulnerabilities
(`chisnall2017cherijni`). Subsequent work adapted Apple's JavaScriptCore JIT/interpreter
(`gutstein2022memory`), ported the V8 JavaScript engine (GC and JIT) to `c18n` with fewer than
300 lines of changes (`gao2026efficient`), and systematised C undefined-behaviour pitfalls when
porting the CRuby virtual machine to CHERI (`liu2026pitfalls`).

## 6. Debugging & tooling

Capability-aware **GDB** (`ctsrd_gdb`) can inspect tags, bounds, and permissions;
**QEMU-CHERI** (`ctsrd_qemu`) provides functional emulation; and
[`cheribuild`](../references/repos-tools.md) (`ctsrd_cheribuild`) builds the whole stack.
CHERI's architectural guarantees also complement (and partly subsume) sanitizers like ASan.

## 7. Linux & adjacency

Most CHERI OS work targets **CheriBSD**; Linux-on-CHERI (notably on Morello) has been prototyped
but is less mature. Note that CHERI is an *ISA-level, hardware* capability mechanism — distinct
from software-only kernel-integrity or hypervisor-based hardening schemes, with which it is
sometimes conflated.

## See also
[CHERI-RISC-V](03-CHERI-RISC-V.md) · [Security Evaluation](06-Security-Evaluation.md)
