# Bill of materials

This page lists the parts for the breadboard test in [hardware-test.md](hardware-test.md) and for the full keyboard. LCSC numbers are the ones JLCPCB assembly uses. Stock changes, so check each listing before ordering.

## Breadboard test

Order these first. The test runs the real firmware on two XIAOs before any PCB is ordered.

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
| PCB | 1 | 2 | `splitzmk_left`, `splitzmk_right` (JLCPCB, 5 minimum per design): 4 layers, 1.6 mm, ENIG, black mask, impedance control on the JLC04161H-7628 stackup; both inner layers are ground planes | | |
| Switch plate (FR-4, 1.6 mm) | 1 | 2 | `frontplate` | | Top |
| Backplate (FR-4, 1.0 mm) | 1 | 2 | `backplate` | | Bottom; not needed with the printed tray, whose floor takes its place |
| nRF52840 module | 1 | 2 | Ebyte E73-2G4M08S1C | [C356849](https://www.lcsc.com/product-detail/C356849.html) | Back, under the 5-way |
| Charger | 1 | 2 | TI BQ24075RGTR | [C15464](https://www.lcsc.com/product-detail/C15464.html) | Back |
| Fuel gauge | 1 | 2 | Analog Devices MAX17048G+T10 | [C2682616](https://www.lcsc.com/product-detail/C2682616.html) | Back |
| Crystal, 32.768 kHz, 9 pF, ±20 ppm | 1 | 2 | Epson Q13FC13500003 (FC-135) | [C99010](https://www.lcsc.com/product-detail/C99010.html) | Back |
| Inductor, 10 µH, 0603 | 1 | 2 | Taiyo Yuden LBMF1608T100K | [C87216](https://www.lcsc.com/product-detail/C87216.html) | Back, the DC-DC stage |
| P-MOSFET, SOT-23 | 1 | 2 | Diodes DMG2305UX-7 | [C150470](https://www.lcsc.com/product-detail/C150470.html) | Back, battery reverse-polarity protection |
| N-MOSFET, SOT-23 | 1 | 2 | JSCJ 2N7002 | [C8545](https://www.lcsc.com/product-detail/C8545.html) | Back, holds SYSOFF low on USB |
| Header, Pico-EZmate, 2 pins | 1 | 2 | Molex 78171-0002 | [C505023](https://www.lcsc.com/product-detail/C505023.html) | Back, the battery; pin 1 positive |
| Header, Pico-EZmate fit, 4 pins | 1 | 2 | XKB X1224WRS-04-LPV01 (the uDB C5's part; LCSC doesn't list Molex 78171-0004) | [C528030](https://www.lcsc.com/product-detail/C528030.html) | Back, the daughterboard cable |
| Reset button, side-pressed | 1 | 2 | Panasonic EVQPUC02K | [C79174](https://www.lcsc.com/product-detail/C79174.html) | Back, on the bottom edge |
| LED, red, reverse mount, 1206 | 2 | 4 | XINGLIGHT XL-3216SURC-FB | [C3646938](https://www.lcsc.com/product-detail/C3646938.html) | Back, charging and status red |
| LED, green, reverse mount, 1206 | 1 | 2 | XINGLIGHT XL-3216UGC-FB | [C3646937](https://www.lcsc.com/product-detail/C3646937.html) | Back |
| LED, blue, reverse mount, 1206 | 1 | 2 | XINGLIGHT XL-3216UBC-FB | [C3646941](https://www.lcsc.com/product-detail/C3646941.html) | Back |
| Resistors, 0402, 1% | 11 | 22 | 3.9 kΩ [C51721](https://www.lcsc.com/product-detail/C51721.html), 1.5 kΩ [C25867](https://www.lcsc.com/product-detail/C25867.html), 47 kΩ [C25792](https://www.lcsc.com/product-detail/C25792.html), 10 kΩ ×2 [C25744](https://www.lcsc.com/product-detail/C25744.html), 100 kΩ [C25741](https://www.lcsc.com/product-detail/C25741.html), 100 Ω [C25076](https://www.lcsc.com/product-detail/C25076.html), 1 kΩ ×4 [C11702](https://www.lcsc.com/product-detail/C11702.html) | | Back |
| Capacitors, 0402 | 7 | 14 | 12 pF C0G ×2 [C1547](https://www.lcsc.com/product-detail/C1547.html), 1 µF X7S ×4 Murata GRM155C71C105KE11D [C576449](https://www.lcsc.com/product-detail/C576449.html), 100 nF X7R Yageo CC0402KRX7R8BB104 [C105883](https://www.lcsc.com/product-detail/C105883.html) | | Back |
| Capacitor, 4.7 µF, 0603, X7R, 10 V | 3 | 6 | Murata GRM188Z71A475KE15D | [C913474](https://www.lcsc.com/product-detail/C913474.html) | Back |
| USB-C daughterboard | 1 | 2 | [Unified Daughterboard S1](https://github.com/Unified-Daughterboard/UDB-S), with its 4-pin Pico-EZmate cable | | In the case; carries the USB-C port, ESD protection, the CC resistors and a 500 mA fuse |
| Key switch, MX, 3-pin or 5-pin | 16 | 32 | Your choice | | Top |
| Keycap, MX, 1U | 16 | 32 | Your choice | | Top |
| Hotswap socket, Kailh MX | 16 | 32 | Kailh CPG151101S11 | [C2803348](https://www.lcsc.com/product-detail/C2803348.html) | Back |
| Key switch, Kailh Choc v1 (or v2) | 2 | 4 | Your choice | | Top, the thumb keys |
| Keycap, Choc v1, 1U (17.5 x 16.5 mm, such as MBK) | 2 | 4 | Your choice | | Top, the thumb keys |
| Hotswap socket, Kailh Choc | 2 | 4 | Kailh CPG135001S30 | [C5333465](https://www.lcsc.com/product-detail/C5333465.html) | Back, the thumb keys |
| Diode, 1N4148W, SOD-123 | 24 | 48 | 1N4148W | [C81598](https://www.lcsc.com/product-detail/C81598.html) | Back: 18 keys, the stick press and the 5-way's 5 contacts |
| Thumbstick | 1 | 2 | C&K [THB001P](https://www.digikey.com/en/products/detail/c-k/THB001P/11687191); the Alps RKJXV122400R fits the same holes | | Top |
| Resistor, 1 kΩ, 0603 | 2 | 4 | UNI-ROYAL 0603WAF1001T5E | [C21190](https://www.lcsc.com/product-detail/C21190.html) | Back, stick filter |
| Capacitor, 1 nF, 0603, X7R, 50 V | 2 | 4 | Samsung CL10B102KB8NNNC | [C1588](https://www.lcsc.com/product-detail/C1588.html) | Back, stick filter |
| 5-way switch | 1 | 2 | Alps SKRHADE010 (SKRHABE010 fits the same pads) | | Top, under the ring column |
| Power switch | 1 | 2 | Alps SSSS811101 | | Back, at the outer edge |
| LiPo battery, 3.7 V, with protection and leads | 1 | 2 | 254050: 2.5 x 40 x 50 mm, 500 mAh ([FP Battery's stock table](https://www.fpbattery.com/3-7v-500mah-lithium-polymer-battery/)); any cell up to 2.5 mm thick fits under the sockets | | On the tray floor between its ribs; its leads end in a Pico-EZmate 2-pin plug, pin 1 positive |
| M2 standoff, 10 mm, female to female | 5 | 10 | | | From the tray floor through the board's 4.3 mm holes to the plate: 5 mm below the board, 1.6 mm of board, 3.4 mm up to the plate's underside. The board rides on its switches, which clip into the plate |
| M2 screw, 3 mm | 5 | 10 | | | Up through the tray floor into each standoff |
| M2 screw, 4 mm | 5 | 10 | | | Down through the plate into each standoff |

- **Spares:** buy about 10% extra sockets and diodes.
- **JLCPCB assembly:** `./build.sh` writes each routed board's parts list and placement file beside its Gerbers (`gerbers/<board>_autorouted-bom.csv` and `-cpl.csv`). JLCPCB places every part with an LCSC number, all on the bottom. Parts JLCPCB places come with the order; don't buy them separately.
- **By hand:** JLCPCB's assembly library has no 5-way (SKRHADE010), power switch (SSSS811101) or stick (THB001P); those are soldered by hand. The TC2030 pads take no part: a Tag-Connect TC2030-IDC-NL cable presses against them for the first flash.
- **Ordering at JLCPCB:** upload `gerbers/<board>_autorouted.zip`, turn on PCB Assembly, then upload the `-bom.csv` and `-cpl.csv` files. Its parts check shows each part's stock, and the placement preview shows every part on the board; a part drawn turned or flipped needs a rotation fix before ordering.

## Printed parts

| Part | Per half | Total | File | Notes |
| --- | --- | --- | --- | --- |
| Tray | 1 | 2 | [`cases/splitzmk_left_tray.stl`](../cases/splitzmk_left_tray.stl), [`cases/splitzmk_right_tray.stl`](../cases/splitzmk_right_tray.stl) | One per half. No place yet for the daughterboard or an opening for the reset button. Print floor down |
| Stick cap, 10 mm | 1 | 2 | [`models/print/`](../models/print/) | Three bores, 0.1, 0.2 and 0.3 mm wider than the shaft, since printers print holes small: print all three and keep the one that grips. Print bore down |
| 5-way stem and cap | 1 | 2 | Harite's `printables/Stem.stl` and `printables/Cap - Round.stl` ([Harite](https://github.com/dlip/harite), GPL-3.0) | The stem slides onto the switch's stem, rests on its collar 3 mm above the board and is glued (Harite's `build.md`, parts list); the cap screws on. Its top is 11.8 mm above the board Harite prints both at 0.1 mm layers with a brim (`build.md`, "Print Settings") |
| M2 heat-set insert, 3 mm long, 3.5 mm across | 1 | 2 | | Melted into the 5-way stem's top (Harite's `build.md`) |
| M2 flat-head screw, 4 mm | 1 | 2 | | Holds the 5-way cap on its stem |

The stick cap is drawn to the THB001P's "Rocker head dimension" drawing (C&K THB Series datasheet, p. C-11): a 4 mm shaft with 3 mm flats. Its top is dished 0.6 mm for the thumb.

## Not in the design yet

- The USB-C link between the halves.
- Feet under the tray: a USB-C cable's molded grip can reach below the tray's floor (the fit check's report gives how far).
