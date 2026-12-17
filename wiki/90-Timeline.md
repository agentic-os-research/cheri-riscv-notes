# 90 · Timeline

> Chronology of CHERI and CHERI-RISC-V milestones. Each row is linked to a citekey in
> [`references.bib`](../references/references.bib). Rows marked _[date approx.]_ are widely
> reported but not tied to a single primary-source publication and remain open items in
> [`../meta/status.md`](../meta/status.md).

## Pre-CHERI lineage

| Year | Milestone | Cite |
| --- | --- | --- |
| 1966 | Capability concept coined (Dennis & Van Horn) | `dennis1966programming` |
| 1972 | Plessey System 250 — first operational HW capability machine | `levy1984capability` |
| 1974 | HYDRA capability OS (C.mmp) | `wulf1974hydra` |
| 1977–79 | Cambridge CAP Computer | `needham1977cambridge`, `wilkes1979cambridge` |
| 1981 | IBM System/38 capability addressing described (ISCA; machine announced 1978); Intel iAPX 432 | `houdek1981system38`, `intel1981iapx` |
| 1985 | KeyKOS capability OS | `hardy1985keykos` |
| 1994 | M-Machine guarded pointers (closest HW ancestor) | `carter1994hardware` |
| 1999 | EROS: a fast capability system | `shapiro1999eros` |
| 2008–14 | HW/SW memory-safety antecedents (Hardbound, SoftBound/CETS, Watchdog, low-fat) | `devietti2008hardbound`, `nagarakatte2009softbound`, `nagarakatte2012watchdog`, `kwon2013lowfat` |
| 2010 | Capsicum: capabilities for UNIX (immediate SW-model predecessor) | `watson2010capsicum` |

## CHERI era

| Year | Milestone | Cite |
| --- | --- | --- |
| 2010 | CHERI project begins (Cambridge + SRI, DARPA CRASH) _[date approx.]_ | `watson2024cheri_scale` |
| 2014 | "The CHERI capability model" (ISCA) | `woodruff2014cheri` |
| 2015 | Memory-safe C abstract machine (ASPLOS); CHERI compartmentalisation (Oakland) | `chisnall2015pdp11`, `watson2015cheri` |
| 2019 | CheriABI (ASPLOS); CHERIvoke (MICRO); CHERI Concentrate (IEEE ToC); ISAv7 | `davis2019cheriabi`, `xia2019cherivoke`, `woodruff2019concentrate`, `watson2019isav7` |
| 2019 | UKRI Digital Security by Design launched; Arm Morello announced | `dsbd_programme`, `arm_morello` |
| 2020 | Cornucopia temporal safety (Oakland); rigorous-engineering proofs (Oakland); ISAv8; MSRC analysis | `filardo2020cornucopia`, `nienhuis2020formal`, `watson2020isav8`, `joly2020cheri_security` |
| 2022 | Morello formal verification (ESOP); Morello boards shipped | `bauereiss2022verified`, `grisenthwaite2023morello` |
| 2023 | CHERI ISAv9 (CHERI-MIPS retired); CHERIoT (Microsoft; MICRO); Codasip announces CHERI cores | `watson2023isav9`, `amar2023cheriot`, `amar2023cheriot_micro`, `codasip_cheri` |
| 2024 | Cornucopia Reloaded (ASPLOS); CHERI C formal semantics (ASPLOS); VeriCHERI (ICCAD); RISC-V CHERI TG formed (Oct); CHERI Alliance launched (12 Nov); SCI ICENI; Codasip X730 | `filardo2024cornucopia`, `zaliva2024formal`, `duqueanton2024vericheri`, `riscv_cheri_spec`, `cheri_alliance`, `sci_iceni`, `codasip_x730` |
| 2025 | UKRI CHERI Research Centre; CHERIoT ISA v1.0 & RTOS (SOSP); CHERI-seL4/Microkit; Mon CHÉRI (S&P); CapChecker (ISCA); GPU drivers & BLACKOUT (CCS); CACM memory-safety call; DSbD final report | `ukri2025cheri_centre`, `cheriotisa`, `amar2025cheriot_rtos`, `cheri_sel4`, `gulmez2025moncheri`, `cheng2025adaptive`, `metzger2025deprivileging`, `elatali2025blackout`, `watson2025standardize`, `dsbd_final2025` |
| 2026 | First commercial CHERIoT silicon (SCI ICENI); RISC-V `RVY` draft `v0.9.10.1`; `c18n` at scale (CCS); PICASSO (USENIX Sec), FRESCO, CHERI-D & PoisonCap; SCHERI; MTE-vs-CHERI DB study | `cheriot_first_silicon2026`, `riscv_cheri_spec`, `gao2026efficient`, `gulmez2026picasso`, `gulmez2026fresco`, `wang2026cherid`, `wang2026poisoncap`, `song2026scheri`, `meignanmasson2026database` |

## See also
[Capability Foundations](01-Capability-Foundations.md) · [Overview](00-Overview.md)
