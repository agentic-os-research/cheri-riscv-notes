# Taxonomy (classification scheme)

A multi-axis scheme for classifying the CHERI corpus. Used to tag references and to
structure the SoK. To be refined as the corpus grows.

## Axis A — Layer
- A1 Architecture / ISA
- A2 Microarchitecture / hardware
- A3 Formal model / verification
- A4 Systems software (OS, runtime)
- A5 Toolchain / compiler / language
- A6 Applications / case studies
- A7 Ecosystem / industry / policy

## Axis B — Security property
- B1 Spatial memory safety
- B2 Temporal memory safety
- B3 Pointer/referential integrity
- B4 Compartmentalization / least privilege
- B5 Control-flow integrity interactions
- B6 Side-channel / speculative considerations

## Axis C — Base ISA / instantiation
- C0 ISA-agnostic model
- C1 CHERI-MIPS
- C2 CHERI-RISC-V
- C3 CHERI-Arm / Morello
- C4 CHERIoT (RV32E embedded)

## Axis D — Evidence type
- D1 Design/spec
- D2 Formal proof
- D3 Implementation
- D4 Empirical evaluation / benchmark
- D5 Adversarial / red-team
- D6 Survey / position

## Axis E — Maturity / TRL
- E1 Concept · E2 Research prototype · E3 Advanced prototype (Morello) ·
  E4 Pre-commercial · E5 Commercial

_Each reference in the representative [related-work matrix](related-work-matrix.md) receives a
tuple, e.g. `A4,B1/B3,C1,D3,F1,G1` for `davis2019cheriabi`; Axis E is not yet assessed there,
and the rest of the corpus is not yet classified. RISC-V focus = C2/C4 dominant._

---

## Comparative & historical extension (Checkpoint 2)

The corpus now situates CHERI against the wider protection-mechanism design space
([13 · Design Space](../wiki/13-Design-Space.md)) and the access-control assurance lineage
([14 · Assurance Lineage](../wiki/14-Assurance-Lineage.md)). Two comparative axes classify that
material.

### Axis F — Comparative protection mechanism
- **F1** Architectural capabilities (CHERI) — unforgeable, monotone, per-access, deterministic.
- **F2** Memory tagging (ARM MTE, vMTE, SPARC ADI) — small tags, *probabilistic* (1/16 escape).
- **F3** Cryptographic pointer integrity (Arm PAC; Intel C3 cryptographic capabilities).
- **F4** Disjoint-metadata bounds (Intel MPX, SoftBound/CETS, HardBound, low-fat pointers).
- **F5** Software fault isolation / language sandboxing (NaCl, RLBox, WebAssembly, Swivel).
- **F6** Control-flow integrity / shadow stacks (CFI, CET, BTI) — control-flow, not data.
- **F7** Temporal-safety allocators / quarantine / GC (FFmalloc, MarkUs, DangSan, Cornucopia).
- **F8** DIFC & capability operating systems (Asbestos, HiStar, Flume; KeyKOS/EROS/seL4).
- **F9** TEEs / confidential computing (SGX, Keystone, Sanctum, Arm CCA) — **a peer of CHERI**.
- **F10** Intra-process memory protection (MPK/PKU, ERIM, Hodor, Donky, xMP).

> Framing rule (per project guardrail): F9 is a **peer** of CHERI, never a CHERI sub-component;
> F1 is inherently hardware-based (no "software CHERI").

### Axis G — Access-control paradigm (assurance lineage)
- **G1** Capabilities — authority is a possessed, unforgeable reference (Dennis–Van Horn → CHERI).
- **G2** ACLs / DAC — owner-delegated per-object permission lists (Lampson matrix, column view).
- **G3** MAC / lattice — system-imposed labels; confidentiality (BLP) and integrity (Biba).
- **G4** Type enforcement — MAC by domain×type matrix (Boebert–Kain → LOCK → DTE → SELinux);
  with G3, the **mandatory-policy** paradigm.
- **G5** RBAC — roles as an indirection layer (Ferraiolo–Kuhn; ANSI INCITS 359).
- **G6** ABAC — attribute/policy-based access control (NIST SP 800-162).

> G1–G4 form three complementary enforcement paradigms — capabilities (G1), ACLs (G2), and
> mandatory policy (G3/G4) — and RBAC/ABAC (G5/G6) are policy-administration models layered above
> them. Capabilities and ACLs are dual views of Lampson's access matrix rather than independent
> axes. CHERI's hardware memory-safety guarantees are orthogonal to mandatory policy, so a system
> may combine capabilities (G1) for memory safety with TE/MAC (G3/G4) for mandatory policy.
