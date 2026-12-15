# 08 · Industry & Ecosystem

> **Abstract.** CHERI's transition from research to industry: the UK's **Digital Security by
> Design (DSbD)** programme, the **Arm Morello** industrial demonstrator, the **CHERI
> Alliance**, and vendors productizing CHERI (Codasip, SCI Semiconductor, lowRISC, Google).

**Key references:** `dsbd_programme`, `arm_morello`, `cheri_alliance`, `codasip_cheri`,
`codasip_x730`, `sci_iceni`, `lowrisc_sonata`, `dsbd_final2025`, `watson2025standardize` — see
[blogs-articles.md](../references/blogs-articles.md).

Between 2019 and 2025 CHERI moved from a university research project to an industrial programme
with commercial silicon and a cross-industry standards body. This page tracks that transition.

## 1. Digital Security by Design (DSbD)

The UK's **Digital Security by Design** challenge (2019–2025, **£187M+** of combined public and
industry funding) was the engine of CHERI industrialisation (`dsbd_programme`). It funded the Arm
Morello demonstrator, RISC-V CHERIoT boards, a Technology Access Programme for hundreds of
companies, and academic evaluation. Its **Final Impact Evaluation Report** (Oct 2025) assesses
outcomes (`dsbd_final2025`).

## 2. Arm Morello (industrial track)

Under DSbD, **Arm** built the Morello SoC and board as an industrial-scale demonstrator that CHERI
could work in a high-performance, real-world CPU (`arm_morello`,
`grisenthwaite2023morello`). Morello validated the concept at scale and directly informed the
push toward RISC-V standardisation.

## 3. CHERI Alliance & UKRI CHERI Research Centre

The **CHERI Alliance** launched **12 November 2024** as a cross-industry consortium to standardise
and drive adoption, with 20+ founding organisations including **Google, SRI International,
Codasip, lowRISC, SCI Semiconductor, the University of Cambridge, the UK NCSC, and Dstl**
(`cheri_alliance`), and published its first **Global Ecosystem Assessment** in Q1 2026
(`cheri_alliance2026assessment`). In 2025, the UK government and UKRI established the **CHERI
Research Centre** (`ukri2025cheri_centre`, `UKRI3001`) at Cambridge alongside a £21M DSIT/UKRI
transition programme to support open reference designs, standards, and silicon commercialisation.

## 4. Vendors & productisation

- **Codasip** — announced the first *commercial* RISC-V CHERI cores (Oct 2023, 700-family),
  released an open SDK (Oct 2024), and productised the **X730** application processor — the first
  commercial CHERI-RISC-V application CPU (`codasip_cheri`, `codasip_x730`, `gao2026efficient`).
- **SCI Semiconductor** — the **ICENI** MCU family, the first commercial CHERIoT microcontrollers
  (RV32E + `cheriot-ibex`, GlobalFoundries), announced Oct 2024 (`sci_iceni`) with first silicon
  returned in March 2026 (`cheriot_first_silicon2026`).
- **lowRISC** — the **Sonata/Symphony** open CHERIoT evaluation boards (`lowrisc_sonata`).
- **Google, Microsoft** — CHERIoT origins (Microsoft Research, `cheriot_ibex`, `cheriot_kudu`) and
  Alliance participation (→ [09](09-CHERIoT-Embedded.md)).

## 5. Government & standards interest

National cyber agencies (UK **NCSC**, **Dstl**) and **RISC-V International** are directly engaged;
the broader policy backdrop is the memory-safety push echoed in industry/government calls to
**standardise memory-safety principles** (`watson2025standardize`), which explicitly positions
capability hardware like CHERI.

## 6. Adoption barriers & economics

The remaining barriers are classic platform network-effects: toolchain/distro maturity beyond
CheriBSD, porting cost for the long tail of software, silicon availability and cost, and the
chicken-and-egg between hardware vendors and software ecosystems. These economic questions feed
the [SoK gap analysis](../sok/gap-analysis.md).

## See also
[Hardware Implementations](07-Hardware-Implementations.md) · [CHERIoT](09-CHERIoT-Embedded.md)
