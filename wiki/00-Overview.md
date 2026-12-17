# 00 · Overview

> **Abstract.** CHERI (Capability Hardware Enhanced RISC Instructions) is a hardware–software
> architecture that extends conventional ISAs with *architectural capabilities* —
> unforgeable, bounded, permission-bearing references — to enforce fine-grained memory
> protection and scalable software compartmentalization. Developed since 2010 by the
> University of Cambridge and SRI International.

**Key references:** `watson2024cheri_scale`, `woodruff2014cheri`, `watson2019introcheri`,
`watson2023isav9` — see [papers.md](../references/papers.md). New here? Start with
[`watson2019introcheri`](../references/specs-standards.md) ("An Introduction to CHERI").

## 1. The problem CHERI addresses

Memory-safety bugs (buffer overflows, use-after-free, pointer corruption) remain a leading class
of exploited vulnerabilities in large C/C++ codebases: spatial-safety bugs alone made up 39% of
the vulnerabilities reported to Microsoft's Security Response Center (MSRC) in 2019
(`joly2020cheri_security`). The conventional MMU/page model protects at 4 KiB
granularity between address spaces, which is far too coarse for **per-pointer** safety or for
cheap **in-address-space** compartmentalisation. CHERI targets exactly this gap
(`watson2024cheri_scale`).

## 2. The core idea: architectural capabilities

A CHERI **capability** is a protected pointer: address/cursor + **bounds** + **permissions** +
**object type**, plus an out-of-band **validity tag** (`woodruff2014cheri`). Integrity rests on
three rules (detailed in [02-CHERI-Architecture](02-CHERI-Architecture.md)):

- **Tagged memory** — one tag bit per capability-sized word; any ordinary write clears it, so
  capabilities cannot be forged from data.
- **Monotonicity + guarded manipulation** — bounds/permissions can only be *narrowed*.
- **Provenance validity** — a valid capability derives only from another valid capability.
- **Sealing** — capabilities can be made immutable/non-dereferenceable to build object-capabilities.

## 3. What CHERI enables

- **Spatial memory safety** by construction — bounds on every pointer.
- **Pointer integrity** and, with revocation, **temporal safety**
  (→ [06](06-Security-Evaluation.md)).
- **Compartmentalisation** — cheap, fine-grained, in-address-space isolation
  (→ [04](04-Software-Stack.md)).

## 4. Deployments & instantiations

- **CHERI-RISC-V** — the current reference instantiation and focus of this repo
  (→ [03](03-CHERI-RISC-V.md)).
- **Arm Morello** — the high-performance CHERI-Armv8-A silicon prototype
  (→ [07](07-Hardware-Implementations.md)).
- **CHERIoT** — a bespoke embedded RV32E instantiation (→ [09](09-CHERIoT-Embedded.md)).
- **CHERI-MIPS** — the original research vehicle, **retired** as of ISAv9 (`watson2023isav9`).

## 5. Why RISC-V (the focus of this repo)

RISC-V is an **open, extensible ISA** with an **open toolchain**, a **formal Sail model**, and
multiple **open soft cores** — making it the natural vehicle for open CHERI research and
productisation, and the platform now being **standardised** at RISC-V International
(→ [03 §7](03-CHERI-RISC-V.md)).

## See also
[Capability Foundations](01-Capability-Foundations.md) ·
[CHERI Architecture](02-CHERI-Architecture.md) ·
[CHERI-RISC-V](03-CHERI-RISC-V.md)
