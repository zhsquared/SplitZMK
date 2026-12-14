# Bill of materials

This page lists the parts for the breadboard test in [hardware-test.md](hardware-test.md) and for the full keyboard. LCSC numbers are the ones JLCPCB assembly uses. Stock changes, so check each listing before ordering.

## Breadboard test

Order these first. The test runs the real firmware on two plain XIAOs before any PCB is ordered; the boards use the XIAO Plus, which runs the same firmware.

| Part | Qty | Part number | Notes |
| --- | --- | --- | --- |
| Seeed XIAO nRF52840, pre-soldered headers | 2 | Seeed [102010631](https://files.seeedstudio.com/Bazaar/product_pdf/102010631.pdf) | One per half. The headers keep these off the PCBs, so they stay test boards. |
| C&K THB001P thumbstick | 1 | [THB001P](https://www.digikey.com/en/products/detail/c-k/THB001P/11687191) | Wires get soldered to it, so buy it in addition to the keyboard's two. |
| Resistor, 1 kΩ, through-hole | 2 | Any 1/4 W | Stick filter |
| Ceramic capacitor, 1 nF, through-hole | 2 | Marked "102" | Stick filter |
| Diode, 1N4148, through-hole (DO-35) | 20 | 1N4148 | One per test button, one for the stick press |
| Tactile button, 6 x 6 mm, 4 pins | 18 | Any breadboard type | Nine per half: four keys and five 5-way stand-ins |
| Breadboard, 830 points | 2 | Any | One per half |
| Jumper wires, male to male | 1 pack | Any | |
| Hookup wire, 30 AWG | About 1 m | Any | To the NFC1 and NFC2 pads on the XIAO's back, and to the stick's pins |
| USB-C data cable | 2 | Any | Charge-only cables don't flash. One works if you power the halves in turn. |
| LiPo battery, 3.7 V, with protection and leads (optional) | 1 | Any small cell | Only for the battery test |

Tools: a soldering iron and a multimeter.

## Keyboard (both halves)

| Part | Per half | Total | Part number | LCSC | Where |
| --- | --- | --- | --- | --- | --- |
| PCB | 1 | 2 | `splitzmk_left`, `splitzmk_right` (JLCPCB, 5 minimum per design) | | |
| Switch plate (FR-4, 1.6 mm) | 1 | 2 | `frontplate` | | Top |
| Backplate (FR-4, 1.0 mm) | 1 | 2 | `backplate` | | Bottom |
| Seeed XIAO nRF52840 Plus | 1 | 2 | Seeed 102010672 | [C48405120](https://www.lcsc.com/product-detail/C48405120.html) | Back, reflowed by JLCPCB: its underside pads sit between the edge pads, too close to hand-solder |
| Key switch, MX, 3-pin or 5-pin | 18 | 36 | Your choice | | Top |
| Keycap, MX, 1U | 18 | 36 | Your choice | | Top |
| Hotswap socket, Kailh MX | 18 | 36 | Kailh CPG151101S11 | [C2803348](https://www.lcsc.com/product-detail/C2803348.html) | Back |
| Diode, 1N4148W, SOD-123 | 24 | 48 | 1N4148W | [C81598](https://www.lcsc.com/product-detail/C81598.html) | Back: 18 keys and the stick press. Top: the 5-way's 5 contacts |
| Thumbstick | 1 | 2 | C&K [THB001P](https://www.digikey.com/en/products/detail/c-k/THB001P/11687191); the Alps RKJXV122400R fits the same holes | | Top |
| Resistor, 1 kΩ, 0603 | 2 | 4 | UNI-ROYAL 0603WAF1001T5E | [C21190](https://www.lcsc.com/product-detail/C21190.html) | Back, stick filter |
| Capacitor, 1 nF, 0603, X7R, 50 V | 2 | 4 | Samsung CL10B102KB8NNNC | [C1588](https://www.lcsc.com/product-detail/C1588.html) | Back, stick filter |
| 5-way switch | 1 | 2 | Alps SKRHADE010 (SKRHABE010 fits the same pads) | | Top, under the ring column |
| Power switch | 1 | 2 | Alps SSSS811101 | | Back, at the outer edge |
| LiPo battery, 3.7 V, with protection | 1 | 2 | Size set by the case | | Battery pads on the back |
| M2 standoffs and screws | 5 | 10 | Lengths set by the case | | Mounting holes |

- **Spares:** buy about 10% extra sockets and diodes.
- **JLCPCB assembly:** if JLCPCB places the back-side parts with LCSC numbers, they come with the PCB order; don't buy those separately. That's decided at the PCB order.

## Not in the design yet

- A cap for each 5-way switch. Its stem (φ3 mm) stops 5 mm above the board, well below the keycaps, so it needs a tall custom cap.
- The USB-C link between the halves.
- The case, which sets the battery size and the standoff lengths.
