# 02 · CHERI Architecture

> **Abstract.** The CHERI protection model, defined abstractly and then mapped onto concrete
> base ISAs (MIPS, RISC-V, Armv8-A/Morello). Covers capability format, tagged memory, the
> guarded-manipulation rules, sealing/object types, and capability compression.

**Key references:** `woodruff2014cheri`, `chisnall2015pdp11`, `watson2016fast`,
`woodruff2019concentrate`, `watson2023isav9`, `watson2019introcheri`, `watson2024cheri_scale`
— see [specs-standards.md](../references/specs-standards.md).

> The abstract CHERI protection model is defined independently of any base ISA and then mapped
> onto concrete architectures. As of ISA **v9** (`watson2023isav9`), CHERI-RISC-V is the sole
> concrete reference instantiation; CHERI-MIPS has been retired. This page describes the model;
> its RISC-V realisation is detailed in [03-CHERI-RISC-V](03-CHERI-RISC-V.md).

## 1. Design principles

CHERI extends a conventional RISC ISA with **architectural capabilities**: unforgeable,
bounded, permission-carrying references that replace (or coexist with) integer pointers
(`woodruff2014cheri`). Two principles govern the design (`watson2019introcheri`):

- **Capability monotonicity** — software may *narrow* a capability's bounds/permissions but never
  *broaden* them; new authority can only derive from existing authority.
- **Provenance validity** — a valid capability can only be constructed by legitimate
  transformation of another valid capability; it cannot be forged from arbitrary data.

CHERI is deliberately **hybrid**: capabilities can be adopted incrementally, coexisting with
legacy integer pointers, so existing C/C++ code can be recompiled with minimal change
(`chisnall2015pdp11`). Two orthogonal protections follow: fine-grained **memory protection**
(spatial and, with revocation, temporal safety) and scalable **software compartmentalisation**
(`watson2015cheri`).

## 2. Capability format

A CHERI capability is an *architecturally-sized* value (twice the base-ISA pointer width) plus a
1-bit out-of-band **validity tag**. It encodes:

- a **cursor/address**,
- **bounds** (base and top) delimiting the accessible region,
- a **permissions** mask (load, store, execute, load/store-capability, seal, etc.),
- an **object type** (for sealing), and
- reserved/flags bits.

Storing full bounds naively would double pointer size *again*; **CHERI Concentrate**
(`woodruff2019concentrate`) solves this with a floating-point-style compressed bounds encoding
that fits a 128-bit capability (for 64-bit RV64) or a 64-bit capability (for 32-bit RV32), at the
cost of alignment constraints on very large objects. This compression is what made CHERI
practical in real silicon.

## 3. Tagged memory

Every capability-sized, capability-aligned memory location carries one **validity tag** held
*out of band* from normal data (`woodruff2014cheri`). The rules:

- A capability written to memory keeps its tag **only** via a capability-aware store.
- **Any** ordinary (non-capability) write to those bytes atomically **clears the tag**,
  destroying the capability's validity.
- Loads reconstitute the tag, so capabilities cannot be manufactured by writing integer data.

Tags are typically implemented with a **partitioned DRAM region + tag cache**; the area/DRAM and
performance overheads of tag storage are a recurring evaluation theme
(→ [07-Hardware-Implementations](07-Hardware-Implementations.md)).

## 4. Guarded manipulation & monotonicity

Capability-manipulating instructions enforce **guarded manipulation**: bounds and permissions may
only be reduced. Attempts to increase authority either trap or produce an untagged (invalid)
result. Combined with provenance validity, this yields the machine-checkable **reachable-capability
monotonicity** property proved for the architecture (`nienhuis2020formal`) and for Arm Morello
(`bauereiss2022verified`). CHERI further distinguishes *non-monotonic* operations (e.g.
unsealing, which is gated by a specific permission), and in ISAv9 several previously-faulting
manipulations instead **silently clear the tag** (`watson2023isav9`).

## 5. Sealing, object types & object capabilities

**Sealing** makes a capability immutable and non-dereferenceable, marking it with an *object
type* (`woodruff2014cheri`). A sealed code/data capability pair can only be *unsealed* by
invoking it through a controlled entry point, giving a hardware substrate for
**object-capability** software and cross-domain calls. Early CHERI used a `CInvoke`/`CCall`
domain-transition primitive (`watson2016fast`); later designs favour lighter-weight **sentry**
(sealed-entry) capabilities for controlled control-flow transfer. These mechanisms underpin the
compartmentalisation work in [04-Software-Stack](04-Software-Stack.md).

## 6. ISA versions & evolution

The CHERI ISA has been developed as a versioned Cambridge/SRI technical-report series
(→ [specs-standards.md](../references/specs-standards.md)):

- **v1–v6** (UCAM-CL-TR-850/-864/-876/-891/-907, 2014–2017) — evolution from the initial
  CHERI-MIPS capability coprocessor (`watson2014isav1`, `watson2014isav3`, `watson2015isav4`),
  through CHERI-128 compression in v5 (`watson2016isav5`), to kernel compartmentalisation,
  jump-based domain transition, and the initial RISC-V/x86-64 chapter in v6 (`watson2017isav6`).
- **v7** (UCAM-CL-TR-927, 2019) — first substantially elaborated CHERI-RISC-V (`watson2019isav7`).
- **v8** (UCAM-CL-TR-951, 2020) — CHERI-RISC-V declared mature; synchronised with Arm Morello
  (`watson2020isav8`).
- **v9** (UCAM-CL-TR-987, 2023) — **current primary reference**: CHERI-MIPS removed, merged
  register file, non-monotonic ops clear the tag, and preparation for RISC-V standardisation
  (`watson2023isav9`).

The 2024 IEEE S&P retrospective `watson2024cheri_scale` summarises the whole 2010–2024
programme, including the Morello evaluation and the deployment path.

## 7. Instantiations on base ISAs

- **CHERI-RISC-V** — the current reference instantiation → [03-CHERI-RISC-V](03-CHERI-RISC-V.md).
- **Morello (CHERI-Armv8-A)** — Arm's silicon prototype → [07-Hardware-Implementations](07-Hardware-Implementations.md).
- **CHERIoT** — a bespoke RV32E-based embedded instantiation → [09-CHERIoT-Embedded](09-CHERIoT-Embedded.md).
- **CHERI-MIPS** — the original research vehicle, retired as of ISAv9.

## See also
[Overview](00-Overview.md) · [Formal Methods](05-Formal-Methods.md) ·
[CHERI-RISC-V](03-CHERI-RISC-V.md)
