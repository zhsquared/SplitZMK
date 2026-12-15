# Design rationale

Why SplitZMK is the way it is: for each feature, what it is, why it's there, which other boards do the same, and when it was decided. "Not written yet" marks a reason still to record.

## The approach

- **What:** only two requirements are fixed: 36 keys and Bluetooth. Everything else comes from parts and software that already exist: ZMK v0.3 as it is (no feature it lacks or calls experimental), modules ZMK already runs, and parts other boards already use.
- **Why:** a working board first. SplitZMK's contribution is putting existing pieces together; new ideas wait until that foundation works.
- **Decided:** 2026-12-15.

## Starting from Corney Island

- **What:** the board began as a fork of [Corney Island](https://github.com/ceoloide/corney-island), a wireless Corne-compatible split.
- **Why:** a head start, so the first PCB doesn't begin from scratch. Corney Island is defined in Ergogen, so the whole board is one YAML file that regenerates the PCB, and its build pipeline routes and checks it.
- **Decided:** 2026-12-13.

## 36 keys

- **What:** 18 keys per half in 5 staggered columns. The pinky, index and inner columns are 4 keys tall; the ring and middle columns are 3.
- **Why:** a fixed requirement. The keymap carries over from the YMDK SZR36 Vial layout. Why 36: not written yet.
- **Others:** the Corne's 36-key form (3x5 plus 3 thumb keys), KLOR's Saegewerk layout.
- **Decided:** 2026-12-14 ([PR #5](https://github.com/zhsquared/SplitZMK/pull/5)).

## The pinky column's fourth key

- **Why:** not written yet.
- **Decided:** 2026-12-14 ([PR #5](https://github.com/zhsquared/SplitZMK/pull/5)).

## Thumb keys in line with their columns

- **What:** the two thumb keys per half are the bottom keys of the index and inner columns, with no fan or rotation of their own.
- **Why:** not written yet.
- **Decided:** 2026-12-14 ([PR #5](https://github.com/zhsquared/SplitZMK/pull/5)).

## Low-profile thumb keys

- **What:** the two thumb keys per half take low-profile Kailh Choc switches in hot-swap sockets, with no switch plate over them. Every other key stays MX, including the pinky's bottom key. The socket and footprint take Choc v1 and v2, and Choc-compatible switches such as Lofree's.
- **Why:**
  - **The stick.** An MX keycap on the thumb key beside the stick stops a model thumb cap well short of the stick's full tilt. The Choc keycap sits low enough for the cap to swing over it; the closest keycap is now the MX key above the stick ([verification](verification.md#physical-fit)).
  - **Comfort.** A judgment call, as it is for others. Dygma gives three reasons for its own mix of heights: two heights prevent accidental presses, the keys can be pressed independently, and "precision and comfort". No study found shows that low-profile thumb keys are healthier.
- **Why Choc:** it's the most common low-profile switch family on DIY boards, and the one Dygma mixes with MX. The choice can change when switches are picked.
- **Others:** the Dygma Defy and Raise use MX switches for most keys and low-profile Kailh Choc switches on the lower thumb row ([Dygma, "Why mix MX and low-profile switches?"](https://dygma.com/blogs/product-development/10-questionable-design-decisions-in-our-keyboards)). [Bloq](https://github.com/kunsteak/Bloq) puts its thumb keys on a lower, separate PCB so it can be used tilted at 45°.
- **Decided:** 2026-12-15 ([PR #25](https://github.com/zhsquared/SplitZMK/pull/25)).

## Bluetooth, with no cable between the halves

- **What:** the halves talk over Bluetooth, and each half charges through its own XIAO's USB-C port.
- **Why:** Bluetooth is a fixed requirement; why: not written yet. A USB-C link carrying power and data between the halves is wanted but out of the first board: sharing a battery between halves has no shipping example, switching the halves' link between a cable and Bluetooth is experimental in ZMK v0.3, and no XIAO board shares power over a link port.
- **Others:** most ZMK wireless splits charge each half on its own. The UHK 80 carries power and data over its bridge cable.
- **Decided:** 2026-12-15.

## MX switches, hot-swap

- **What:** MX switches in Kailh hot-swap sockets. Corney Island used Choc v2.
- **Why:** a must-have when the base was picked; the reason behind it: not written yet.
- **Decided:** 2026-12-14 ([PR #2](https://github.com/zhsquared/SplitZMK/pull/2)).

## A joystick on each half

- **What:** a C&K THB001P thumbstick under the middle column, on a footprint that also takes the Alps RKJXV122400R. Both axes go to analog pins and the press to the key matrix. The left stick scrolls; the right one moves the cursor.
- **Why:** wired for any use, so cursor, scrolling, arrow keys or gamepad are firmware choices. It sits in the space the 3-key ring and middle columns leave below them. The shared footprint keeps a second source, since Alps lists the RKJXV1224005 as not recommended for new designs. Why a stick at all: not written yet.
- **The cap:** 10 mm across. It tilts 37° before touching a keycap, against the stick's 26° ([verification](verification.md#physical-fit)), the widest margin; 12 and 14 mm also clear, and the size can change once a cap is in hand.
- **Others:** [xobdox](https://github.com/xqinx/xobdox) (a stick on a XIAO nRF52840 running ZMK), [Tiwaz](https://github.com/tstrube/Tiwaz) (one stick per half), [gameKey-PCB](https://github.com/andrewb435/gameKey-PCB) (a stick and a 5-way on a thumb PCB).
- **Decided:** 2026-12-14 ([PR #8](https://github.com/zhsquared/SplitZMK/pull/8), [PR #12](https://github.com/zhsquared/SplitZMK/pull/12)).

## A 5-way switch on each half

- **What:** an Alps SKRHADE010 under the ring column, turned 45° so its directions line up with the board. It types arrows, and Enter on press, on every layer.
- **Why:** not written yet. The SKRH is about 7.4 mm square, against 12.4 mm for the E-Switch JS5208, the other candidate.
- **Others:** [Cardinal](https://github.com/Painterman/Cardinal) (an Alps SKRHA per side on a wireless split), [Harite](https://github.com/dlip/harite) (a keyboard of ten SKRHADE010s), gameKey-PCB.
- **Decided:** 2026-12-14 ([PR #13](https://github.com/zhsquared/SplitZMK/pull/13), [PR #14](https://github.com/zhsquared/SplitZMK/pull/14)).

## The XIAO nRF52840 under the keys

- **What:** a Seeed XIAO nRF52840 soldered flat to the back, under the 5-way, with its USB-C port on the bottom edge.
- **Why:** a nice!nano can't sit under MX hot-swap keys (the sockets, diodes and switch posts leave about 9 x 19 mm free per key), while the XIAO (21 x 17.8 mm) fits in the spot below the ring and middle columns, so the outline is just the keys. The plain XIAO rather than the XIAO Plus: ZMK supports it directly and open boards use it, and the Plus's extra pins served only the cable link.
- **Others:** xobdox, [corne-xiao](https://github.com/meilily/corne-xiao).
- **Decided:** 2026-12-14 ([PR #6](https://github.com/zhsquared/SplitZMK/pull/6)); the plain XIAO again 2026-12-15 ([PR #20](https://github.com/zhsquared/SplitZMK/pull/20)).

## No display

- **Why:** not written yet.
- **Decided:** 2026-12-14 ([PR #6](https://github.com/zhsquared/SplitZMK/pull/6)).

## Separate left and right PCBs

- **What:** two single-sided boards from one Ergogen file, instead of Corney Island's one reversible PCB.
- **Why:** chosen as the easier one to complete. Every part sits on one known face, so there are no double-sided footprints or jumper pads, and JLCPCB assembles one side per board.
- **Decided:** 2026-12-14 ([PR #4](https://github.com/zhsquared/SplitZMK/pull/4)).

## Antenna keep-out

- **What:** no tracks or vias on the copper behind the XIAO's chip antenna, within 2 mm of it.
- **Why:** copper there detunes the antenna. Seeed publishes no keep-out size, so the margin follows forum advice and other radio modules' guides.
- **Decided:** 2026-12-15 ([PR #22](https://github.com/zhsquared/SplitZMK/pull/22)).
