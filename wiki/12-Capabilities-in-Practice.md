# 12 · Capabilities in Practice (comparative)

> **Abstract.** "Capability" is one of the most overloaded words in systems security. This page
> surveys the *capability-like* mechanisms that are actually deployed — the Unix file descriptor,
> Capsicum, object-capability languages, Plan 9 namespaces, capability microkernels (seL4,
> Fuchsia/Zircon, Genode) and OS sandboxes (pledge/unveil, Landlock) — sets them against the
> classic **capabilities-vs-ACLs** theory, untangles the **naming clash** with POSIX
> "capabilities(7)", and positions CHERI within this landscape.

**Key references:** `watson2012capsicum_cacm`, `stevens2013apue`, `miller2003capmyths`,
`hardy1988confused`, `miller2003paradigm`, `pike1993namespaces`, `klein2014sel4tocs`,
`fuchsia_zircon_handles`, `linux_capabilities7` — see [papers.md](../references/papers.md).

A **capability** (Dennis & Van Horn, 1966; → [01 §1](01-Capability-Foundations.md)) is an
unforgeable token that *both names a resource and conveys authority over it*. CHERI makes this a
hardware fact for *memory* (→ [02](02-CHERI-Architecture.md)); but capabilities also appear, in
softer forms, throughout deployed systems. Studying those forms clarifies what CHERI adds and how
it composes with the OS layer above it.

## 1. The Unix file descriptor as a capability

The most widely deployed capability in computing is the humble **file descriptor**. An open `fd` is
an unforgeable (kernel-issued), delegable index that conveys exactly the rights obtained at `open()`
time over one specific object; it can be **passed between processes** over a Unix-domain socket via
`SCM_RIGHTS` — capability *delegation* in the classic sense (`stevens2013apue`, Ch. 17). The gap
from a *pure* capability system is **ambient authority**: `open(path)` consults the global namespace
and the process's ambient permissions, so an fd is a capability reached through a non-capability
door. Capsicum (§2) closes exactly that door.

## 2. Capsicum: capabilities retrofitted to Unix

**Capsicum** adds a **capability mode** (`cap_enter()`, which drops access to global namespaces) and
**capability rights** that refine what each fd permits, turning FreeBSD's descriptors into
first-class, attenuable capabilities (`watson2012capsicum_cacm`). Its lineage is decisive for this
KB: Capsicum's lead author, **Robert N. M. Watson**, went on to lead CHERI, making Capsicum the
immediate *software-model* predecessor to CHERI's hardware capabilities (→
[01 §5](01-Capability-Foundations.md)). Capsicum and CHERI operate at different layers — kernel
objects vs. in-address-space pointers — and are designed to **compose**.

## 3. Object-capability languages

The **object-capability (ocap)** model makes every object reference a capability and grants
authority only by passing references — no ambient authority, no global mutable state. Beyond
Miller's **E** and *Robust Composition* (`miller2006robust`, → [01 §5](01-Capability-Foundations.md)):

- **Joe-E** — a capability-safe subset of Java enforcing ocap discipline by static verification
  (`mettler2010joee`).
- **Emily** — a capability-safe subset of OCaml (`stiegler2006emily`).
- **Hardened JavaScript (SES) / Endo** — Secure ECMAScript, a TC39-track ocap subset of JavaScript
  used to confine third-party code in real supply chains (`miller_ses_endo`).

These show the model scaling from research languages to production JS, and they share CHERI's core
principle — *authority follows references* — one layer up the stack.

## 4. Namespaces as designation-restriction (Plan 9)

**Plan 9** gives every process its **own mutable namespace**: what a process can *name* (via
per-process mount tables over the 9P protocol) is what it can reach (`pike1993namespaces`,
`pike1995plan9`). This is **designation restriction** — controlling authority by controlling *names*
— rather than reference-unforgeability. It is a distinct point in the design space from
capabilities: capabilities restrict authority at the *reference* layer, namespaces at the *naming*
layer. Both implement least authority (POLA) by different means, and the contrast sharpens what
"capability" does and does not mean.

## 5. Capability microkernels & OSes

Several deployed or production-track kernels use capabilities as the *sole* authority primitive:

- **seL4** — a formally verified microkernel whose **capability-derivation** model was proved sound
  (`elkaduwe2008sel4protect`) as part of the first end-to-end OS correctness proof
  (`klein2014sel4tocs`). CHERI and seL4 are complementary and have been **combined** in
  **CHERI-seL4** and **CHERI-Microkit** (`cheri_sel4`; → [03](03-CHERI-RISC-V.md)), running
  memory-safe CHERI C/C++ user-space components and guest VMs on Morello, CVA6-CHERI, Toooba, and
  Codasip X730.
- **Fuchsia / Zircon** — Google's production kernel represents every resource as a **handle**, a
  kernel-validated object capability with per-handle rights (`fuchsia_zircon_handles`).
- **Genode** — a component OS framework that routes authority as capabilities between components,
  showing the software-capability approach at whole-system scale (`feske_genode`).

The cost these systems pay in software — kernel-mediated capability lookup and IPC — is precisely
what CHERI's hardware capabilities are designed to make cheap (→
[13](13-Design-Space.md) capability-OS cluster).

## 6. Sandboxing and privilege reduction at the syscall layer

A related family reduces **ambient** authority without a full capability model:

- **systrace** — early per-process system-call policy enforcement (`provos2003systrace`).
- **OpenBSD `pledge()` / `unveil()`** — a process voluntarily restricts itself to a set of
  "promises" and a filesystem view (`openbsd_pledge_unveil`); pragmatic and widely deployed but with
  no peer-reviewed treatment.
- **Linux Landlock** — unprivileged, stackable filesystem access control that an application
  applies to itself (`salaun_landlock`); upstreamed into the mainline Linux kernel as an LSM. An
  *authority-reduction* mechanism adjacent to, but distinct from, CHERI's hardware enforcement.

These are *authority-reduction* tools, not capability systems, but they pursue the same
least-privilege goal and are the realistic baseline CHERI compartmentalisation is measured against.

## 7. Capabilities vs. ACLs: the theory

The canonical arguments for capabilities over access-control lists:

- **The Confused Deputy** — Hardy's classic showing that an ACL/ambient-authority program can be
  tricked into misusing its privileges on another's behalf; capabilities (authority bundled with
  designation) structurally prevent it (`hardy1988confused`).
- **Capability Myths Demolished** — Miller, Yee & Shapiro refute the standard objections
  (revocation, `*`-confinement, equivalence to ACLs), distinguishing true **object-capabilities**
  from mere "capabilities as keys" (`miller2003capmyths`).
- **Paradigm Regained** — Miller & Shapiro on the abstraction mechanisms (revocation, sealing,
  membranes) that make capability access control composable (`miller2003paradigm`).

CHERI is the confused-deputy argument realised in silicon for memory: authority to touch a region
*is* the pointer, so a routine cannot be tricked into exceeding the bounds it was handed.

## 8. The naming clash: POSIX "capabilities" are **not** object-capabilities

A crucial and persistent confusion: **POSIX / Linux `capabilities(7)`** are *not* capabilities in
the Dennis–Van Horn sense. They are a partitioning of the monolithic root privilege into ~40
independent **privilege bits** (e.g. `CAP_NET_ADMIN`) attached to a process/thread — ambient
authority, not unforgeable object-designating tokens (`linux_capabilities7`, `hallyn2008linuxcaps`).
When CHERI, seL4, or Capsicum say "capability," they mean the object-capability model; when Linux
says "capability," it means a privilege flag. This KB always uses the former sense unless it says
"POSIX capabilities."

## 9. Where CHERI sits

CHERI provides **unforgeable capabilities at the ISA / memory-reference layer** — per-pointer,
intra-address-space, checked in hardware on every access. That is *orthogonal and complementary* to
the OS-object capabilities above it:

| Layer | Mechanism | Unforgeable? | Granularity |
| --- | --- | --- | --- |
| Hardware / memory | **CHERI capability** | ✔ (HW tag) | per-pointer / sub-object |
| Kernel object | fd, Capsicum right, seL4 cap, Zircon handle | ✔ (kernel) | per-object |
| Language object | E / Joe-E / SES reference | ✔ (type system) | per-object reference |
| Name | Plan 9 namespace entry | designation-restricted | per-name |
| Process privilege | POSIX `capabilities(7)` | ✗ (ambient) | per-privilege-bit |

The composition is the point: Capsicum needs the kernel to be memory-safe to be trustworthy; CHERI
provides that memory safety; seL4-on-CHERI and CheriBSD library compartmentalisation
(→ [04 §4](04-Software-Stack.md)) stack object-capabilities on top of hardware capabilities.

## See also
[Capability Foundations](01-Capability-Foundations.md) · [Software Stack](04-Software-Stack.md) ·
[Assurance & Access-Control Lineage](14-Assurance-Lineage.md) ·
[Design Space & Related Mechanisms](13-Design-Space.md)
