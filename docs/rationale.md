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

- **What:** the halves talk over Bluetooth, and each half charges through its own USB-C port, on a daughterboard.
- **Why:** Bluetooth is a fixed requirement; why: not written yet. A USB-C link carrying power and data between the halves is wanted but out of the first board: sharing a battery between halves has no shipping example, switching the halves' link between a cable and Bluetooth is experimental in ZMK v0.3, and no ZMK v0.3 board shares power over a link port.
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

## The E73 module on the board

- **What:** an Ebyte E73-2G4M08S1C nRF52840 module on the back of each half, under the 5-way, its antenna end on the bottom edge, placed by JLCPCB. The board carries the rest of the circuit: a BQ24075 charger, a MAX17048 fuel gauge, the 32.768 kHz crystal (±20 ppm), the 10 µH inductor for the chip's high-voltage DC-DC stage, Tag-Connect TC2030 pads for the first flash over SWD, and a side-pressed reset button on the bottom edge. USB-C is on a [Unified Daughterboard S1](https://github.com/Unified-Daughterboard/UDB-S), the hobby's standard, on a 4-pin Molex Pico-EZmate cable: 5V, D-, D+ and ground on pins 1 to 4.
- **Why:** every XIAO pin was in use, and its free pins were low-frequency only, so nothing more fitted. With the module, all of the chip's pins are the board's. A module rather than the bare chip: its antenna and 32 MHz crystal are done, so the board needs no radio design. The E73 rather than the Raytac MDBT50Q-1MV2: JLCPCB had 5 Raytacs, pre-order only, against 419 E73s ready to place.
- **Others:** [Willis](https://github.com/krikun98/Willis) and [nRFMicro](https://github.com/joric/nrfmicro) (the E73 in high-voltage mode, TC2030 pads); [Cornholius](https://github.com/ebastler/cornholius) (the E73 with a BQ24075 and a MAX17048, assembled at JLCPCB); [Osprey](https://github.com/ebastler/osprey) and [Mikoto](https://github.com/zhiayang/mikoto) (the BQ24075 and MAX17048 with the bare chip).
- **Decided:** 2026-12-15; the XIAO board was retired at [PR #34](https://github.com/zhsquared/SplitZMK/pull/34).

## Charger

- **What:** the BQ24075 with 3.9 kΩ on ISET (228 mA typical, 204 to 250 mA, at most 0.5C on the 500 mAh cell), EN1 to OUT and EN2 to ground (the 500 mA USB input mode, which the daughterboard's 500 mA fuse matches), 1.5 kΩ on ILIM, 47 kΩ on TMR (a fast-charge safety timer of about 6.3 h), CE to ground, and 10 kΩ on TS, which turns temperature sensing off. The fuel gauge reads the cell on CELL and runs from it. A P-MOSFET (DMG2305UX) protects against a cell plugged in backward: drain to the cell, source to the charger, gate to ground.
- **Why:** each value follows TI's datasheet (SLUS810N: ISET p. 13, Table 7-2 p. 9 for EN1 and EN2, Table 7-1 pp. 8 and 9 for ILIM and TS, TMR p. 13) and at least one board that ships it. A cell may have no thermistor, and ZMK has no temperature feature, so TS gets a fixed resistor as on Osprey, Mikoto and Cornholius. `kibot/check_netlist.py` checks these resistor values on every build.
- **Decided:** 2026-12-15.

## Power switch on SYSOFF

- **What:** the Alps slide switch sets the charger's SYSOFF pin: on grounds it, off pulls it to the cell through 100 kΩ, which disconnects the battery from the board. A 2N7002 holds SYSOFF low whenever USB is plugged in (its gate from VBUS through 100 Ω, with 10 kΩ to ground), so the battery charges and the board runs either way.
- **Why:** the switch carries no battery current, and plugging in always charges. As Osprey wires its switch.
- **Decided:** 2026-12-15.

## Status LEDs

- **What:** four reverse-mounted LEDs per half, in a column between the module and the stick, each shining up through a hole in the board into the gap between the 5-way and the stick: the charger's status (red, from OUT to CHG) on top, then the status light's blue, green and red on P0.15, P0.13 and P1.00. Each LED has 1 kΩ in series, on its cathode side. [zmk-rgbled-widget](https://github.com/caksoylar/zmk-rgbled-widget) shows battery, connection and layer on the three.
- **Why:** reverse mounting keeps every part JLCPCB places on the back. LCSC has no reverse-mount RGB LED, so the status light is three single colors, in the order of their module pins. The resistors sit beyond the LEDs, so no net crosses the column twice. 1 kΩ as on Willis, nRFMicro, Osprey and Cornholius.
- **Decided:** 2026-12-15.

## No display

- **Why:** not written yet.
- **Decided:** 2026-12-14 ([PR #6](https://github.com/zhsquared/SplitZMK/pull/6)).

## Separate left and right PCBs

- **What:** two single-sided boards from one Ergogen file, instead of Corney Island's one reversible PCB.
- **Why:** chosen as the easier one to complete. Every part sits on one known face, so there are no double-sided footprints or jumper pads, and JLCPCB assembles one side per board.
- **Decided:** 2026-12-14 ([PR #4](https://github.com/zhsquared/SplitZMK/pull/4)).

## Antenna keep-out

- **What:** no copper on any layer under the module's antenna end and 2 mm past it, including the inner ground planes.
- **Why:** copper there detunes the antenna. Ebyte publishes no keep-out drawing, so this follows Raytac's rule for the same kind of module (no ground under the antenna on any layer, MDBT50Q specification v.K, section 2.3, p. 13).
- **Decided:** 2026-12-15 ([PR #22](https://github.com/zhsquared/SplitZMK/pull/22), for the XIAO; [PR #36](https://github.com/zhsquared/SplitZMK/pull/36), for the module).
