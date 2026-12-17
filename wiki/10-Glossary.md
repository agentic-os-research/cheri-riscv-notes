# 10 · Glossary

> Working glossary of CHERI / CHERI-RISC-V terminology. Model terms are defined in
> [02-CHERI-Architecture](02-CHERI-Architecture.md); RISC-V specifics in
> [03-CHERI-RISC-V](03-CHERI-RISC-V.md).

- **Capability** — an unforgeable, tagged hardware reference carrying an address, bounds,
  permissions, and (optionally) an object type (`woodruff2014cheri`).
- **Tag / tagged memory** — a 1-bit integrity marker per capability-sized word indicating a
  valid capability; cleared by ordinary data writes (`woodruff2014cheri`).
- **Provenance** — the property that every valid capability derives from a prior valid
  capability via permitted operations (`nienhuis2020formal`).
- **Monotonicity** — capabilities may only have bounds/permissions **narrowed**, never
  broadened (`nienhuis2020formal`).
- **Guarded manipulation** — the ISA rules that enforce capability integrity on manipulation.
- **Sealing / object type** — making a capability immutable/non-dereferenceable for use as an
  object reference; basis for object capabilities and domain transition.
- **Sentry (sealed entry)** — a sealed code capability that can only be entered via a controlled
  jump, giving lightweight cross-domain control-flow transfer.
- **PCC / DDC** — Program-Counter Capability / Default Data Capability (CHERI special registers).
- **Purecap vs. hybrid** — ABIs where *all* pointers are capabilities vs. only annotated ones.
- **CheriABI** — the pure-capability process ABI on CheriBSD (`davis2019cheriabi`).
- **CHERI Concentrate** — the capability compression scheme enabling 128-bit capabilities
  (`woodruff2019concentrate`).
- **Compartmentalization** — decomposing software into isolated compartments with least
  privilege, cheaply, using capabilities (`watson2015cheri`).
- **c18n** — linkage- and library-based compartmentalisation on CHERI (`gao2023library`,
  `gao2026efficient`).
- **RVY (`RV32Y` / `RV64Y` / `RV64LYA`)** — the RISC-V International CHERI Task Group base-ISA
  naming scheme (`YLEN = 2*XLEN`) replacing legacy `ZcheriPurecap` (`riscv_cheri_spec`).
- **Revocation** — invalidating dangling capabilities to enforce temporal safety
  (e.g. CHERIvoke, Cornucopia, PICASSO, FRESCO, CHERI-D) (`xia2019cherivoke`,
  `filardo2020cornucopia`, `gulmez2026picasso`, `gulmez2026fresco`, `wang2026cherid`).
- **Sail** — the ISA-specification language used for CHERI's formal/executable models
  (`armstrong2019isa`).
- **RVFI-DII / TestRIG** — RISC-V Formal Interface — Direct Instruction Injection, and the
  differential random-testing framework built on it (`ctsrd_testrig`, `joannou2024testrig`).
- **Morello** — Arm's experimental CHERI-Armv8-A SoC/board (DSbD) (`arm_morello`).
- **CHERIoT** — CHERI for embedded microcontrollers (RV32E + Ibex + RTOS) (`amar2023cheriot`).
- **DSbD** — Digital Security by Design, the UK programme funding CHERI industrialization
  (`dsbd_programme`).

## Comparative & historical terms

_See [13 · Design Space](13-Design-Space.md) and [14 · Assurance Lineage](14-Assurance-Lineage.md)._

- **Reference monitor** — a mediation mechanism that is *always invoked*, *tamper-proof*, and
  *verifiable*; the Anderson (1972) requirement CHERI realises in hardware (`anderson1972planning`).
- **Complete mediation** — every access to every object is checked; a Saltzer-Schroeder principle
  (`saltzer1975protection`).
- **TCB (Trusted Computing Base)** — the set of components that must be correct for security;
  CHERI aims to shrink it via hardware enforcement.
- **MAC / DAC** — Mandatory (system-imposed labels, e.g. BLP) vs. Discretionary (owner-delegated,
  through ACLs or capabilities) Access Control (`bell1976unified`, `lampson1971protection`).
- **Type enforcement (TE / DTE)** — MAC by domain/object *types* and an interaction matrix; the
  SELinux ancestor and, with lattice MAC, the mandatory-policy paradigm distinct from capabilities
  and ACLs (`boebert1985integrity`).
- **RBAC / ABAC** — Role- / Attribute-Based Access Control; organisational policy layers above
  enforcement (`ferraiolo1992role`, `nist2014sp800162`).
- **Safety problem** — deciding whether a right can ever leak; undecidable in general (HRU)
  (`harrison1976protection`).
- **Noninterference** — a semantic security property (high inputs do not affect low outputs)
  used for MLS kernels (`rushby1984hdm`).
- **Covert channel** — an unintended information channel (timing/storage) outside the access-control
  model; a boundary CHERI does not by itself close (`millen1987covert`).
- **TCSEC / Common Criteria** — the "Orange Book" evaluation criteria and its ISO successor
  (`ncsc1985tcsec`, `iso1999cc`).
- **Object-capability (ocap)** — a model where authority flows only via unforgeable object
  references; the software analogue of CHERI (`miller2006robust`).
- **Confused deputy** — a program tricked into misusing its ambient authority; capabilities
  structurally prevent it (`hardy1988confused`).
- **POLA** — Principle of Least Authority.
- **POSIX capabilities(7)** — Linux/POSIX *privilege bits* (e.g. `CAP_NET_ADMIN`); **not**
  object-capabilities — a persistent naming clash (`linux_capabilities7`).
- **Memory tagging (MTE / SPARC ADI)** — lock-and-key colouring of memory with small (4-bit) tags;
  *probabilistic* (1/16 escape) unlike deterministic CHERI (`arm_mte`, `sparc_adi`).
- **vMTE** — informal shorthand for Arm MTE in virtualized/guest-VM environments; *not* a canonical
  Arm architecture feature name.
- **PAC / BTI** — Arm Pointer Authentication (cryptographic pointer integrity) / Branch Target
  Identification; weaker than capabilities and speculatively attackable (`pacitup2019`, `pacman2022`).
- **C3 (Cryptographic Capability Computing)** — Intel scheme encoding bounds/permissions into a
  ciphertext pointer, with no out-of-band tag RAM (`lemay2021c3`).
- **DIFC** — Decentralized/Dynamic Information Flow Control OSes (Asbestos/HiStar/Flume)
  (`histar2006`).
- **TEE / Confidential Computing** — Trusted Execution Environments (SGX, Keystone, Arm CCA); a
  **peer** of CHERI, orthogonal to its memory-safety model — not a CHERI component
  (`keystone2020`, `armcca2022`).
- **CFI / shadow stack** — Control-Flow Integrity and return-address protection; complementary to
  CHERI, covering control flow rather than data-pointer safety (`abadi2005cfi`).

## Secure hardware architecture terms

_See [15 · Secure Hardware Architectures](15-Secure-Hardware-Lineage.md)._

- **Descriptor architecture** — Burroughs-style hardware references carrying a base and **bound**;
  bounds-checked capabilities *avant la lettre* (`barton1961new`, `organick1973computer`).
- **Ring protection** — Multics graded hardware privilege levels (ring 0 = most privileged); the
  generalisation of binary kernel/user separation (`saltzer1974protection`, `organick1972multics`).
- **Tagged architecture** — hardware **tag bits** on memory words marking type/protection; Feustel's
  1973 case, contested by Gehringer-Keedy (1985), revived in CHERI capability tags
  (`feustel1973tagged`, `gehringer1985tagged`, `ungar1984soar`).
- **Single-level store** — one uniform address space over memory + disk (System/38 / AS/400), with a
  hardware tag bit protecting every capability/pointer (`houdek1981system38`, `soltis1996inside`).
- **Object-capability processor** — hardware that types objects and mediates access via per-object
  descriptors (Intel iAPX 432); the ambitious-and-failed extreme (`organick1983programmer`,
  `colwell1988performance`).
- **Guarded pointer** — the MIT M-Machine's tagged fat pointer = a capability in the register file;
  the closest hardware ancestor of CHERI (`carter1994hardware`).
- **TIMI / MI (Technology-Independent Machine Interface)** — the AS/400 abstraction that hides
  capabilities beneath a high-level ISA, enabling the CISC→PowerPC swap without recompilation; the
  positive adoption template for CHERI (`soltis1996inside`).
- **Security kernel** — a minimal, verifiable reference-monitor implementation (GEMSOS, KSOS, PSOS,
  the VAX security kernel); high-assurance designs that mostly never shipped (`neumann2003psos`,
  `karger1990vmm`).

_Add terms as encountered; keep alphabetical within groupings where practical._
